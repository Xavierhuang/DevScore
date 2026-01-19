import { useState, useEffect, createContext, useContext } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface UserProfile {
  id: string;
  user_id: string;
  email: string | null;
  full_name: string | null;
  user_type: string;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName?: string, userType?: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string) => {
    try {
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Profile fetch timeout')), 2000);
      });
      
      const fetchPromise = supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      
      const { data, error } = await Promise.race([fetchPromise, timeoutPromise]) as any;
      
      if (error) {
        console.error('Error fetching profile:', error);
        // If profile doesn't exist, try to create it from user metadata
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const userType = user.user_metadata?.user_type || 'developer';
            const fullName = user.user_metadata?.full_name || null;
            const { data: newProfile, error: createError } = await supabase
              .from('profiles')
              .insert({
                user_id: userId,
                email: user.email,
                full_name: fullName,
                user_type: userType
              })
              .select()
              .single();
            
            if (!createError && newProfile) {
              setProfile(newProfile as UserProfile);
              return;
            }
          }
        } catch (createError) {
          console.error('Error creating profile fallback:', createError);
        }
      } else if (data) {
        setProfile(data as UserProfile);
      } else {
        // Profile doesn't exist - this shouldn't happen with the trigger, but handle it
        console.warn('Profile not found for user:', userId);
      }
    } catch (error: any) {
      // Handle timeout or other errors gracefully
      if (error?.message === 'Profile fetch timeout') {
        console.warn('Profile fetch timed out, continuing without profile');
      } else {
        console.error('Error in fetchProfile:', error);
      }
    }
  };

  useEffect(() => {
    let mounted = true;
    let timeoutId: NodeJS.Timeout | null = null;
    
    // Set a maximum timeout for auth loading (5 seconds)
    // This prevents infinite loading if something goes wrong
    timeoutId = setTimeout(() => {
      if (mounted) {
        console.warn('Auth loading timeout - setting loading to false');
        setLoading(false);
      }
    }, 5000);
    
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;
        setSession(session);
        setUser(session?.user ?? null);
        
        try {
          if (session?.user) {
            // Set a timeout for profile fetching (3 seconds)
            const profileTimeout = setTimeout(() => {
              console.warn('Profile fetch timeout - continuing without profile');
              if (mounted) {
                setLoading(false);
                if (timeoutId) clearTimeout(timeoutId);
              }
            }, 3000);
            
            await fetchProfile(session.user.id);
            clearTimeout(profileTimeout);
          } else {
            setProfile(null);
          }
        } catch (error) {
          console.error('Error in auth state change handler:', error);
        } finally {
          if (mounted) {
            setLoading(false);
            if (timeoutId) clearTimeout(timeoutId);
          }
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return;
      setSession(session);
      setUser(session?.user ?? null);
      
      try {
        if (session?.user) {
          // Set a timeout for profile fetching (3 seconds)
          const profileTimeout = setTimeout(() => {
            console.warn('Profile fetch timeout on initial load - continuing without profile');
            if (mounted) {
              setLoading(false);
              if (timeoutId) clearTimeout(timeoutId);
            }
          }, 3000);
          
          await fetchProfile(session.user.id);
          clearTimeout(profileTimeout);
        }
      } catch (error) {
        console.error('Error fetching profile on initial load:', error);
      } finally {
        if (mounted) {
          setLoading(false);
          if (timeoutId) clearTimeout(timeoutId);
        }
      }
    }).catch((error) => {
      console.error('Error getting session:', error);
      if (mounted) {
        setLoading(false);
        if (timeoutId) clearTimeout(timeoutId);
      }
    });

    return () => {
      mounted = false;
      if (timeoutId) clearTimeout(timeoutId);
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async (email: string, password: string, fullName?: string, userType?: string) => {
    const redirectUrl = `${window.location.origin}/`;
    const finalUserType = userType || 'developer';
    
    const { data: signUpData, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          full_name: fullName,
          user_type: finalUserType
        }
      }
    });
    
    // Immediately create or update profile with user_type
    // The trigger creates the profile, but we need to ensure user_type is set correctly
    if (!error && signUpData.user) {
      // Wait a moment for the trigger to create the profile, then update it
      // Use upsert to handle both cases: profile exists or doesn't exist yet
      const profileData = {
        user_id: signUpData.user.id,
        email: signUpData.user.email || email,
        full_name: fullName || null,
        user_type: finalUserType
      };
      
      // Try to upsert the profile (insert or update)
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert(profileData, {
          onConflict: 'user_id',
          ignoreDuplicates: false
        });
      
      if (profileError) {
        console.error('Error creating/updating profile:', profileError);
        // If upsert fails, try insert (in case trigger hasn't run yet)
        const { error: insertError } = await supabase
          .from('profiles')
          .insert(profileData)
          .select()
          .single();
        
        if (insertError && !insertError.message.includes('duplicate')) {
          console.error('Error inserting profile:', insertError);
        }
      }
    }
    
    return { error };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { error };
  };

  const signOut = async () => {
    try {
      // Clear local state immediately for instant UI feedback
      setUser(null);
      setProfile(null);
      setSession(null);
      
      // Clear all Supabase-related localStorage keys immediately
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.includes('supabase') || key.includes('sb-'))) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
      
      // Clear sessionStorage
      sessionStorage.clear();
      
      // Sign out from Supabase (non-blocking - don't wait for it)
      supabase.auth.signOut().catch(err => {
        console.error('Supabase signOut error (non-critical):', err);
      });
      
      // Don't wait for verification - just clear and go
    } catch (error) {
      console.error('Error during sign out:', error);
      // Still clear local state even if there's an error
      setUser(null);
      setProfile(null);
      setSession(null);
      // Don't throw - allow sign out to complete
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, session, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    // During HMR, context might be temporarily undefined
    // Return a safe default instead of throwing
    console.warn('useAuth called outside AuthProvider, returning default values');
    return {
      user: null,
      profile: null,
      session: null,
      loading: true,
      signUp: async () => ({ error: new Error('Not authenticated') }),
      signIn: async () => ({ error: new Error('Not authenticated') }),
      signOut: async () => {},
    };
  }
  return context;
}
