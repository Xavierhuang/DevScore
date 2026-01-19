// Scoring logic for DevScore

export interface TrackRecord {
  priorProjects: number;
  budgetPerformance: string;
  gcStatus: string;
}

export interface ProjectData {
  hasBudget: boolean;
  hasGcContract: boolean;
  contingencyPct: number;
  softCostsReasonable: boolean;
  landBasisCompetitive: boolean;
  hasLoanTermSheet: boolean;
  ltcRatio: number;
  hasRateCap: boolean;
  competingSupply: number;
  rentGrowth: number;
  vacancyRate: number;
  employmentGrowth: number;
  populationGrowth: number;
  targetDemoGrowing: boolean;
  interestRateEnvironment: string;
  capRateAssumptionsOptimistic: boolean;
}

export function calculatePreConstructionScore(projectData: Partial<ProjectData>): number {
  let score = 0;
  
  // Hard Costs (0-1.5)
  if (projectData.hasBudget) score += 0.5;
  if (projectData.hasGcContract) score += 0.5;
  if ((projectData.contingencyPct || 0) < 5) score += 0.5;
  
  // Soft Costs (0-1.0)
  if (projectData.softCostsReasonable) score += 1.0;
  
  // Land (0-1.0)
  if (projectData.landBasisCompetitive) score += 1.0;
  
  // Financing (0-1.5)
  if (projectData.hasLoanTermSheet) score += 0.5;
  if ((projectData.ltcRatio || 0) > 0.75) score += 0.5;
  if (!projectData.hasRateCap) score += 0.5;
  
  return Math.min(5, score);
}

export function calculateExitStrategyScore(projectData: Partial<ProjectData>): number {
  let score = 0;
  
  // Market Timing (0-2.0)
  if ((projectData.competingSupply || 0) > 1000) score += 1.0;
  if ((projectData.rentGrowth || 5) < 3) score += 0.5;
  if ((projectData.vacancyRate || 5) > 8) score += 0.5;
  
  // Demand (0-1.5)
  if ((projectData.employmentGrowth || 3) < 2) score += 0.5;
  if ((projectData.populationGrowth || 2) < 1) score += 0.5;
  if (!projectData.targetDemoGrowing) score += 0.5;
  
  // Macro (0-1.5)
  if (projectData.interestRateEnvironment === 'rising') score += 0.5;
  if (projectData.capRateAssumptionsOptimistic) score += 1.0;
  
  return Math.min(5, score);
}

export function calculateDeveloperScore(trackRecord: TrackRecord): number {
  let score = 5;
  
  // Experience
  if (trackRecord.priorProjects === 0) score = 5;
  else if (trackRecord.priorProjects <= 2) score = 4;
  else if (trackRecord.priorProjects <= 5) score = 3;
  else if (trackRecord.priorProjects <= 10) score = 2;
  else score = 1;
  
  // Performance
  if (trackRecord.budgetPerformance === 'under') score -= 1;
  else if (trackRecord.budgetPerformance === 'within_5_10') score -= 0.5;
  else if (trackRecord.budgetPerformance === 'over_20') score += 1;
  
  // GC Status
  if (trackRecord.gcStatus === 'signed') score -= 0.5;
  else if (trackRecord.gcStatus === 'not_selected') score += 0.5;
  
  return Math.max(0, Math.min(5, score));
}

export function getTotalScore(preConstruction: number, exitStrategy: number, developer: number): number {
  return preConstruction + exitStrategy + developer;
}

export function getRiskLevel(score: number): { label: string; color: string; bgColor: string; icon: string } {
  if (score <= 5) {
    return { label: 'Low Risk', color: 'text-emerald-700', bgColor: 'risk-badge-low', icon: '✅' };
  } else if (score <= 8) {
    return { label: 'Low-Moderate Risk', color: 'text-amber-700', bgColor: 'risk-badge-moderate', icon: '📊' };
  } else if (score <= 11) {
    return { label: 'Moderate-High Risk', color: 'text-orange-700', bgColor: 'risk-badge-high', icon: '⚠️' };
  } else {
    return { label: 'High Risk', color: 'text-red-700', bgColor: 'risk-badge-critical', icon: '🔴' };
  }
}

export function getScoreBarColor(score: number): string {
  if (score <= 5) return 'score-bar-low';
  if (score <= 8) return 'score-bar-moderate';
  if (score <= 11) return 'score-bar-high';
  return 'score-bar-critical';
}

export function generateRecommendations(
  preConstructionScore: number,
  developerScore: number,
  trackRecord: TrackRecord
): Array<{ text: string; impact: number; priority: number }> {
  const recommendations: Array<{ text: string; impact: number; priority: number }> = [];

  if (preConstructionScore > 3) {
    recommendations.push({
      text: 'Increase contingency to 6.5% of total budget',
      impact: 0.5,
      priority: 1
    });
  }

  if (trackRecord.priorProjects < 3) {
    recommendations.push({
      text: 'Partner with an experienced co-developer',
      impact: 1.0,
      priority: 2
    });
  }

  if (trackRecord.gcStatus !== 'signed') {
    recommendations.push({
      text: 'Lock in construction pricing with signed GC contract',
      impact: 0.5,
      priority: 3
    });
  }

  if (developerScore > 3) {
    recommendations.push({
      text: 'Consider a smaller initial project to build track record',
      impact: 0.75,
      priority: 4
    });
  }

  return recommendations;
}
