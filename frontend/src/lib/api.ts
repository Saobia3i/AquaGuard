import type {
  CreateReportPayload,
  IssueCategory,
  OverridePriorityPayload,
  Report,
  StatusEvent,
  UpdateStatusPayload,
} from './types';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message ?? `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  listReports(): Promise<Report[]> {
    return requestJson<Report[]>('/api/reports');
  },

  getReport(id: string): Promise<Report> {
    return requestJson<Report>(`/api/reports/${encodeURIComponent(id)}`);
  },

  getReportEvents(id: string): Promise<StatusEvent[]> {
    return requestJson<StatusEvent[]>(`/api/reports/${encodeURIComponent(id)}/events`);
  },

  createReport(payload: CreateReportPayload): Promise<Report> {
    return requestJson<Report>('/api/reports', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateStatus(id: string, payload: UpdateStatusPayload): Promise<Report> {
    return requestJson<Report>(`/api/reports/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  updateCategory(id: string, finalCategory: IssueCategory): Promise<Report> {
    return requestJson<Report>(`/api/reports/${encodeURIComponent(id)}/category`, {
      method: 'PATCH',
      body: JSON.stringify({ finalCategory }),
    });
  },

  overridePriority(id: string, payload: OverridePriorityPayload): Promise<Report> {
    return requestJson<Report>(`/api/reports/${encodeURIComponent(id)}/priority`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  resetDemo(): Promise<Report[]> {
    return requestJson<Report[]>('/api/demo/reset', { method: 'POST' });
  },
};

