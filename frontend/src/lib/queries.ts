import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import type {
  CreateReportPayload,
  IssueCategory,
  OverridePriorityPayload,
  UpdateStatusPayload,
} from './types';

export const queryKeys = {
  reports: ['reports'] as const,
  report: (id: string) => ['reports', id] as const,
  events: (id: string) => ['reports', id, 'events'] as const,
};

export function useReportsQuery() {
  return useQuery({
    queryKey: queryKeys.reports,
    queryFn: () => api.listReports(),
  });
}

export function useReportQuery(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.report(id ?? ''),
    queryFn: () => api.getReport(id!),
    enabled: Boolean(id),
  });
}

export function useReportEventsQuery(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.events(id ?? ''),
    queryFn: () => api.getReportEvents(id!),
    enabled: Boolean(id),
  });
}

export function useCreateReportMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateReportPayload) => api.createReport(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.reports });
    },
  });
}

export function useUpdateStatusMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateStatusPayload) => api.updateStatus(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.reports });
      void qc.invalidateQueries({ queryKey: queryKeys.report(id) });
      void qc.invalidateQueries({ queryKey: queryKeys.events(id) });
    },
  });
}

export function useUpdateCategoryMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (finalCategory: IssueCategory) => api.updateCategory(id, finalCategory),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.reports });
      void qc.invalidateQueries({ queryKey: queryKeys.report(id) });
    },
  });
}

export function useOverridePriorityMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: OverridePriorityPayload) => api.overridePriority(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.reports });
      void qc.invalidateQueries({ queryKey: queryKeys.report(id) });
      void qc.invalidateQueries({ queryKey: queryKeys.events(id) });
    },
  });
}

export function useResetDemoMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.resetDemo(),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.reports });
    },
  });
}

