import { describe, expect, it } from 'vitest';
import {
  DUPLICATE_RADIUS_M,
  DUPLICATE_WINDOW_HOURS,
  findDuplicateCandidates,
} from './duplicates';
import { calculatePriority } from './priority';
import type { Report } from './types';

function makeReport(overrides: Partial<Report>): Report {
  return {
    id: 'rep-1',
    createdAt: '2026-12-05T08:00:00.000Z',
    citizenId: 'cit-1',
    photoUrl: 'data:image/jpeg;base64,abc',
    description: 'Clogged drain',
    language: 'en',
    location: { lat: 23.7461, lng: 90.3742, source: 'manual' },
    citizenCategory: 'clogged_drain',
    finalCategory: 'clogged_drain',
    status: 'submitted',
    priority: calculatePriority({
      category: 'clogged_drain',
      description: 'Clogged drain',
      hasPhoto: true,
      hasUsableLocation: true,
      nearbyReportCount: 0,
    }),
    duplicateCandidates: [],
    isSample: true,
    ...overrides,
  };
}

describe('duplicate candidate matching', () => {
  it('flags reports within 75 m and 72 h with related categories', () => {
    const base = makeReport({ id: 'rep-base' });
    // ~33 m north
    const nearby = makeReport({
      id: 'rep-near',
      createdAt: '2026-12-05T10:00:00.000Z',
      location: { lat: 23.7464, lng: 90.3742, source: 'gps' },
      finalCategory: 'standing_water',
    });

    const matches = findDuplicateCandidates(base, [base, nearby]);
    expect(matches).toHaveLength(1);
    expect(matches[0]?.reportId).toBe('rep-near');
    expect(matches[0]?.distanceM).toBeLessThanOrEqual(DUPLICATE_RADIUS_M);
    expect(matches[0]?.hoursApart).toBeLessThanOrEqual(DUPLICATE_WINDOW_HOURS);
  });

  it('ignores reports outside the 75 m radius or 72 h window', () => {
    const base = makeReport({ id: 'rep-base' });
    const far = makeReport({
      id: 'rep-far',
      location: { lat: 23.7480, lng: 90.3742, source: 'manual' }, // ~211 m
    });
    const old = makeReport({
      id: 'rep-old',
      createdAt: '2026-12-01T00:00:00.000Z', // > 72 h
    });

    expect(findDuplicateCandidates(base, [base, far, old])).toHaveLength(0);
  });

  it('ignores already rejected or duplicate reports', () => {
    const base = makeReport({ id: 'rep-base' });
    const closedDup = makeReport({
      id: 'rep-dup',
      status: 'duplicate',
    });
    const rejected = makeReport({
      id: 'rep-rej',
      status: 'rejected',
    });

    expect(findDuplicateCandidates(base, [base, closedDup, rejected])).toHaveLength(0);
  });
});

