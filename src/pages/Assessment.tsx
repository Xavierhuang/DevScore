import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { StepIndicator } from '@/components/StepIndicator';
import { FileUpload } from '@/components/FileUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { calculateDeveloperScore, calculatePreConstructionScore, calculateExitStrategyScore, getTotalScore, generateSimulatedMarketData } from '@/lib/scoring';
import { ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Assessment() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  // Step 1: Project basics
  const [projectName, setProjectName] = useState('');
  const [location, setLocation] = useState('');
  const [assetType, setAssetType] = useState('');
  const [totalCost, setTotalCost] = useState('');

  // Step 2: Files
  const [files, setFiles] = useState<any[]>([]);

  // Step 3: Track record
  const [priorProjects, setPriorProjects] = useState('');
  const [budgetPerformance, setBudgetPerformance] = useState('');
  const [gcName, setGcName] = useState('');
  const [gcStatus, setGcStatus] = useState('');

  useEffect(() => {
    // Add timeout to prevent infinite waiting
    const timeout = setTimeout(() => {
      if (!user) {
        console.warn('Auth loading timeout in Assessment - redirecting to auth');
        navigate('/auth?next=/assess');
      }
    }, 6000);
    
    if (!authLoading && !user) {
      clearTimeout(timeout);
      navigate('/auth?next=/assess');
    }
    
    return () => clearTimeout(timeout);
  }, [user, authLoading, navigate]);

  const handleSubmit = async () => {
    if (!user) {
      toast.error('You must be logged in to generate a score');
      return;
    }

    // Validate required fields
    if (!projectName.trim()) {
      toast.error('Project name is required');
      return;
    }
    if (!location.trim()) {
      toast.error('Location is required');
      return;
    }
    if (!assetType) {
      toast.error('Asset type is required');
      return;
    }

    setSaving(true);

    try {
      // Refresh session to ensure it's still valid
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session) {
        toast.error('Your session has expired. Please log in again.');
        navigate('/auth?next=/assess');
        return;
      }
      // Parse total cost safely
      const parsedTotalCost = totalCost 
        ? parseFloat(totalCost.replace(/[,$]/g, '')) 
        : null;
      
      // Extract data from uploaded files (if any completed analysis)
      const completedFile = files.find(f => f.status === 'complete' && f.extractedData);
      const extractedData = completedFile?.extractedData;
      
      const trackRecord = { 
        priorProjects: parseInt(priorProjects) || 0, 
        budgetPerformance: budgetPerformance || 'na', 
        gcStatus: gcStatus || 'not_selected' 
      };
      const developerScore = calculateDeveloperScore(trackRecord);
      
      // Calculate contingency percentage from extracted data or use default
      const totalCostValue = parsedTotalCost || extractedData?.totalCost || 0;
      const contingencyAmount = extractedData 
        ? (totalCostValue - (extractedData.hardCosts || 0) - (extractedData.softCosts || 0) - (extractedData.landCost || 0))
        : 0;
      const contingencyPct = totalCostValue > 0 
        ? (contingencyAmount / totalCostValue) * 100 
        : 0;
      
      const preConstructionScore = calculatePreConstructionScore({ 
        hasBudget: files.length > 0, 
        hasGcContract: gcStatus === 'signed',
        contingencyPct: contingencyPct || undefined,
        softCostsReasonable: true, // Default assumption for demo
        landBasisCompetitive: true, // Default assumption for demo
        hasLoanTermSheet: false, // Not collected in form
        ltcRatio: 0.7, // Default assumption
        hasRateCap: false // Default assumption
      });
      
      // Generate simulated market data based on location and asset type
      // For MVP/demo: This simulates what real API calls would return
      const simulatedMarketData = generateSimulatedMarketData(location, assetType);
      const exitStrategyScore = calculateExitStrategyScore(simulatedMarketData);
      
      const total = getTotalScore(preConstructionScore, exitStrategyScore, developerScore);

      const insertData = {
        user_id: user.id,
        name: projectName.trim(),
        location: location.trim(),
        asset_type: assetType,
        total_cost: parsedTotalCost,
        developer_name: user.user_metadata?.full_name || user.email || null,
        prior_projects: parseInt(priorProjects) || 0,
        budget_performance: budgetPerformance || null,
        gc_name: gcName.trim() || null,
        gc_status: gcStatus || null,
        pre_construction_score: preConstructionScore,
        exit_strategy_score: exitStrategyScore,
        developer_score: developerScore,
        total_score: total,
        status: 'Scored'
      };

      // Insert the project
      const { data, error } = await supabase
        .from('projects')
        .insert(insertData)
        .select()
        .single();

      if (error) {
        console.error('Supabase insert error:', error);
        console.error('Error details:', JSON.stringify(error, null, 2));
        console.error('Insert data:', JSON.stringify(insertData, null, 2));
        
        // Check for RLS recursion error
        if (error.message?.includes('infinite recursion') || error.message?.includes('recursion')) {
          throw new Error('Database policy error. Please contact support or try again. If this persists, the database policies may need to be updated.');
        }
        
        throw error;
      }

      if (!data) {
        throw new Error('Failed to create project - no data returned');
      }

      // Verify scores were saved
      if (data.pre_construction_score === null || data.exit_strategy_score === null || data.developer_score === null) {
        console.warn('Warning: Some scores may not have been saved correctly', data);
      }

      toast.success('Assessment complete!');
      navigate(`/results/${data.id}`);
    } catch (error: any) {
      console.error('Error submitting assessment:', error);
      console.error('Full error object:', error);
      
      let errorMessage = 'Failed to generate score. Please try again.';
      
      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.error_description) {
        errorMessage = error.error_description;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }
      
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const stepLabels = ['Basics', 'Documents', 'Experience', 'Score'];

  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />
      <div className="container max-w-2xl py-8 px-4">
        <div className="mb-8">
          <StepIndicator currentStep={step} totalSteps={4} labels={stepLabels} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {step === 1 && 'Tell us about your project'}
              {step === 2 && 'Upload Your Documents'}
              {step === 3 && 'Your Experience'}
              {step === 4 && 'Generate Your Score'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {step === 1 && (
              <>
                <div className="space-y-2">
                  <Label>Project Name</Label>
                  <Input value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="RiNo Towers" />
                </div>
                <div className="space-y-2">
                  <Label>Location (City, State)</Label>
                  <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Denver, CO" />
                </div>
                <div className="space-y-2">
                  <Label>What are you building?</Label>
                  <RadioGroup value={assetType} onValueChange={setAssetType}>
                    {['Multifamily', 'Office', 'Retail', 'Industrial', 'Mixed-Use'].map(type => (
                      <div key={type} className="flex items-center space-x-2">
                        <RadioGroupItem value={type} id={type} />
                        <Label htmlFor={type}>{type}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
                <div className="space-y-2">
                  <Label>Total Development Cost (estimate)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                    <Input className="pl-7" value={totalCost} onChange={(e) => setTotalCost(e.target.value)} placeholder="47,200,000" />
                  </div>
                </div>
              </>
            )}

            {step === 2 && <FileUpload onFilesChange={setFiles} />}

            {step === 3 && (
              <>
                <div className="space-y-2">
                  <Label>How many similar projects have you completed?</Label>
                  <RadioGroup value={priorProjects} onValueChange={setPriorProjects}>
                    {[{ v: '0', l: 'This is my first project' }, { v: '1', l: '1-2 projects' }, { v: '4', l: '3-5 projects' }, { v: '8', l: '6-10 projects' }, { v: '15', l: '10+ projects' }].map(o => (
                      <div key={o.v} className="flex items-center space-x-2">
                        <RadioGroupItem value={o.v} id={`p-${o.v}`} />
                        <Label htmlFor={`p-${o.v}`}>{o.l}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
                <div className="space-y-2">
                  <Label>Past performance vs. budget?</Label>
                  <RadioGroup value={budgetPerformance} onValueChange={setBudgetPerformance}>
                    {[{ v: 'under', l: 'Under budget' }, { v: 'within_5_10', l: 'Within 5-10% of budget' }, { v: 'over_10_20', l: '10-20% over budget' }, { v: 'over_20', l: '>20% over budget' }, { v: 'na', l: 'N/A - First project' }].map(o => (
                      <div key={o.v} className="flex items-center space-x-2">
                        <RadioGroupItem value={o.v} id={`b-${o.v}`} />
                        <Label htmlFor={`b-${o.v}`}>{o.l}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
                <div className="space-y-2">
                  <Label>General Contractor</Label>
                  <Input value={gcName} onChange={(e) => setGcName(e.target.value)} placeholder="GC Name" />
                  <RadioGroup value={gcStatus} onValueChange={setGcStatus} className="flex gap-4 mt-2">
                    {[{ v: 'signed', l: 'Contract signed' }, { v: 'negotiating', l: 'In negotiation' }, { v: 'not_selected', l: 'Not selected yet' }].map(o => (
                      <div key={o.v} className="flex items-center space-x-2">
                        <RadioGroupItem value={o.v} id={`gc-${o.v}`} />
                        <Label htmlFor={`gc-${o.v}`}>{o.l}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              </>
            )}

            {step === 4 && (
              <div className="text-center py-8">
                <p className="text-lg text-muted-foreground mb-4">Ready to generate your risk score?</p>
                <Button size="lg" onClick={handleSubmit} disabled={saving}>
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Generate Score
                </Button>
              </div>
            )}

            <div className="flex justify-between pt-4">
              {step > 1 && <Button variant="outline" onClick={() => setStep(s => s - 1)}><ArrowLeft className="w-4 h-4 mr-2" />Back</Button>}
              {step < 4 && (
                <Button className="ml-auto" onClick={() => setStep(s => s + 1)} disabled={step === 1 && (!projectName || !location || !assetType)}>
                  {step === 2 ? 'Continue' : 'Next Step'}<ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
