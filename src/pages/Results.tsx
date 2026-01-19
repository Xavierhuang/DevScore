import { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { RiskBadge } from '@/components/RiskBadge';
import { ScoreProgress } from '@/components/ScoreProgress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { generateRecommendations } from '@/lib/scoring';
import { Download, Share2, Plus, Loader2, ArrowLeft, Lightbulb, Calendar, Bookmark, X, FileText, AlertCircle, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

export default function Results() {
  const { id } = useParams();
  const location = useLocation();
  const { user, profile, loading: authLoading } = useAuth();
  const [project, setProject] = useState<any>(null);
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [onWatchlist, setOnWatchlist] = useState(false);

  // Check if this is a shared link (accessed via /deal/ route)
  const isSharedLink = location.pathname.startsWith('/deal/');

  // Ensure investor has share access when accessing via shared link
  const ensureShareAccess = async (): Promise<boolean> => {
    if (!user || !id) {
      console.log('ensureShareAccess: Missing user or id', { user: !!user, id });
      return false;
    }
    
    try {
      console.log('ensureShareAccess: Checking for existing share...', { project_id: id, user_id: user.id });
      
      // Check if share already exists
      const { data: existingShare, error: checkError } = await supabase
        .from('project_shares')
        .select('id')
        .eq('project_id', id)
        .eq('shared_with', user.id)
        .maybeSingle();

      if (checkError) {
        console.error('Error checking for existing share:', checkError);
      }

      // If no share exists, create one
      if (!existingShare) {
        console.log('ensureShareAccess: Creating new share record...');
        const { data: newShare, error: shareError } = await supabase
          .from('project_shares')
          .insert({
            project_id: id,
            shared_with: user.id
          })
          .select()
          .single();

        if (shareError) {
          console.error('Error creating share:', shareError);
          console.error('Share error details:', {
            message: shareError.message,
            details: shareError.details,
            hint: shareError.hint,
            code: shareError.code
          });
          return false;
        }
        
        console.log('ensureShareAccess: Share created successfully', newShare);
        return true;
      } else {
        console.log('ensureShareAccess: Share already exists', existingShare);
        return true;
      }
    } catch (error) {
      console.error('Error ensuring share access:', error);
      return false;
    }
  };

  useEffect(() => {
    if (!id) return;
    
    // If auth is still loading and we don't have a user yet, wait
    // But if we have a user, proceed even if authLoading is true (handles stuck loading state)
    if (authLoading && !user) {
      console.log('Results: Waiting for auth to load...', { authLoading, hasUser: !!user });
      return;
    }
    
    // If we don't have auth context at all (HMR issue), wait a bit and retry
    if (authLoading === undefined) {
      console.log('Results: Auth context not ready, waiting...');
      const timeout = setTimeout(() => {
        // Retry after a short delay
        if (id) {
          console.log('Results: Retrying after auth context delay...');
        }
      }, 100);
      return () => clearTimeout(timeout);
    }
    
    const loadData = async () => {
      console.log('Results: Loading data', { 
        id, 
        isSharedLink, 
        hasUser: !!user, 
        userId: user?.id,
        userType: profile?.user_type,
        pathname: location.pathname,
        authLoading 
      });
      
      // For shared links accessed by investors, create share record first
      if (isSharedLink && user) {
        // Check if user is investor (either from profile or check profile directly)
        let isInvestor = profile?.user_type === 'investor';
        
        // If profile not loaded yet, try to fetch it
        if (!profile && user) {
          console.log('Results: Profile not loaded, fetching directly...');
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('user_type')
            .eq('user_id', user.id)
            .maybeSingle();
          
          if (profileError) {
            console.error('Results: Error fetching profile:', profileError);
          } else {
            isInvestor = profileData?.user_type === 'investor';
            console.log('Results: Fetched profile directly', { userType: profileData?.user_type, isInvestor });
          }
        }
        
        if (isInvestor) {
          console.log('Results: Investor accessing shared link, ensuring share access...');
          const shareCreated = await ensureShareAccess();
          if (shareCreated) {
            console.log('Results: Share created, waiting for commit...');
            // Wait longer to ensure share is committed and RLS policies are updated
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Verify share was created
            const { data: verifyShare, error: verifyError } = await supabase
              .from('project_shares')
              .select('id')
              .eq('project_id', id)
              .eq('shared_with', user.id)
              .maybeSingle();
            
            if (verifyError) {
              console.error('Results: Error verifying share:', verifyError);
            }
            
            if (verifyShare) {
              console.log('Results: Share verified, proceeding to fetch project');
            } else {
              console.warn('Results: Share not found after creation, but continuing...');
            }
          } else {
            console.warn('Results: Failed to create share, but continuing...');
          }
        } else {
          console.log('Results: Not an investor, skipping share creation', { userType: profile?.user_type });
        }
      }
      
      await fetchProject();
      fetchDocuments();
    };
    
    loadData();
  }, [id, isSharedLink, user?.id, profile?.user_type, location.pathname, authLoading]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      console.log('fetchProject: Attempting to fetch project', { id, isSharedLink, userType: profile?.user_type });
      
      const { data, error } = await supabase.from('projects').select('*').eq('id', id).maybeSingle();
      
      if (error) {
        console.error('fetchProject: Error fetching project:', error);
        console.error('Error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        
        // If it's a shared link and we got an error, try creating share and retrying
        if (isSharedLink && user && profile?.user_type === 'investor') {
          console.log('fetchProject: Retrying with share creation...');
          const shareCreated = await ensureShareAccess();
          
          if (shareCreated) {
            // Wait a bit longer for share to be committed
            await new Promise(resolve => setTimeout(resolve, 300));
            
            // Retry once
            const { data: retryData, error: retryError } = await supabase
              .from('projects')
              .select('*')
              .eq('id', id)
              .maybeSingle();
            
            if (retryError) {
              console.error('fetchProject: Retry also failed:', retryError);
              toast.error('You do not have access to this project. Please contact the project owner.');
              setLoading(false);
              return;
            }
            
            console.log('fetchProject: Retry successful!', retryData);
            setProject(retryData);
            setLoading(false);
            return;
          } else {
            console.error('fetchProject: Failed to create share, cannot access project');
            toast.error('Unable to access this project. The share link may be invalid or expired.');
            setLoading(false);
            return;
          }
        }
        
        // For non-shared links or other errors
        if (error.code === 'PGRST116') {
          toast.error('Project not found');
        } else if (error.message.includes('permission') || error.message.includes('policy')) {
          toast.error('You do not have permission to view this project');
        } else {
          toast.error(`Failed to load project: ${error.message}`);
        }
        setLoading(false);
        return;
      }
      
      if (!data) {
        console.warn('fetchProject: No data returned');
        // For shared links, try one more time after a longer delay
        if (isSharedLink && user && profile?.user_type === 'investor') {
          console.log('fetchProject: No data on shared link, retrying after delay...');
          await new Promise(resolve => setTimeout(resolve, 500));
          const { data: finalRetry, error: finalError } = await supabase
            .from('projects')
            .select('*')
            .eq('id', id)
            .maybeSingle();
          
          if (finalError || !finalRetry) {
            toast.error('Project not found or you do not have access');
            setLoading(false);
            return;
          }
          
          setProject(finalRetry);
          setLoading(false);
          return;
        }
        
        toast.error('Project not found');
        setLoading(false);
        return;
      }
      
      console.log('fetchProject: Success!', { projectName: data.name, projectId: data.id });
      setProject(data);
      setLoading(false);
    } catch (error) {
      console.error('fetchProject: Unexpected error:', error);
      toast.error('Failed to load project');
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    try {
      const { data, error } = await supabase.from('documents').select('*').eq('project_id', id);
      
      if (error) {
        console.error('Error fetching documents:', error);
        return;
      }
      
      setDocuments(data || []);
    } catch (error) {
      console.error('Error fetching documents:', error);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  const handleRequestMeeting = () => {
    toast.info('Meeting request feature coming soon!');
  };

  const handleWatchlist = () => {
    setOnWatchlist(!onWatchlist);
    toast.success(onWatchlist ? 'Removed from watchlist' : 'Added to watchlist');
  };

  const handlePass = () => {
    toast.info('Deal marked as passed');
  };

  const handleDownloadReport = async () => {
    try {
      // For MVP, we'll generate a simple text report
      // In production, this would generate a PDF
      const report = `
DevScore Risk Assessment Report
${'='.repeat(50)}

Project: ${project.name}
Location: ${project.location}
Asset Type: ${project.asset_type}
Total Cost: $${((project.total_cost || 0) / 1000000).toFixed(1)}M

Risk Score: ${project.total_score?.toFixed(1) || 0}/15

Score Breakdown:
- Pre-Construction: ${project.pre_construction_score?.toFixed(1) || 0}/5
- Exit Strategy: ${project.exit_strategy_score?.toFixed(1) || 0}/5
- Developer Track Record: ${project.developer_score?.toFixed(1) || 0}/5

Generated: ${new Date().toLocaleDateString()}
      `.trim();

      // Create a blob and download
      const blob = new Blob([report], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project.name.replace(/\s+/g, '_')}_DevScore_Report.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success('Report downloaded successfully!');
    } catch (error) {
      console.error('Error downloading report:', error);
      toast.error('Failed to download report. Please try again.');
    }
  };

  const getKeyConcerns = () => {
    const concerns: Array<{ level: 'high' | 'moderate'; text: string }> = [];
    
    if ((project.exit_strategy_score || 0) > 3) {
      concerns.push({
        level: 'high',
        text: 'High competing supply in submarket'
      });
    }
    
    if ((project.pre_construction_score || 0) > 3) {
      concerns.push({
        level: 'moderate',
        text: 'Low contingency buffer'
      });
    }
    
    if ((project.developer_score || 0) > 3) {
      concerns.push({
        level: 'moderate',
        text: 'Developer scaling up significantly'
      });
    }
    
    return concerns;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-muted-foreground">
          {isSharedLink && user && profile?.user_type === 'investor' 
            ? 'Setting up access...' 
            : 'Loading project...'}
        </p>
      </div>
    );
  }
  
  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4">
        <div className="text-center">
          <p className="text-lg font-medium mb-2">Project not found</p>
          <p className="text-sm text-muted-foreground mb-4">
            {isSharedLink 
              ? 'This share link may be invalid or you may not have access to this project.'
              : 'The project you are looking for does not exist.'}
          </p>
          <Button asChild>
            <Link to="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  const recommendations = generateRecommendations(project.pre_construction_score, project.developer_score, {
    priorProjects: project.prior_projects || 0,
    budgetPerformance: project.budget_performance || '',
    gcStatus: project.gc_status || ''
  });

  const keyConcerns = getKeyConcerns();
  const isInvestor = profile?.user_type === 'investor';
  const isOwner = project.user_id === user?.id;

  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />
      <div className="container max-w-3xl py-8 px-4">
        <Link to="/dashboard" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4 mr-1" />Back to {isInvestor ? 'Pipeline' : 'Dashboard'}
        </Link>

        <Card className="mb-6 overflow-hidden">
          <div className="bg-navy text-white p-8 text-center">
            <h1 className="text-2xl font-semibold mb-2">
              {isOwner ? 'Your Development Risk Score' : `${project.name} - Risk Score`}
            </h1>
            <div className="text-7xl font-bold font-mono my-4">{project.total_score?.toFixed(0) || 0}<span className="text-3xl opacity-70">/15</span></div>
            <RiskBadge score={project.total_score || 0} size="lg" />
            <div className="mt-6 max-w-md mx-auto">
              <ScoreProgress score={project.total_score || 0} showLabels size="lg" />
            </div>
          </div>
        </Card>

        {/* Project Overview */}
        <Card className="mb-6">
          <CardHeader><CardTitle>Project Overview</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Asset Type</p>
              <p className="font-medium">{project.asset_type}</p>
            </div>
            {project.unit_count && (
              <div>
                <p className="text-sm text-muted-foreground">Units</p>
                <p className="font-medium">{project.unit_count}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-muted-foreground">Total Cost</p>
              <p className="font-medium">${((project.total_cost || 0) / 1000000).toFixed(1)}M</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Developer</p>
              <p className="font-medium">{project.developer_name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <p className="font-medium">{project.status || 'Scored'}</p>
            </div>
          </CardContent>
        </Card>

        {/* Key Concerns */}
        {keyConcerns.length > 0 && (
          <Card className="mb-6">
            <CardHeader><CardTitle>Key Concerns</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {keyConcerns.map((concern, i) => (
                  <div key={i} className={`flex items-start gap-2 p-3 rounded-lg ${
                    concern.level === 'high' ? 'bg-teal-50 border border-teal-200' : 'bg-amber-50 border border-amber-200'
                  }`}>
                    {concern.level === 'high' ? (
                      <AlertCircle className="w-5 h-5 text-teal-600 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
                    )}
                    <p className={`text-sm ${concern.level === 'high' ? 'text-teal-800' : 'text-amber-800'}`}>
                      {concern.text}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="mb-6">
          <CardHeader><CardTitle>Score Breakdown</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[
              { 
                label: 'Pre-Construction Model', 
                score: project.pre_construction_score, 
                desc: 'Budget, costs, financing assessment',
                details: [
                  { label: 'Hard Costs', score: 0.8, note: project.gc_status === 'signed' ? 'Detailed budget with GC contract' : 'Budget needs GC contract' },
                  { label: 'Soft Costs', score: 0.7, note: 'Appropriate A&E and permit budgets' },
                  { label: 'Land', score: 0.9, note: 'Competitive basis' },
                  { label: 'Financing', score: 0.6, note: project.gc_status === 'signed' ? 'Conservative LTC' : 'Financing terms needed' }
                ]
              },
              { 
                label: 'Exit Strategy', 
                score: project.exit_strategy_score, 
                desc: 'Market timing, demand, macro factors',
                details: [
                  { label: 'Market Timing', score: 1.2, note: 'Moderate competition' },
                  { label: 'Demand', score: 0.8, note: 'Strong underlying demand' },
                  { label: 'Macro', score: 1.0, note: 'Cap rate assumptions reasonable' }
                ]
              },
              { 
                label: 'Developer Track Record', 
                score: project.developer_score, 
                desc: 'Experience and past performance',
                details: [
                  { label: 'Experience', score: project.developer_score || 0, note: `${project.prior_projects || 0} prior projects completed` }
                ]
              }
            ].map(item => (
              <div key={item.label} className="p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-medium">{item.label}</p>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold font-mono">{item.score?.toFixed(1) || 0}</span>
                    <span className="text-muted-foreground"> / 5</span>
                  </div>
                </div>
                {item.details && (
                  <div className="mt-3 space-y-2 pl-4 border-l-2 border-primary/20">
                    {item.details.map((detail, idx) => (
                      <div key={idx} className="text-sm">
                        <span className="font-medium">{detail.label}:</span> {detail.score} pts
                        <span className="text-muted-foreground ml-2">• {detail.note}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Documents */}
        {documents.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Documents ({documents.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {documents.map((doc) => (
                  <div key={doc.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <FileText className="w-5 h-5 text-primary" />
                    <div className="flex-1">
                      <p className="font-medium">{doc.filename}</p>
                      <p className="text-xs text-muted-foreground">{doc.file_type || 'Document'}</p>
                    </div>
                    <Button variant="ghost" size="sm">View</Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {recommendations.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Lightbulb className="w-5 h-5 text-primary" />Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-3 p-3 bg-primary/5 rounded-lg">
                    <span className="w-6 h-6 rounded-full bg-primary text-white text-sm flex items-center justify-center flex-shrink-0">{i + 1}</span>
                    <div>
                      <p className="font-medium">{rec.text}</p>
                      <p className="text-sm text-emerald-600">→ Improves score by {rec.impact} points</p>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        <div className="flex flex-wrap gap-3 justify-center">
          <Button variant="outline" onClick={handleDownloadReport}>
            <Download className="w-4 h-4 mr-2" />Download Report
          </Button>
          {isOwner && (
            <Button asChild>
              <Link to={`/share/${id}`}>
                <Share2 className="w-4 h-4 mr-2" />Share with Investor
              </Link>
            </Button>
          )}
          {isInvestor && (
            <>
              <Button onClick={handleRequestMeeting}><Calendar className="w-4 h-4 mr-2" />Request Meeting</Button>
              <Button variant="outline" onClick={handleWatchlist}>
                <Bookmark className={`w-4 h-4 mr-2 ${onWatchlist ? 'fill-current' : ''}`} />
                {onWatchlist ? 'On Watchlist' : 'Add to Watchlist'}
              </Button>
              <Button variant="outline" onClick={handlePass}>
                <X className="w-4 h-4 mr-2" />Pass
              </Button>
            </>
          )}
          {isOwner && (
            <Button variant="outline" asChild>
              <Link to="/assess"><Plus className="w-4 h-4 mr-2" />New Assessment</Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
