import { haversineDistanceM } from './geo';
import type { DuplicateCandidate, IssueCategory, Report } from './types';

export const DUPLICATE_RADIUS_M = 75;
export const DUPLICATE_WINDOW_HOURS = 72;

const RELATED_CATEGORIES: Record<IssueCategory, IssueCategory[]> = {
  clogged_drain: ['clogged_drain', 'standing_water', 'waste_near_drain'],
  standing_water: ['standing_water', 'clogged_drain'],
  waste_near_drain: ['waste_near_drain', 'clogged_drain'],
  other: ['other'],
  clear: ['clear'],
};

export function areCategoriesRelated(a: IssueCategory, b: IssueCategory): boolean {
  return RELATED_CATEGORIES[a]?.includes(b) ?? a === b;
}

/**
 * Finds candidate duplicate reports within DUPLICATE_RADIUS_M and DUPLICATE_WINDOW_HOURS
 * with matching or related categories. Pure function for shared frontend/backend spec.
 */
export function findDuplicateCandidates(
  target: Pick<Report, 'id' | 'createdAt' | 'location' | 'finalCategory'>,
  existingReports: Report[],
  options?: { radiusM?: number; windowHours?: number },
): DuplicateCandidate[] {
  const radiusM = options?.radiusM ?? DUPLICATE_RADIUS_M;
  const windowHours = options?.windowHours ?? DUPLICATE_WINDOW_HOURS;
  const targetTime = new Date(target.createdAt).getTime();

  const candidates: DuplicateCandidate[] = [];

  for (const other of existingReports) {
    if (other.id === target.id) continue;
    if (other.status === 'rejected' || other.status === 'duplicate') continue;

    const otherTime = new Date(other.createdAt).getTime();
    const hoursApart = Math.round((Math.abs(targetTime - otherTime) / 3_600_000) * 10) / 10;
    if (hoursApart > windowHours) continue;

    const distanceM = haversineDistanceM(target.location, other.location);
    if (distanceM > radiusM) continue;

    if (!areCategoriesRelated(target.finalCategory, other.finalCategory)) continue;

    const categoryNote =
      target.finalCategory === other.finalCategory
        ? 'same category'
        : 'related drainage category';

    candidates.push({
      reportId: other.id,
      distanceM,
      hoursApart,
      reason: `${distanceM} m away, ${hoursApart} h apart (${categoryNote})`,
    });
  }

  return candidates.sort((a, b) => a.distanceM - b.distanceM);
}

