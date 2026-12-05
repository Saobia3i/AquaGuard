export type Role = 'citizen' | 'operator' | 'admin';

export type IssueCategory =
  | 'clear'
  | 'clogged_drain'
  | 'standing_water'
  | 'waste_near_drain'
  | 'other';

export type Status =
  | 'submitted'
  | 'under_review'
  | 'verified'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'rejected'
  | 'duplicate';

export type PriorityBand = 'low' | 'medium' | 'high';

export type PriorityFactorKey =
  | 'severity'
  | 'recurrence'
  | 'exposure'
  | 'category'
  | 'evidence';

export interface PriorityFactor {
  key: PriorityFactorKey;
  points: number;
  max: number;
  reason: string;
}

export interface PriorityOverride {
  band: PriorityBand;
  reason: string;
  byRole: Role;
  at: string;
}

export interface PriorityResult {
  score: number; // 0-100
  band: PriorityBand; // 0-34, 35-64, 65-100
  factors: PriorityFactor[];
  override?: PriorityOverride;
}

export interface ReportLocation {
  lat: number;
  lng: number;
  source: 'gps' | 'manual';
  accuracyM?: number;
}

export interface AiSuggestion {
  category: IssueCategory;
  confidence: number; // 0..1
  modelVersion: string;
  mocked: boolean;
}

export interface DuplicateCandidate {
  reportId: string;
  distanceM: number;
  hoursApart: number;
  reason: string;
}

export interface Report {
  id: string;
  createdAt: string; // ISO
  citizenId: string; // never exposed on public views
  photoUrl: string;
  description: string;
  language: 'en' | 'bn';
  location: ReportLocation;
  citizenCategory: IssueCategory;
  aiSuggestion?: AiSuggestion;
  finalCategory: IssueCategory;
  status: Status;
  priority: PriorityResult;
  duplicateOf?: string;
  duplicateCandidates: DuplicateCandidate[];
  isSample: boolean;
  areaName?: string;
}

export interface StatusEvent {
  reportId: string;
  from: Status | null;
  to: Status;
  byRole: Role;
  note?: string; // required for resolved, rejected, duplicate
  afterPhotoUrl?: string;
  at: string;
}

export interface CreateReportPayload {
  citizenId: string;
  photoUrl: string;
  description: string;
  language: 'en' | 'bn';
  location: ReportLocation;
  citizenCategory: IssueCategory;
  areaName?: string;
}

export interface UpdateStatusPayload {
  to: Status;
  byRole: Role;
  note?: string;
  afterPhotoUrl?: string;
  duplicateOf?: string;
  finalCategory?: IssueCategory;
}

export interface OverridePriorityPayload {
  band: PriorityBand;
  reason: string;
  byRole: Role;
}

