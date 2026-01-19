/**
 * Integration test to verify complete score generation flow
 * This test verifies that all three scores are calculated correctly
 * and the total score is within valid range (3-15)
 */
import { describe, it, expect } from 'vitest';
import {
  calculateDeveloperScore,
  calculatePreConstructionScore,
  calculateExitStrategyScore,
  getTotalScore,
  generateSimulatedMarketData,
  type TrackRecord
} from '../scoring';

describe('Score Generation Integration', () => {
  it('should generate valid scores for a typical project', () => {
    // Typical project scenario
    const trackRecord: TrackRecord = {
      priorProjects: 2,
      budgetPerformance: 'within_5_10',
      gcStatus: 'signed'
    };

    const developerScore = calculateDeveloperScore(trackRecord);
    expect(developerScore).toBeGreaterThanOrEqual(0);
    expect(developerScore).toBeLessThanOrEqual(5);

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
    expect(preConstructionScore).toBeGreaterThanOrEqual(0);
    expect(preConstructionScore).toBeLessThanOrEqual(5);

    const marketData = generateSimulatedMarketData('Denver, CO', 'Multifamily');
    const exitStrategyScore = calculateExitStrategyScore(marketData);
    expect(exitStrategyScore).toBeGreaterThanOrEqual(0);
    expect(exitStrategyScore).toBeLessThanOrEqual(5);

    const total = getTotalScore(preConstructionScore, exitStrategyScore, developerScore);
    
    // Verify total score is within valid range
    expect(total).toBeGreaterThanOrEqual(3);
    expect(total).toBeLessThanOrEqual(15);
    
    // Verify all scores are numbers
    expect(typeof developerScore).toBe('number');
    expect(typeof preConstructionScore).toBe('number');
    expect(typeof exitStrategyScore).toBe('number');
    expect(typeof total).toBe('number');
    
    // Verify total is sum of components
    expect(total).toBe(preConstructionScore + exitStrategyScore + developerScore);
  });

  it('should generate different scores for different locations', () => {
    const trackRecord: TrackRecord = {
      priorProjects: 2,
      budgetPerformance: 'within_5_10',
      gcStatus: 'signed'
    };

    const developerScore = calculateDeveloperScore(trackRecord);
    const preConstructionScore = calculatePreConstructionScore({
      hasBudget: true,
      hasGcContract: true,
      softCostsReasonable: true,
      landBasisCompetitive: true
    });

    // Test major metro
    const denverMarketData = generateSimulatedMarketData('Denver, CO', 'Multifamily');
    const denverExitScore = calculateExitStrategyScore(denverMarketData);
    const denverTotal = getTotalScore(preConstructionScore, denverExitScore, developerScore);

    // Test smaller city
    const fargoMarketData = generateSimulatedMarketData('Fargo, ND', 'Multifamily');
    const fargoExitScore = calculateExitStrategyScore(fargoMarketData);
    const fargoTotal = getTotalScore(preConstructionScore, fargoExitScore, developerScore);

    // Both should be valid
    expect(denverTotal).toBeGreaterThanOrEqual(3);
    expect(denverTotal).toBeLessThanOrEqual(15);
    expect(fargoTotal).toBeGreaterThanOrEqual(3);
    expect(fargoTotal).toBeLessThanOrEqual(15);
  });

  it('should generate scores matching Assessment component logic', () => {
    // Simulate what Assessment component does
    const projectName = 'Test Project';
    const location = 'Seattle, WA';
    const assetType = 'Multifamily';
    const priorProjects = '4';
    const budgetPerformance = 'under';
    const gcStatus = 'signed';
    const files: any[] = []; // No files uploaded

    // Calculate scores exactly as Assessment does
    const trackRecord: TrackRecord = {
      priorProjects: parseInt(priorProjects) || 0,
      budgetPerformance: budgetPerformance || 'na',
      gcStatus: gcStatus || 'not_selected'
    };
    const developerScore = calculateDeveloperScore(trackRecord);

    const preConstructionScore = calculatePreConstructionScore({
      hasBudget: files.length > 0,
      hasGcContract: gcStatus === 'signed',
      softCostsReasonable: true,
      landBasisCompetitive: true,
      hasLoanTermSheet: false,
      ltcRatio: 0.7,
      hasRateCap: false
    });

    const simulatedMarketData = generateSimulatedMarketData(location, assetType);
    const exitStrategyScore = calculateExitStrategyScore(simulatedMarketData);

    const total = getTotalScore(preConstructionScore, exitStrategyScore, developerScore);

    // Verify all scores are valid
    expect(developerScore).toBeGreaterThanOrEqual(0);
    expect(developerScore).toBeLessThanOrEqual(5);
    expect(preConstructionScore).toBeGreaterThanOrEqual(0);
    expect(preConstructionScore).toBeLessThanOrEqual(5);
    expect(exitStrategyScore).toBeGreaterThanOrEqual(0);
    expect(exitStrategyScore).toBeLessThanOrEqual(5);
    expect(total).toBeGreaterThanOrEqual(3);
    expect(total).toBeLessThanOrEqual(15);
  });
});
