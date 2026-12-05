import { http, HttpResponse, delay } from 'msw';
import { findDuplicateCandidates } from '../lib/duplicates';
import { calculatePriority } from '../lib/priority';
import { validateStatusTransition } from '../lib/status';
import type {
  CreateReportPayload,
  OverridePriorityPayload,
  Report,
  StatusEvent,
  UpdateStatusPayload,
} from '../lib/types';
import { mockAiSuggestion } from './aiMock';
import { buildSeedData } from './seed';

const REPORTS_KEY = 'aquaguard_reports_v1';
const EVENTS_KEY = 'aquaguard_events_v1';

interface StoreState {
  reports: Report[];
  events: StatusEvent[];
}

function loadStore(): StoreState {
  if (typeof window === 'undefined') {
    return buildSeedData();
  }
  const rawReports = window.localStorage.getItem(REPORTS_KEY);
  const rawEvents = window.localStorage.getItem(EVENTS_KEY);
  if (rawReports && rawEvents) {
    try {
      return {
        reports: JSON.parse(rawReports) as Report[],
        events: JSON.parse(rawEvents) as StatusEvent[],
      };
    } catch {
      // Fall back to fresh seed if corrupted
    }
  }
  const seeded = buildSeedData();
  saveStore(seeded);
  return seeded;
}

function saveStore(state: StoreState): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(REPORTS_KEY, JSON.stringify(state.reports));
  window.localStorage.setItem(EVENTS_KEY, JSON.stringify(state.events));
}

export function resetMockStore(): StoreState {
  const seeded = buildSeedData();
  saveStore(seeded);
  return seeded;
}

export const handlers = [
  http.get('/api/reports', async () => {
    await delay(180);
    const { reports } = loadStore();
    return HttpResponse.json(reports);
  }),

  http.get('/api/reports/:id', async ({ params }) => {
    await delay(120);
    const { reports } = loadStore();
    const report = reports.find((r) => r.id === params.id);
    if (!report) {
      return HttpResponse.json({ message: 'Report not found' }, { status: 404 });
    }
    return HttpResponse.json(report);
  }),

  http.get('/api/reports/:id/events', async ({ params }) => {
    await delay(100);
    const { events } = loadStore();
    const list = events
      .filter((e) => e.reportId === params.id)
      .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
    return HttpResponse.json(list);
  }),

  http.post('/api/reports', async ({ request }) => {
    await delay(250);
    const payload = (await request.json()) as CreateReportPayload;
    const store = loadStore();
    const now = new Date().toISOString();
    const id = `ag-${Math.floor(1030 + Math.random() * 8900)}`;

    const aiSuggestion = mockAiSuggestion(payload.citizenCategory, payload.description);
    const draftReport: Report = {
      id,
      createdAt: now,
      citizenId: payload.citizenId,
      photoUrl: payload.photoUrl,
      description: payload.description,
      language: payload.language,
      location: payload.location,
      citizenCategory: payload.citizenCategory,
      aiSuggestion,
      finalCategory: payload.citizenCategory,
      status: 'submitted',
      priority: calculatePriority({
        category: payload.citizenCategory,
        description: payload.description,
        hasPhoto: Boolean(payload.photoUrl),
        hasUsableLocation: true,
        locationAccuracyM: payload.location.accuracyM,
        nearbyReportCount: 0,
      }),
      duplicateCandidates: [],
      isSample: false,
      areaName: payload.areaName,
    };

    const candidates = findDuplicateCandidates(draftReport, store.reports);
    draftReport.duplicateCandidates = candidates;
    draftReport.priority = calculatePriority({
      category: draftReport.finalCategory,
      description: draftReport.description,
      hasPhoto: Boolean(draftReport.photoUrl),
      hasUsableLocation: true,
      locationAccuracyM: draftReport.location.accuracyM,
      nearbyReportCount: candidates.length,
    });

    const event: StatusEvent = {
      reportId: id,
      from: null,
      to: 'submitted',
      byRole: 'citizen',
      at: now,
    };

    store.reports = [draftReport, ...store.reports];
    store.events = [...store.events, event];
    saveStore(store);

    return HttpResponse.json(draftReport, { status: 201 });
  }),

  http.patch('/api/reports/:id/status', async ({ params, request }) => {
    await delay(180);
    const body = (await request.json()) as UpdateStatusPayload;
    const store = loadStore();
    const idx = store.reports.findIndex((r) => r.id === params.id);
    if (idx === -1) {
      return HttpResponse.json({ message: 'Report not found' }, { status: 404 });
    }

    const current = store.reports[idx]!;
    const check = validateStatusTransition({
      from: current.status,
      to: body.to,
      role: body.byRole,
      note: body.note,
    });

    if (!check.valid) {
      return HttpResponse.json({ message: check.errorKey }, { status: 400 });
    }

    const now = new Date().toISOString();
    const updated: Report = {
      ...current,
      status: body.to,
      ...(body.duplicateOf ? { duplicateOf: body.duplicateOf } : {}),
      ...(body.finalCategory ? { finalCategory: body.finalCategory } : {}),
    };

    const event: StatusEvent = {
      reportId: current.id,
      from: current.status,
      to: body.to,
      byRole: body.byRole,
      ...(body.note ? { note: body.note.trim() } : {}),
      ...(body.afterPhotoUrl ? { afterPhotoUrl: body.afterPhotoUrl } : {}),
      at: now,
    };

    store.reports[idx] = updated;
    store.events = [...store.events, event];
    saveStore(store);

    return HttpResponse.json(updated);
  }),

  http.patch('/api/reports/:id/category', async ({ params, request }) => {
    await delay(140);
    const body = (await request.json()) as { finalCategory: Report['finalCategory'] };
    const store = loadStore();
    const idx = store.reports.findIndex((r) => r.id === params.id);
    if (idx === -1) {
      return HttpResponse.json({ message: 'Report not found' }, { status: 404 });
    }
    const current = store.reports[idx]!;
    const updated: Report = {
      ...current,
      finalCategory: body.finalCategory,
    };
    store.reports[idx] = updated;
    saveStore(store);
    return HttpResponse.json(updated);
  }),

  http.patch('/api/reports/:id/priority', async ({ params, request }) => {
    await delay(180);
    const body = (await request.json()) as OverridePriorityPayload;
    if (!body.reason || body.reason.trim().length < 3) {
      return HttpResponse.json({ message: 'errors.noteRequired' }, { status: 400 });
    }

    const store = loadStore();
    const idx = store.reports.findIndex((r) => r.id === params.id);
    if (idx === -1) {
      return HttpResponse.json({ message: 'Report not found' }, { status: 404 });
    }

    const current = store.reports[idx]!;
    const now = new Date().toISOString();
    const override = {
      band: body.band,
      reason: body.reason.trim(),
      byRole: body.byRole,
      at: now,
    };

    const updated: Report = {
      ...current,
      priority: {
        ...current.priority,
        band: body.band,
        override,
      },
    };

    const event: StatusEvent = {
      reportId: current.id,
      from: current.status,
      to: current.status,
      byRole: body.byRole,
      note: `Priority changed to ${body.band}: ${body.reason.trim()}`,
      at: now,
    };

    store.reports[idx] = updated;
    store.events = [...store.events, event];
    saveStore(store);

    return HttpResponse.json(updated);
  }),

  http.post('/api/demo/reset', async () => {
    await delay(150);
    const seeded = resetMockStore();
    return HttpResponse.json(seeded.reports);
  }),
];

