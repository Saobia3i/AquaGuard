import { describe, expect, it } from 'vitest';
import {
  calculatePriority,
  PRIORITY_BAND_CUTOFFS,
  PRIORITY_WEIGHTS,
  scoreToBand,
} from './priority';

describe('priority scoring', () => {
  it('maps scores to the exact band cutoffs', () => {
    expect(scoreToBand(0)).toBe('low');
    expect(scoreToBand(PRIORITY_BAND_CUTOFFS.lowMax)).toBe('low');
    expect(scoreToBand(PRIORITY_BAND_CUTOFFS.lowMax + 1)).toBe('medium');
    expect(scoreToBand(PRIORITY_BAND_CUTOFFS.mediumMax)).toBe('medium');
    expect(scoreToBand(PRIORITY_BAND_CUTOFFS.mediumMax + 1)).toBe('high');
    expect(scoreToBand(100)).toBe('high');
  });

  it('always returns all 5 explainable factors with matching max weights', () => {
    const result = calculatePriority({
      category: 'clogged_drain',
      description: 'Drain blocked near main road',
      hasPhoto: true,
      hasUsableLocation: true,
      locationAccuracyM: 12,
      nearbyReportCount: 1,
      exposureVerified: true,
      exposureLabel: 'School gate',
    });

    expect(result.factors).toHaveLength(5);
    const totalMax = result.factors.reduce((acc, f) => acc + f.max, 0);
    expect(totalMax).toBe(
      PRIORITY_WEIGHTS.severity +
        PRIORITY_WEIGHTS.recurrence +
        PRIORITY_WEIGHTS.exposure +
        PRIORITY_WEIGHTS.category +
        PRIORITY_WEIGHTS.evidence,
    );
    expect(totalMax).toBe(100);
    expect(result.score).toBe(
      result.factors.reduce((acc, f) => acc + f.points, 0),
    );
    expect(result.band).toBe('high');
  });

  it('awards 0 exposure points when exposure is not verified', () => {
    const unverified = calculatePriority({
      category: 'standing_water',
      description: 'Water near school',
      hasPhoto: true,
      hasUsableLocation: true,
      nearbyReportCount: 0,
      exposureVerified: false,
    });
    const exposureFactor = unverified.factors.find((f) => f.key === 'exposure');
    expect(exposureFactor?.points).toBe(0);
  });

  it('applies human override band while preserving underlying factor breakdown', () => {
    const overridden = calculatePriority(
      {
        category: 'other',
        description: 'Minor puddle',
        hasPhoto: false,
        hasUsableLocation: true,
        nearbyReportCount: 0,
      },
      {
        band: 'high',
        reason: 'Field team confirmed hospital ambulance route affected',
        byRole: 'operator',
        at: '2026-12-05T10:00:00.000Z',
      },
    );

    expect(overridden.band).toBe('high');
    expect(overridden.override?.reason).toContain('hospital');
    expect(overridden.score).toBeLessThanOrEqual(PRIORITY_BAND_CUTOFFS.lowMax);
  });
});

