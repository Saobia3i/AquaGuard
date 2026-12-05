import type { Role, Status } from './types';

export const STATUS_ORDER: Status[] = [
  'submitted',
  'under_review',
  'verified',
  'assigned',
  'in_progress',
  'resolved',
];

export const TERMINAL_STATUSES: Status[] = ['resolved', 'rejected', 'duplicate'];

export const NOTE_REQUIRED_STATUSES: Status[] = ['resolved', 'rejected', 'duplicate'];

const FORWARD_TRANSITIONS: Record<Status, Status[]> = {
  submitted: ['under_review', 'rejected', 'duplicate'],
  under_review: ['verified', 'rejected', 'duplicate'],
  verified: ['assigned', 'rejected', 'duplicate'],
  assigned: ['in_progress', 'rejected', 'duplicate'],
  in_progress: ['resolved', 'rejected', 'duplicate'],
  resolved: [],
  rejected: [],
  duplicate: [],
};

export function getAllowedNextStatuses(current: Status, role: Role): Status[] {
  if (role === 'citizen') return [];
  return FORWARD_TRANSITIONS[current] ?? [];
}

export function requiresNoteForStatus(status: Status): boolean {
  return NOTE_REQUIRED_STATUSES.includes(status);
}

export interface TransitionValidation {
  valid: boolean;
  errorKey?: string;
}

export function validateStatusTransition(params: {
  from: Status;
  to: Status;
  role: Role;
  note?: string;
}): TransitionValidation {
  const { from, to, role, note } = params;

  if (role === 'citizen') {
    return { valid: false, errorKey: 'errors.roleNotAllowed' };
  }

  const allowed = getAllowedNextStatuses(from, role);
  if (!allowed.includes(to)) {
    return { valid: false, errorKey: 'errors.invalidStatusTransition' };
  }

  if (requiresNoteForStatus(to) && (!note || note.trim().length < 3)) {
    return { valid: false, errorKey: 'errors.noteRequired' };
  }

  return { valid: true };
}

