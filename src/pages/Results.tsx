import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { RiskBadge } from '@/components/RiskBadge';
import { ScoreProgress } from '@/components/ScoreProgress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { generateRecommendations } from '@/lib/scoring';
import { Download, Share2, Plus, Loader2, ArrowLeft, Lightbulb } from 'lucide-react';
import { toast } from 'sonner';

export default function Results() {
  const { id } = useParams();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) fetchProject();
  }, [id]);

  const fetchProject = async () => {
    const { data } = await supabase.from('projects').select('*').eq('id', id).maybeSingle();
    setProject(data);
    setLoading(false);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!project) return <div className="min-h-screen flex items-center justify-center">Project not found</div>;

  const recommendations = generateRecommendations(project.pre_construction_score, project.developer_score, {
    priorProjects: project.prior_projects || 0,
    budgetPerformance: project.budget_performance || '',
    gcStatus: project.gc_status || ''
  });

  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />
      <div className="container max-w-3xl py-8 px-4">
        <Link to="/dashboard" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4 mr-1" />Back to Dashboard
        </Link>

        <Card className="mb-6 overflow-hidden">
          <div className="bg-navy text-white p-8 text-center">
            <h1 className="text-2xl font-semibold mb-2">Your Development Risk Score</h1>
            <div className="text-7xl font-bold font-mono my-4">{project.total_score?.toFixed(0) || 0}<span className="text-3xl opacity-70">/15</span></div>
            <RiskBadge score={project.total_score || 0} size="lg" />
            <div className="mt-6 max-w-md mx-auto">
              <ScoreProgress score={project.total_score || 0} showLabels size="lg" />
            </div>
          </div>
        </Card>

        <Card className="mb-6">
          <CardHeader><CardTitle>Score Breakdown</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: 'Pre-Construction Model', score: project.pre_construction_score, desc: 'Budget, costs, financing assessment' },
              { label: 'Exit Strategy', score: project.exit_strategy_score, desc: 'Market timing, demand, macro factors' },
              { label: 'Developer Track Record', score: project.developer_score, desc: 'Experience and past performance' }
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div>
                  <p className="font-medium">{item.label}</p>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold font-mono">{item.score?.toFixed(1) || 0}</span>
                  <span className="text-muted-foreground"> / 5</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {recommendations.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Lightbulb className="w-5 h-5 text-primary" />Key Recommendations</CardTitle>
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
          <Button variant="outline"><Download className="w-4 h-4 mr-2" />Download Report</Button>
          <Button onClick={handleShare}><Share2 className="w-4 h-4 mr-2" />Share with Investor</Button>
          <Button variant="outline" asChild><Link to="/assess"><Plus className="w-4 h-4 mr-2" />New Assessment</Link></Button>
        </div>
      </div>
    </div>
  );
}
