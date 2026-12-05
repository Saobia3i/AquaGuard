import { describe, expect, it } from 'vitest';
import {
  getAllowedNextStatuses,
  requiresNoteForStatus,
  validateStatusTransition,
} from './status';

describe('status transitions', () => {
  it('prevents citizens from changing status', () => {
    expect(getAllowedNextStatuses('submitted', 'citizen')).toEqual([]);
    const res = validateStatusTransition({
      from: 'submitted',
      to: 'under_review',
      role: 'citizen',
    });
    expect(res.valid).toBe(false);
  });

  it('follows the linear workflow and allows rejected/duplicate from non-final states', () => {
    expect(getAllowedNextStatuses('submitted', 'operator')).toEqual([
      'under_review',
      'rejected',
      'duplicate',
    ]);
    expect(getAllowedNextStatuses('in_progress', 'operator')).toEqual([
      'resolved',
      'rejected',
      'duplicate',
    ]);
    expect(getAllowedNextStatuses('resolved', 'admin')).toEqual([]);
  });

  it('requires a note for resolved, rejected, and duplicate', () => {
    expect(requiresNoteForStatus('resolved')).toBe(true);
    expect(requiresNoteForStatus('rejected')).toBe(true);
    expect(requiresNoteForStatus('duplicate')).toBe(true);
    expect(requiresNoteForStatus('verified')).toBe(false);

    const missingNote = validateStatusTransition({
      from: 'in_progress',
      to: 'resolved',
      role: 'operator',
      note: '  ',
    });
    expect(missingNote.valid).toBe(false);

    const withNote = validateStatusTransition({
      from: 'in_progress',
      to: 'resolved',
      role: 'operator',
      note: 'Cleared silt and plastic bags from culvert.',
    });
    expect(withNote.valid).toBe(true);
  });
});

