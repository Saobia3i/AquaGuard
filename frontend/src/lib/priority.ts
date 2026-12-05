import type {
  IssueCategory,
  PriorityBand,
  PriorityFactor,
  PriorityOverride,
  PriorityResult,
} from './types';

export const PRIORITY_WEIGHTS = {
  severity: 30,
  recurrence: 20,
  exposure: 20,
  category: 15,
  evidence: 15,
} as const;

export const PRIORITY_BAND_CUTOFFS = {
  lowMax: 34,
  mediumMax: 64,
} as const;

export interface PriorityInput {
  category: IssueCategory;
  description: string;
  hasPhoto: boolean;
  hasUsableLocation: boolean;
  locationAccuracyM?: number;
  nearbyReportCount: number;
  exposureVerified?: boolean;
  exposureLabel?: string;
}

export function scoreToBand(score: number): PriorityBand {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  if (clamped <= PRIORITY_BAND_CUTOFFS.lowMax) return 'low';
  if (clamped <= PRIORITY_BAND_CUTOFFS.mediumMax) return 'medium';
  return 'high';
}

function computeSeverityFactor(input: PriorityInput): PriorityFactor {
  const max = PRIORITY_WEIGHTS.severity;
  const text = input.description.toLowerCase();

  const severeKeywords = [
    'knee',
    'road',
    'blocked',
    'overflow',
    'school',
    'hospital',
    'main road',
    'হাঁটু',
    'রাস্তা',
    'তলিয়ে',
    'বন্ধ',
    'উপচে',
    'স্কুল',
    'হাসপাতাল',
  ];

  const matched = severeKeywords.some((kw) => text.includes(kw));

  let points = 10;
  let reason = 'Baseline reported drainage issue';

  if (input.category === 'clear') {
    points = 0;
    reason = 'No visible blockage reported';
  } else if (input.category === 'standing_water' && matched) {
    points = 28;
    reason = 'Standing water affecting road or key access route';
  } else if (input.category === 'standing_water') {
    points = 22;
    reason = 'Standing water accumulation reported';
  } else if (input.category === 'clogged_drain' && matched) {
    points = 24;
    reason = 'Clogged drain impacting road or access route';
  } else if (input.category === 'clogged_drain') {
    points = 18;
    reason = 'Drain obstruction reported';
  } else if (input.category === 'waste_near_drain') {
    points = matched ? 18 : 13;
    reason = matched
      ? 'Waste buildup near drain on busy route'
      : 'Waste accumulation near drain inlet';
  }

  return { key: 'severity', points, max, reason };
}

function computeRecurrenceFactor(nearbyReportCount: number): PriorityFactor {
  const max = PRIORITY_WEIGHTS.recurrence;
  if (nearbyReportCount <= 0) {
    return {
      key: 'recurrence',
      points: 0,
      max,
      reason: 'No other recent reports within 75 m',
    };
  }
  if (nearbyReportCount === 1) {
    return {
      key: 'recurrence',
      points: 10,
      max,
      reason: '1 other report nearby in the last 72 h',
    };
  }
  const points = Math.min(max, 12 + (nearbyReportCount - 1) * 4);
  return {
    key: 'recurrence',
    points,
    max,
    reason: `${nearbyReportCount} related reports nearby in the last 72 h`,
  };
}

function computeExposureFactor(
  exposureVerified?: boolean,
  exposureLabel?: string,
): PriorityFactor {
  const max = PRIORITY_WEIGHTS.exposure;
  // Business rule: Exposure points only count if the exposure data is marked verified.
  if (!exposureVerified) {
    return {
      key: 'exposure',
      points: 0,
      max,
      reason: 'Nearby critical access not yet verified',
    };
  }
  return {
    key: 'exposure',
    points: max,
    max,
    reason: exposureLabel
      ? `Verified proximity to ${exposureLabel}`
      : 'Verified proximity to school, hospital, or main road',
  };
}

function computeCategoryFactor(category: IssueCategory): PriorityFactor {
  const max = PRIORITY_WEIGHTS.category;
  const map: Record<IssueCategory, { points: number; reason: string }> = {
    standing_water: { points: 14, reason: 'Standing water category' },
    clogged_drain: { points: 13, reason: 'Confirmed drain obstruction category' },
    waste_near_drain: { points: 10, reason: 'Waste near drain category' },
    other: { points: 7, reason: 'Other drainage-related issue' },
    clear: { points: 0, reason: 'No visible drainage issue' },
  };
  const entry = map[category];
  return { key: 'category', points: entry.points, max, reason: entry.reason };
}

function computeEvidenceFactor(
  hasPhoto: boolean,
  hasUsableLocation: boolean,
  locationAccuracyM?: number,
): PriorityFactor {
  const max = PRIORITY_WEIGHTS.evidence;
  // Evidence quality raises confidence, not physical severity.
  let points = 0;
  const parts: string[] = [];

  if (hasPhoto) {
    points += 8;
    parts.push('photo attached');
  }
  if (hasUsableLocation) {
    const highAccuracy = locationAccuracyM === undefined || locationAccuracyM <= 50;
    points += highAccuracy ? 7 : 4;
    parts.push(highAccuracy ? 'clear pin location' : 'approximate location');
  }

  return {
    key: 'evidence',
    points: Math.min(max, points),
    max,
    reason: parts.length > 0 ? `Evidence: ${parts.join(', ')}` : 'Limited evidence attached',
  };
}

/**
 * Pure, explainable priority score calculation (0-100).
 * Always returns all 5 factors and their reasons.
 */
export function calculatePriority(
  input: PriorityInput,
  override?: PriorityOverride,
): PriorityResult {
  const factors: PriorityFactor[] = [
    computeSeverityFactor(input),
    computeRecurrenceFactor(input.nearbyReportCount),
    computeExposureFactor(input.exposureVerified, input.exposureLabel),
    computeCategoryFactor(input.category),
    computeEvidenceFactor(
      input.hasPhoto,
      input.hasUsableLocation,
      input.locationAccuracyM,
    ),
  ];

  const total = factors.reduce((sum, f) => sum + f.points, 0);
  const score = Math.max(0, Math.min(100, total));
  const band = override ? override.band : scoreToBand(score);

  return {
    score,
    band,
    factors,
    ...(override ? { override } : {}),
  };
}

