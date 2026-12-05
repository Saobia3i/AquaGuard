import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { IssueCategory, ReportLocation, Role } from '../lib/types';

export type ThemeMode = 'system' | 'light' | 'dark';

export interface ReportDraft {
  photoUrl: string;
  location: ReportLocation | null;
  areaName: string;
  category: IssueCategory;
  description: string;
  updatedAt: number;
}

const EMPTY_DRAFT: ReportDraft = {
  photoUrl: '',
  location: null,
  areaName: '',
  category: 'clogged_drain',
  description: '',
  updatedAt: 0,
};

interface AppState {
  role: Role;
  setRole: (role: Role) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  citizenId: string;
  draft: ReportDraft;
  updateDraft: (patch: Partial<ReportDraft>) => void;
  clearDraft: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      role: 'citizen',
      setRole: (role) => set({ role }),
      theme: 'system',
      setTheme: (theme) => {
        set({ theme });
        applyTheme(theme);
      },
      citizenId: 'cit-demo',
      draft: EMPTY_DRAFT,
      updateDraft: (patch) =>
        set((state) => ({
          draft: {
            ...state.draft,
            ...patch,
            updatedAt: Date.now(),
          },
        })),
      clearDraft: () => set({ draft: EMPTY_DRAFT }),
    }),
    {
      name: 'aquaguard_ui_state_v1',
      partialize: (state) => ({
        role: state.role,
        theme: state.theme,
        citizenId: state.citizenId,
        draft: state.draft,
      }),
    },
  ),
);

export function applyTheme(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'system') {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', theme);
  }
}

