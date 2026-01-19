import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { BarChart3, LogOut, User, LayoutDashboard, TrendingUp } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

export function Navbar() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      // Sign out immediately without waiting
      signOut().catch(err => {
        console.error('Sign out error (non-critical):', err);
      });
      
      // Redirect immediately - don't wait for async operations
      window.location.href = '/auth';
    } catch (error) {
      console.error('Sign out error:', error);
      // Always redirect even on error
      window.location.href = '/auth';
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-teal-800/50 bg-gradient-to-r from-teal-900 via-teal-800 to-teal-900 backdrop-blur supports-[backdrop-filter]:bg-teal-900/95 shadow-lg overflow-hidden">
      <div className="w-full max-w-7xl mx-auto flex h-16 items-center justify-between px-2 sm:px-4 md:px-8 gap-1 sm:gap-2 min-w-0">
        <Link to="/" className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-shrink">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center shadow-md flex-shrink-0">
            <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <span className="font-bold text-base sm:text-lg md:text-xl text-white drop-shadow-sm truncate">DevScore</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2 md:gap-3 flex-shrink-0 min-w-0">
          {user ? (
            <>
              <Button variant="ghost" size="sm" asChild className="text-white hover:bg-white/20 hover:text-white font-medium hidden sm:inline-flex">
                <Link to="/dashboard">
                  <LayoutDashboard className="w-4 h-4 mr-2" />
                  Dashboard
                </Link>
              </Button>
              <Button variant="ghost" size="icon" asChild className="text-white hover:bg-white/20 hover:text-white font-medium sm:hidden h-8 w-8">
                <Link to="/dashboard" title="Dashboard">
                  <LayoutDashboard className="w-4 h-4" />
                </Link>
              </Button>
              {profile?.user_type === 'investor' && (
                <>
                  <Button variant="ghost" size="sm" asChild className="text-white hover:bg-white/20 hover:text-white font-medium hidden sm:inline-flex">
                    <Link to="/analytics">Analytics</Link>
                  </Button>
                  <Button variant="ghost" size="icon" asChild className="text-white hover:bg-white/20 hover:text-white font-medium sm:hidden h-8 w-8">
                    <Link to="/analytics" title="Analytics">
                      <TrendingUp className="w-4 h-4" />
                    </Link>
                  </Button>
                </>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="rounded-full border-white/40 bg-white/10 text-white hover:bg-white/20 hover:border-white/60 shadow-sm flex-shrink-0 h-8 w-8 sm:h-10 sm:w-10">
                    <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem className="text-sm text-muted-foreground">
                    {user.email}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={handleSignOut}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild className="text-white hover:bg-white/20 hover:text-white font-medium hidden sm:inline-flex">
                <Link to="/auth">Log in</Link>
              </Button>
              <Button variant="ghost" size="icon" asChild className="text-white hover:bg-white/20 hover:text-white font-medium sm:hidden h-8 w-8">
                <Link to="/auth" title="Log in">
                  <User className="w-4 h-4" />
                </Link>
              </Button>
              <Button size="sm" asChild className="bg-emerald-500 hover:bg-emerald-600 text-white border-0 shadow-md font-medium text-xs sm:text-sm px-2 sm:px-3 h-8 sm:h-9">
                <Link to="/auth?mode=signup">Sign up</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
