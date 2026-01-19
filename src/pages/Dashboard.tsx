import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { DealCard } from '@/components/DealCard';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Search, Plus, Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [riskFilter, setRiskFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) fetchProjects();
  }, [user]);

  const fetchProjects = async () => {
    const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
    setProjects(data || []);
    setLoading(false);
  };

  const filteredProjects = projects.filter(p => {
    if (riskFilter !== 'all') {
      const score = p.total_score;
      if (riskFilter === 'low' && score > 5) return false;
      if (riskFilter === 'moderate' && (score <= 5 || score > 8)) return false;
      if (riskFilter === 'high' && score <= 8) return false;
    }
    if (typeFilter !== 'all' && p.asset_type !== typeFilter) return false;
    return true;
  });

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />
      <div className="container py-8 px-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Deal Pipeline</h1>
            <p className="text-muted-foreground">{projects.length} projects</p>
          </div>
          <Button onClick={() => navigate('/assess')}>
            <Plus className="w-4 h-4 mr-2" />
            New Assessment
          </Button>
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          <Select value={riskFilter} onValueChange={setRiskFilter}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Risk Level" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Risks</SelectItem>
              <SelectItem value="low">Low (3-5)</SelectItem>
              <SelectItem value="moderate">Moderate (6-8)</SelectItem>
              <SelectItem value="high">High (9+)</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Asset Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="Multifamily">Multifamily</SelectItem>
              <SelectItem value="Office">Office</SelectItem>
              <SelectItem value="Retail">Retail</SelectItem>
              <SelectItem value="Industrial">Industrial</SelectItem>
              <SelectItem value="Mixed-Use">Mixed-Use</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4">No projects yet</p>
            <Button onClick={() => navigate('/assess')}>Start Your First Assessment</Button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <DealCard
                key={project.id}
                id={project.id}
                name={project.name}
                location={project.location}
                assetType={project.asset_type}
                totalCost={project.total_cost || 0}
                unitCount={project.unit_count}
                totalScore={project.total_score || 0}
                developerName={project.developer_name}
                priorProjects={project.prior_projects}
                createdAt={project.created_at}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
