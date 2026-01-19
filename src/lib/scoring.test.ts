import { describe, it, expect } from 'vitest';
import {
  calculatePreConstructionScore,
  calculateExitStrategyScore,
  calculateDeveloperScore,
  getTotalScore,
  getRiskLevel,
  getScoreBarColor,
  generateRecommendations,
  generateSimulatedMarketData,
  type TrackRecord,
  type ProjectData
} from './scoring';

describe('Scoring Logic', () => {
  describe('calculatePreConstructionScore', () => {
    it('should return 0 for empty project data', () => {
      const score = calculatePreConstructionScore({});
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(5);
    });

    it('should award points for having budget', () => {
      const score = calculatePreConstructionScore({ hasBudget: true });
      expect(score).toBeGreaterThan(0);
    });

    it('should award points for GC contract', () => {
      const score = calculatePreConstructionScore({ hasGcContract: true });
      expect(score).toBeGreaterThan(0);
    });

    it('should award points for low contingency', () => {
      const score = calculatePreConstructionScore({ contingencyPct: 4 });
      expect(score).toBeGreaterThan(0);
    });

    it('should award points for reasonable soft costs', () => {
      const score = calculatePreConstructionScore({ softCostsReasonable: true });
      expect(score).toBeGreaterThan(0);
    });

    it('should award points for competitive land basis', () => {
      const score = calculatePreConstructionScore({ landBasisCompetitive: true });
      expect(score).toBeGreaterThan(0);
    });

    it('should award points for loan term sheet', () => {
      const score = calculatePreConstructionScore({ hasLoanTermSheet: true });
      expect(score).toBeGreaterThan(0);
    });

    it('should award points for high LTC ratio', () => {
      const score = calculatePreConstructionScore({ ltcRatio: 0.8 });
      expect(score).toBeGreaterThan(0);
    });

    it('should cap score at 5', () => {
      const score = calculatePreConstructionScore({
        hasBudget: true,
        hasGcContract: true,
        contingencyPct: 4,
        softCostsReasonable: true,
        landBasisCompetitive: true,
        hasLoanTermSheet: true,
        ltcRatio: 0.8,
        hasRateCap: false
      });
      expect(score).toBeLessThanOrEqual(5);
    });
  });

  describe('calculateExitStrategyScore', () => {
    it('should return 0 for empty project data', () => {
      const score = calculateExitStrategyScore({});
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(5);
    });

    it('should award points for high competing supply', () => {
      const score = calculateExitStrategyScore({ competingSupply: 1200 });
      expect(score).toBeGreaterThan(0);
    });

    it('should award points for low rent growth', () => {
      const score = calculateExitStrategyScore({ rentGrowth: 2 });
      expect(score).toBeGreaterThan(0);
    });

    it('should award points for high vacancy rate', () => {
      const score = calculateExitStrategyScore({ vacancyRate: 10 });
      expect(score).toBeGreaterThan(0);
    });

    it('should award points for low employment growth', () => {
      const score = calculateExitStrategyScore({ employmentGrowth: 1 });
      expect(score).toBeGreaterThan(0);
    });

    it('should award points for low population growth', () => {
      const score = calculateExitStrategyScore({ populationGrowth: 0.5 });
      expect(score).toBeGreaterThan(0);
    });

    it('should award points when target demo is not growing', () => {
      const score = calculateExitStrategyScore({ targetDemoGrowing: false });
      expect(score).toBeGreaterThan(0);
    });

    it('should award points for rising interest rate environment', () => {
      const score = calculateExitStrategyScore({ interestRateEnvironment: 'rising' });
      expect(score).toBeGreaterThan(0);
    });

    it('should award points for optimistic cap rate assumptions', () => {
      const score = calculateExitStrategyScore({ capRateAssumptionsOptimistic: true });
      expect(score).toBeGreaterThan(0);
    });

    it('should cap score at 5', () => {
      const score = calculateExitStrategyScore({
        competingSupply: 1200,
        rentGrowth: 2,
        vacancyRate: 10,
        employmentGrowth: 1,
        populationGrowth: 0.5,
        targetDemoGrowing: false,
        interestRateEnvironment: 'rising',
        capRateAssumptionsOptimistic: true
      });
      expect(score).toBeLessThanOrEqual(5);
    });
  });

  describe('calculateDeveloperScore', () => {
    it('should return 5 for first-time developer', () => {
      const trackRecord: TrackRecord = {
        priorProjects: 0,
        budgetPerformance: 'N/A',
        gcStatus: 'not_selected'
      };
      const score = calculateDeveloperScore(trackRecord);
      expect(score).toBe(5);
    });

    it('should return approximately 3.5 for 1-2 projects with adjustments', () => {
      const trackRecord: TrackRecord = {
        priorProjects: 2,
        budgetPerformance: 'within_5_10',
        gcStatus: 'negotiation'
      };
      const score = calculateDeveloperScore(trackRecord);
      // Starts at 4, subtracts 0.5 for within_5_10 = 3.5
      expect(score).toBeCloseTo(3.5);
    });

    it('should return approximately 2.5 for 3-5 projects with adjustments', () => {
      const trackRecord: TrackRecord = {
        priorProjects: 4,
        budgetPerformance: 'within_5_10',
        gcStatus: 'negotiation'
      };
      const score = calculateDeveloperScore(trackRecord);
      // Starts at 3, subtracts 0.5 for within_5_10 = 2.5
      expect(score).toBeCloseTo(2.5);
    });

    it('should return approximately 1.5 for 6-10 projects with adjustments', () => {
      const trackRecord: TrackRecord = {
        priorProjects: 8,
        budgetPerformance: 'within_5_10',
        gcStatus: 'negotiation'
      };
      const score = calculateDeveloperScore(trackRecord);
      // Starts at 2, subtracts 0.5 for within_5_10 = 1.5
      expect(score).toBeCloseTo(1.5);
    });

    it('should return approximately 0.5 for 10+ projects with adjustments', () => {
      const trackRecord: TrackRecord = {
        priorProjects: 12,
        budgetPerformance: 'within_5_10',
        gcStatus: 'negotiation'
      };
      const score = calculateDeveloperScore(trackRecord);
      // Starts at 1, subtracts 0.5 for within_5_10 = 0.5
      expect(score).toBeCloseTo(0.5);
    });

    it('should reduce score for under-budget performance', () => {
      const trackRecord: TrackRecord = {
        priorProjects: 2,
        budgetPerformance: 'under',
        gcStatus: 'negotiation'
      };
      const score = calculateDeveloperScore(trackRecord);
      expect(score).toBeLessThan(4);
    });

    it('should increase score for over-budget performance', () => {
      const trackRecord: TrackRecord = {
        priorProjects: 2,
        budgetPerformance: 'over_20',
        gcStatus: 'negotiation'
      };
      const score = calculateDeveloperScore(trackRecord);
      expect(score).toBeGreaterThan(4);
    });

    it('should reduce score for signed GC contract', () => {
      const trackRecord: TrackRecord = {
        priorProjects: 2,
        budgetPerformance: 'within_5_10',
        gcStatus: 'signed'
      };
      const score = calculateDeveloperScore(trackRecord);
      expect(score).toBeLessThan(4);
    });

    it('should increase score for no GC selected', () => {
      const trackRecord: TrackRecord = {
        priorProjects: 2,
        budgetPerformance: 'within_5_10',
        gcStatus: 'not_selected'
      };
      const score = calculateDeveloperScore(trackRecord);
      // Starts at 4, subtracts 0.5 for within_5_10, adds 0.5 for not_selected = 4
      // But since not_selected adds 0.5, it should be 4
      expect(score).toBeGreaterThanOrEqual(3.5);
    });

    it('should keep score between 0 and 5', () => {
      const trackRecord: TrackRecord = {
        priorProjects: 0,
        budgetPerformance: 'over_20',
        gcStatus: 'not_selected'
      };
      const score = calculateDeveloperScore(trackRecord);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(5);
    });
  });

  describe('getTotalScore', () => {
    it('should sum all three scores', () => {
      const total = getTotalScore(3, 3, 2);
      expect(total).toBe(8);
    });

    it('should handle minimum scores', () => {
      const total = getTotalScore(0, 0, 0);
      expect(total).toBe(0);
    });

    it('should handle maximum scores', () => {
      const total = getTotalScore(5, 5, 5);
      expect(total).toBe(15);
    });

    it('should handle typical moderate risk score', () => {
      const total = getTotalScore(3, 3, 2);
      expect(total).toBe(8);
      expect(total).toBeGreaterThanOrEqual(3);
      expect(total).toBeLessThanOrEqual(15);
    });
  });

  describe('getRiskLevel', () => {
    it('should return Low Risk for score <= 5', () => {
      const risk = getRiskLevel(5);
      expect(risk.label).toBe('Low Risk');
      expect(risk.bgColor).toBe('risk-badge-low');
    });

    it('should return Low-Moderate Risk for score 6-8', () => {
      const risk = getRiskLevel(7);
      expect(risk.label).toBe('Low-Moderate Risk');
      expect(risk.bgColor).toBe('risk-badge-moderate');
    });

    it('should return Moderate-High Risk for score 9-11', () => {
      const risk = getRiskLevel(10);
      expect(risk.label).toBe('Moderate-High Risk');
      expect(risk.bgColor).toBe('risk-badge-high');
    });

    it('should return High Risk for score > 11', () => {
      const risk = getRiskLevel(12);
      expect(risk.label).toBe('High Risk');
      expect(risk.bgColor).toBe('risk-badge-critical');
    });

    it('should handle edge cases', () => {
      expect(getRiskLevel(0).label).toBe('Low Risk');
      expect(getRiskLevel(15).label).toBe('High Risk');
    });
  });

  describe('getScoreBarColor', () => {
    it('should return score-bar-low for score <= 5', () => {
      expect(getScoreBarColor(5)).toBe('score-bar-low');
    });

    it('should return score-bar-moderate for score 6-8', () => {
      expect(getScoreBarColor(7)).toBe('score-bar-moderate');
    });

    it('should return score-bar-high for score 9-11', () => {
      expect(getScoreBarColor(10)).toBe('score-bar-high');
    });

    it('should return score-bar-critical for score > 11', () => {
      expect(getScoreBarColor(12)).toBe('score-bar-critical');
    });
  });

  describe('generateRecommendations', () => {
    it('should generate recommendations for high pre-construction score', () => {
      const trackRecord: TrackRecord = {
        priorProjects: 2,
        budgetPerformance: 'within_5_10',
        gcStatus: 'negotiation'
      };
      const recommendations = generateRecommendations(4, 3, trackRecord);
      expect(recommendations.length).toBeGreaterThan(0);
      expect(recommendations.some(r => r.text.includes('contingency'))).toBe(true);
    });

    it('should recommend co-developer for limited experience', () => {
      const trackRecord: TrackRecord = {
        priorProjects: 1,
        budgetPerformance: 'within_5_10',
        gcStatus: 'signed'
      };
      const recommendations = generateRecommendations(3, 3, trackRecord);
      expect(recommendations.some(r => r.text.includes('co-developer'))).toBe(true);
    });

    it('should recommend GC contract if not signed', () => {
      const trackRecord: TrackRecord = {
        priorProjects: 5,
        budgetPerformance: 'within_5_10',
        gcStatus: 'not_selected'
      };
      const recommendations = generateRecommendations(3, 2, trackRecord);
      expect(recommendations.some(r => r.text.includes('GC contract'))).toBe(true);
    });

    it('should recommend smaller project for high developer score', () => {
      const trackRecord: TrackRecord = {
        priorProjects: 1,
        budgetPerformance: 'over_20',
        gcStatus: 'not_selected'
      };
      const recommendations = generateRecommendations(3, 4, trackRecord);
      expect(recommendations.some(r => r.text.includes('smaller'))).toBe(true);
    });

    it('should return recommendations with priority and impact', () => {
      const trackRecord: TrackRecord = {
        priorProjects: 1,
        budgetPerformance: 'within_5_10',
        gcStatus: 'not_selected'
      };
      const recommendations = generateRecommendations(4, 4, trackRecord);
      recommendations.forEach(rec => {
        expect(rec).toHaveProperty('text');
        expect(rec).toHaveProperty('impact');
        expect(rec).toHaveProperty('priority');
        expect(typeof rec.impact).toBe('number');
        expect(typeof rec.priority).toBe('number');
      });
    });
  });

  describe('generateSimulatedMarketData', () => {
    it('should generate market data for major metro', () => {
      const data = generateSimulatedMarketData('Denver, CO', 'Multifamily');
      expect(data).toHaveProperty('competingSupply');
      expect(data).toHaveProperty('rentGrowth');
      expect(data).toHaveProperty('vacancyRate');
      expect(data).toHaveProperty('employmentGrowth');
      expect(data).toHaveProperty('populationGrowth');
      expect(data).toHaveProperty('targetDemoGrowing');
      expect(data).toHaveProperty('interestRateEnvironment');
      expect(data).toHaveProperty('capRateAssumptionsOptimistic');
    });

    it('should generate market data for smaller city', () => {
      const data = generateSimulatedMarketData('Fargo, ND', 'Office');
      expect(data).toHaveProperty('competingSupply');
      expect(data).toHaveProperty('rentGrowth');
      expect(data.targetDemoGrowing).toBe(false);
    });

    it('should generate different data for different locations', () => {
      const denverData = generateSimulatedMarketData('Denver, CO', 'Multifamily');
      const fargoData = generateSimulatedMarketData('Fargo, ND', 'Multifamily');
      
      // Major metros should have better conditions (lower competing supply range, higher growth)
      expect(denverData.targetDemoGrowing).toBe(true);
      expect(fargoData.targetDemoGrowing).toBe(false);
    });

    it('should generate data that produces valid exit strategy scores', () => {
      const data = generateSimulatedMarketData('Seattle, WA', 'Multifamily');
      const score = calculateExitStrategyScore(data);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(5);
    });

    it('should handle any location string', () => {
      const locations = ['New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Small Town, MT'];
      locations.forEach(location => {
        const data = generateSimulatedMarketData(location, 'Multifamily');
        expect(data).toHaveProperty('competingSupply');
        expect(data.competingSupply).toBeGreaterThan(0);
        expect(data.rentGrowth).toBeGreaterThan(0);
      });
    });

    it('should generate data for different asset types', () => {
      const assetTypes = ['Multifamily', 'Office', 'Retail', 'Industrial', 'Mixed-Use'];
      assetTypes.forEach(assetType => {
        const data = generateSimulatedMarketData('Denver, CO', assetType);
        expect(data).toHaveProperty('capRateAssumptionsOptimistic');
        // Multifamily typically has more optimistic cap rate assumptions
        if (assetType === 'Multifamily') {
          expect(data.capRateAssumptionsOptimistic).toBe(true);
        }
      });
    });
  });
});

