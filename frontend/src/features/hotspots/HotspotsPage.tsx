import { Info } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Glass1 } from '../../components/glass/Glass';
import { MapView } from '../../components/map/MapView';
import { ErrorState, ListSkeleton } from '../../components/ui/States';
import { useReportsQuery } from '../../lib/queries';
import type { PriorityBand } from '../../lib/types';

export function HotspotsPage() {
  const { t } = useTranslation();
  const { data: reports, isLoading, isError, refetch } = useReportsQuery();
  const [priorityFilter, setPriorityFilter] = useState<PriorityBand | 'all'>('all');

  const filtered = useMemo(() => {
    return (reports ?? []).filter((r) => {
      if (priorityFilter !== 'all' && r.priority.band !== priorityFilter) return false;
      return true;
    });
  }, [reports, priorityFilter]);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-[var(--ink)]">
          {t('authority.hotspotsTitle')}
        </h1>

        <select
          aria-label={t('authority.filters.allPriorities')}
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as PriorityBand | 'all')}
          className="input-solid min-h-[40px] px-3 text-xs font-medium"
        >
          <option value="all">{t('authority.filters.allPriorities')}</option>
          <option value="high">{t('priority.bands.high')}</option>
          <option value="medium">{t('priority.bands.medium')}</option>
          <option value="low">{t('priority.bands.low')}</option>
        </select>
      </div>

      {/* Mandatory reporting-bias caveat */}
      <Glass1 className="flex items-start gap-2.5 p-3.5 text-xs text-[var(--ink-soft)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--lagoon)]" strokeWidth={1.5} aria-hidden="true" />
        <p className="max-w-[70ch]">{t('authority.hotspotsCaveat')}</p>
      </Glass1>

      {isLoading && <ListSkeleton rows={3} />}
      {isError && <ErrorState onRetry={() => void refetch()} />}

      {!isLoading && !isError && (
        <div className="h-[64dvh] overflow-hidden rounded-[var(--radius-sheet)] border border-[var(--line)]">
          <MapView reports={filtered} hotspotMode className="h-[64dvh] w-full" />
        </div>
      )}
    </main>
  );
}

