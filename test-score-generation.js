// Quick test script to verify score generation logic
const { 
  calculateDeveloperScore, 
  calculatePreConstructionScore, 
  calculateExitStrategyScore, 
  getTotalScore,
  generateSimulatedMarketData 
} = require('./src/lib/scoring.ts');

// Test case 1: Basic score generation
console.log('=== Test 1: Basic Score Generation ===');
const trackRecord = {
  priorProjects: 2,
  budgetPerformance: 'within_5_10',
  gcStatus: 'signed'
};

const developerScore = calculateDeveloperScore(trackRecord);
console.log('Developer Score:', developerScore);

const preConstructionScore = calculatePreConstructionScore({
  hasBudget: true,
  hasGcContract: true,
  contingencyPct: 4.4,
  softCostsReasonable: true,
  landBasisCompetitive: true,
  hasLoanTermSheet: false,
  ltcRatio: 0.7,
  hasRateCap: false
});
console.log('Pre-Construction Score:', preConstructionScore);

const marketData = generateSimulatedMarketData('Denver, CO', 'Multifamily');
console.log('Market Data:', marketData);
const exitStrategyScore = calculateExitStrategyScore(marketData);
console.log('Exit Strategy Score:', exitStrategyScore);

const total = getTotalScore(preConstructionScore, exitStrategyScore, developerScore);
console.log('Total Score:', total);
console.log('Score Range Valid:', total >= 3 && total <= 15);
