import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, TrendingUp } from 'lucide-react';

const COLORS = ['#059669', '#D97706', '#F59E0B', '#DC2626', '#991B1B'];

export default function Analytics() {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Add timeout to prevent infinite waiting
    const timeout = setTimeout(() => {
      if (!user) {
        console.warn('Auth loading timeout in Analytics - redirecting to auth');
        navigate('/auth');
      } else if (profile && profile.user_type !== 'investor') {
        navigate('/dashboard');
      }
    }, 6000);
    
    if (!authLoading && !user) {
      clearTimeout(timeout);
      navigate('/auth');
    }
    if (!authLoading && profile && profile.user_type !== 'investor') {
      clearTimeout(timeout);
      navigate('/dashboard');
    }
    
    return () => clearTimeout(timeout);
  }, [user, profile, authLoading, navigate]);

  useEffect(() => {
    if (user) fetchProjects();
  }, [user]);

  const fetchProjects = async () => {
    // Investors can see all shared projects
    const { data } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    setProjects(data || []);
    setLoading(false);
  };

  // Calculate risk distribution
  const getRiskDistribution = () => {
    const distribution = {
      low: 0,
      lowMod: 0,
      moderate: 0,
      high: 0,
      extreme: 0
    };

    projects.forEach(p => {
      const score = p.total_score || 0;
      if (score <= 5) distribution.low++;
      else if (score <= 8) distribution.lowMod++;
      else if (score <= 11) distribution.moderate++;
      else if (score <= 13) distribution.high++;
      else distribution.extreme++;
    });

    return [
      { name: 'Low Risk (3-5)', value: distribution.low, deals: distribution.low },
      { name: 'Low-Mod (6-8)', value: distribution.lowMod, deals: distribution.lowMod },
      { name: 'Moderate (9-11)', value: distribution.moderate, deals: distribution.moderate },
      { name: 'High Risk (12-13)', value: distribution.high, deals: distribution.high },
      { name: 'Extreme (14-15)', value: distribution.extreme, deals: distribution.extreme }
    ];
  };

  // Calculate by asset type
  const getByAssetType = () => {
    const byType: Record<string, { count: number; totalScore: number }> = {};

    projects.forEach(p => {
      const type = p.asset_type || 'Other';
      if (!byType[type]) {
        byType[type] = { count: 0, totalScore: 0 };
      }
      byType[type].count++;
      byType[type].totalScore += p.total_score || 0;
    });

    return Object.entries(byType).map(([type, data]) => ({
      type,
      deals: data.count,
      avg: data.count > 0 ? (data.totalScore / data.count).toFixed(1) : '0'
    }));
  };

  // Calculate by geography
  const getByGeography = () => {
    const byLocation: Record<string, { count: number; totalScore: number }> = {};

    projects.forEach(p => {
      const location = p.location || 'Unknown';
      const city = location.split(',')[0].trim();
      if (!byLocation[city]) {
        byLocation[city] = { count: 0, totalScore: 0 };
      }
      byLocation[city].count++;
      byLocation[city].totalScore += p.total_score || 0;
    });

    return Object.entries(byLocation)
      .map(([city, data]) => ({
        city,
        deals: data.count,
        avg: data.count > 0 ? (data.totalScore / data.count).toFixed(1) : '0'
      }))
      .sort((a, b) => b.deals - a.deals)
      .slice(0, 10);
  };

  // Calculate deal flow trends
  const getDealFlowTrends = () => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentProjects = projects.filter(p => {
      const createdAt = new Date(p.created_at);
      return createdAt >= thirtyDaysAgo;
    });

    return {
      newDeals: recentProjects.length,
      meetingsScheduled: Math.floor(recentProjects.length * 0.4), // Mock data
      dealsPassed: Math.floor(recentProjects.length * 0.6) // Mock data
    };
  };

  // Don't wait indefinitely - show loading only if we're actively loading and have a user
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

  const riskDistribution = getRiskDistribution();
  const byAssetType = getByAssetType();
  const byGeography = getByGeography();
  const trends = getDealFlowTrends();

  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />
      <div className="container py-8 px-4 md:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Portfolio Analytics</h1>
          <p className="text-muted-foreground">Insights across all deals in your pipeline</p>
        </div>

        {/* Risk Distribution */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Risk Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {riskDistribution.map((item, index) => (
                <div key={item.name} className="flex items-center gap-4">
                  <div className="w-32 text-sm text-muted-foreground">{item.name}</div>
                  <div className="flex-1 flex items-center gap-2">
                    <div className="flex-1 bg-muted rounded-full h-6 relative overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${(item.deals / Math.max(projects.length, 1)) * 100}%`,
                          backgroundColor: COLORS[index % COLORS.length]
                        }}
                      />
                    </div>
                    <div className="w-16 text-right font-semibold">{item.deals} deals</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* By Asset Type */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>By Asset Type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {byAssetType.map((item) => (
                <div key={item.type} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="font-medium">{item.type}</div>
                  <div className="flex items-center gap-4">
                    <span className="text-muted-foreground">{item.deals} deals</span>
                    <span className="font-semibold">Avg: {item.avg}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* By Geography */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>By Geography</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {byGeography.map((item) => (
                <div key={item.city} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="font-medium">{item.city}</div>
                  <div className="flex items-center gap-4">
                    <span className="text-muted-foreground">{item.deals} deals</span>
                    <span className="font-semibold">Avg: {item.avg}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Deal Flow Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Deal Flow Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Last 30 days</div>
                <div className="text-2xl font-bold">{trends.newDeals} new deals</div>
                <div className="text-xs text-muted-foreground mt-1">submitted</div>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Meetings</div>
                <div className="text-2xl font-bold">{trends.meetingsScheduled} scheduled</div>
                <div className="text-xs text-muted-foreground mt-1">in pipeline</div>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Deals</div>
                <div className="text-2xl font-bold">{trends.dealsPassed} passed</div>
                <div className="text-xs text-muted-foreground mt-1">not pursued</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

