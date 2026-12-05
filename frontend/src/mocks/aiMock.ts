import type { AiSuggestion, IssueCategory } from '../lib/types';

/**
 * Deterministic mocked AI category suggestion for Phase 1.
 * Always returns mocked: true. Never pretends to be real inference.
 */
export function mockAiSuggestion(
  citizenCategory: IssueCategory,
  description: string,
): AiSuggestion {
  const text = description.toLowerCase();

  // Low-confidence edge case when description is vague or "other"
  if (citizenCategory === 'other' || text.length < 18) {
    return {
      category: 'clogged_drain',
      confidence: 0.52,
      modelVersion: 'mock-v0.1',
      mocked: true,
    };
  }

  if (text.includes('school') || text.includes('knee') || text.includes('হাঁটু')) {
    return {
      category: 'standing_water',
      confidence: 0.89,
      modelVersion: 'mock-v0.1',
      mocked: true,
    };
  }

  if (text.includes('plastic') || text.includes('waste') || text.includes('আবর্জনা')) {
    return {
      category: 'waste_near_drain',
      confidence: 0.84,
      modelVersion: 'mock-v0.1',
      mocked: true,
    };
  }

  const confidenceByCat: Record<IssueCategory, number> = {
    clogged_drain: 0.86,
    standing_water: 0.83,
    waste_near_drain: 0.79,
    other: 0.54,
    clear: 0.91,
  };

  return {
    category: citizenCategory,
    confidence: confidenceByCat[citizenCategory],
    modelVersion: 'mock-v0.1',
    mocked: true,
  };
}

