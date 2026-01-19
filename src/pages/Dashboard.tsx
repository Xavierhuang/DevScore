import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { DealCard } from '@/components/DealCard';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Search, Plus, Loader2, ArrowUpDown } from 'lucide-react';

export default function Dashboard() {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [riskFilter, setRiskFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [sizeFilter, setSizeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('risk-low');

  useEffect(() => {
    // Add timeout to prevent infinite waiting
    const timeout = setTimeout(() => {
      if (!user) {
        console.warn('Auth loading timeout - redirecting to auth');
        navigate('/auth');
      }
    }, 6000);
    
    if (!authLoading && !user) {
      clearTimeout(timeout);
      navigate('/auth');
    }
    
    return () => clearTimeout(timeout);
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user && !authLoading) {
      fetchProjects();
    }
  }, [user, authLoading]);

  const fetchProjects = async () => {
    if (profile?.user_type === 'developer') {
      // Developers see only their own projects
      const { data } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });
      setProjects(data || []);
    } else {
      // Investors see all projects (shared with them)
      const { data } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });
      setProjects(data || []);
    }
    setLoading(false);
  };

  // Get unique locations for filter
  const locations = Array.from(new Set(projects.map(p => p.location).filter(Boolean)));

  const filteredProjects = projects.filter(p => {
    if (riskFilter !== 'all') {
      const score = p.total_score || 0;
      if (riskFilter === 'low' && score > 5) return false;
      if (riskFilter === 'moderate' && (score <= 5 || score > 8)) return false;
      if (riskFilter === 'high' && score <= 8) return false;
    }
    if (typeFilter !== 'all' && p.asset_type !== typeFilter) return false;
    if (locationFilter !== 'all' && p.location !== locationFilter) return false;
    if (sizeFilter !== 'all') {
      const cost = p.total_cost || 0;
      if (sizeFilter === 'small' && cost >= 10000000) return false;
      if (sizeFilter === 'medium' && (cost < 10000000 || cost >= 50000000)) return false;
      if (sizeFilter === 'large' && cost < 50000000) return false;
    }
    return true;
  });

  // Sort projects
  const sortedProjects = [...filteredProjects].sort((a, b) => {
    switch (sortBy) {
      case 'risk-low':
        return (a.total_score || 0) - (b.total_score || 0);
      case 'risk-high':
        return (b.total_score || 0) - (a.total_score || 0);
      case 'newest':
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      case 'oldest':
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      case 'cost-high':
        return (b.total_cost || 0) - (a.total_cost || 0);
      case 'cost-low':
        return (a.total_cost || 0) - (b.total_cost || 0);
      default:
        return 0;
    }
  });

  // Don't wait indefinitely - show loading only if we're actively loading and have a user
  // If authLoading is stuck, proceed anyway if we have a user
  if ((authLoading && !user) || (loading && user)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  
  // If we've been loading too long, show the page anyway
  if (!user && !authLoading) {
    return null; // Will redirect via useEffect
  }

  const isInvestor = profile?.user_type === 'investor';

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <Navbar />
      <div className="container py-8 px-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              {isInvestor ? 'Deal Pipeline' : 'My Projects'}
            </h1>
            <p className="text-slate-600 mt-1">
              {sortedProjects.length} {sortedProjects.length === 1 ? 'project' : 'projects'}
              {isInvestor && ` • ${projects.length} total`}
            </p>
          </div>
          {!isInvestor && (
            <Button onClick={() => navigate('/assess')} className="bg-teal-600 hover:bg-teal-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              New Assessment
            </Button>
          )}
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          <Select value={riskFilter} onValueChange={setRiskFilter}>
            <SelectTrigger className="w-40 border-slate-300 focus:border-teal-500"><SelectValue placeholder="Risk Level" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Risks</SelectItem>
              <SelectItem value="low">Low (3-5)</SelectItem>
              <SelectItem value="moderate">Moderate (6-8)</SelectItem>
              <SelectItem value="high">High (9+)</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40 border-slate-300 focus:border-teal-500"><SelectValue placeholder="Asset Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="Multifamily">Multifamily</SelectItem>
              <SelectItem value="Office">Office</SelectItem>
              <SelectItem value="Retail">Retail</SelectItem>
              <SelectItem value="Industrial">Industrial</SelectItem>
              <SelectItem value="Mixed-Use">Mixed-Use</SelectItem>
            </SelectContent>
          </Select>
          {isInvestor && (
            <>
              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger className="w-40 border-slate-300 focus:border-teal-500"><SelectValue placeholder="Location" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {locations.map(loc => (
                    <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sizeFilter} onValueChange={setSizeFilter}>
                <SelectTrigger className="w-40 border-slate-300 focus:border-teal-500"><SelectValue placeholder="Size" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sizes</SelectItem>
                  <SelectItem value="small">Small (&lt;$10M)</SelectItem>
                  <SelectItem value="medium">Medium ($10M-$50M)</SelectItem>
                  <SelectItem value="large">Large (&gt;$50M)</SelectItem>
                </SelectContent>
              </Select>
            </>
          )}
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-48 border-slate-300 focus:border-teal-500">
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4" />
                <SelectValue placeholder="Sort by" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="risk-low">Risk Score (Low to High)</SelectItem>
              <SelectItem value="risk-high">Risk Score (High to Low)</SelectItem>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
              <SelectItem value="cost-high">Cost (High to Low)</SelectItem>
              <SelectItem value="cost-low">Cost (Low to High)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {sortedProjects.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4">
              {isInvestor ? 'No deals match your filters' : 'No projects yet'}
            </p>
            {!isInvestor && (
              <Button onClick={() => navigate('/assess')}>Start Your First Assessment</Button>
            )}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sortedProjects.map((project) => (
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
