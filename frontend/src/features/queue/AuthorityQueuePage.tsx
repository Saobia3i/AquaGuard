import { Search } from 'lucide-react';
import { useMemo, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Glass1, Glass2 } from '../../components/glass/Glass';
import { MapView } from '../../components/map/MapView';
import { CategoryBadge, PriorityPill, StatusPill } from '../../components/ui/Pills';
import { EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';
import { formatRelativeDate } from '../../lib/format';
import { useReportsQuery } from '../../lib/queries';
import type { IssueCategory, PriorityBand, Report, Status } from '../../lib/types';
import { AuthorityDetailPanel } from '../report-detail/AuthorityDetailPanel';

type DateWindow = 'all' | '24h' | '72h' | '7d';

const STATUS_OPTIONS: Status[] = [
  'submitted',
  'under_review',
  'verified',
  'assigned',
  'in_progress',
  'resolved',
  'rejected',
  'duplicate',
];

const CATEGORY_OPTIONS: IssueCategory[] = [
  'clogged_drain',
  'standing_water',
  'waste_near_drain',
  'other',
  'clear',
];

export function AuthorityQueuePage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'bn' ? 'bn' : 'en';
  const { data: reports, isLoading, isError, refetch } = useReportsQuery();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<Status | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityBand | 'all'>('all');
  const [dateFilter, setDateFilter] = useState<DateWindow>('all');
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);

  const filtered = useMemo(() => {
    const now = Date.now();
    const maxAgeMs =
      dateFilter === '24h'
        ? 86_400_000
        : dateFilter === '72h'
          ? 259_200_000
          : dateFilter === '7d'
            ? 604_800_000
            : Infinity;

    return (reports ?? [])
      .filter((r) => {
        if (statusFilter !== 'all' && r.status !== statusFilter) return false;
        if (categoryFilter !== 'all' && r.finalCategory !== categoryFilter) return false;
        if (priorityFilter !== 'all' && r.priority.band !== priorityFilter) return false;
        if (now - new Date(r.createdAt).getTime() > maxAgeMs) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          const matchText =
            r.description.toLowerCase().includes(q) ||
            (r.areaName ?? '').toLowerCase().includes(q) ||
            r.id.toLowerCase().includes(q);
          if (!matchText) return false;
        }
        return true;
      })
      .sort((a, b) => b.priority.score - a.priority.score);
  }, [reports, statusFilter, categoryFilter, priorityFilter, dateFilter, search]);

  const activeReport: Report | undefined = useMemo(
    () => filtered.find((r) => r.id === selectedId) ?? filtered[0],
    [filtered, selectedId],
  );

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setPriorityFilter('all');
    setDateFilter('all');
  };

  const handleRowKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowDown' && idx < filtered.length - 1) {
      e.preventDefault();
      setSelectedId(filtered[idx + 1]!.id);
    } else if (e.key === 'ArrowUp' && idx > 0) {
      e.preventDefault();
      setSelectedId(filtered[idx - 1]!.id);
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold text-[var(--ink)]">
          {t('authority.queueTitle')}
        </h1>
      </div>

      {/* Filters bar */}
      <Glass1 className="p-3 flex flex-wrap items-center gap-2">
        <label className="relative flex-1 min-w-[200px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-soft)]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('authority.searchPlaceholder')}
            aria-label={t('authority.searchPlaceholder')}
            className="input-solid min-h-[40px] w-full pl-9 pr-3 text-sm"
          />
        </label>

        <select
          aria-label={t('authority.filters.allStatuses')}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as Status | 'all')}
          className="input-solid min-h-[40px] px-3 text-xs font-medium"
        >
          <option value="all">{t('authority.filters.allStatuses')}</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {t(`statuses.${st}`)}
            </option>
          ))}
        </select>

        <select
          aria-label={t('authority.filters.allCategories')}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as IssueCategory | 'all')}
          className="input-solid min-h-[40px] px-3 text-xs font-medium"
        >
          <option value="all">{t('authority.filters.allCategories')}</option>
          {CATEGORY_OPTIONS.map((cat) => (
            <option key={cat} value={cat}>
              {t(`categories.${cat}`)}
            </option>
          ))}
        </select>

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

        <select
          aria-label={t('authority.filters.dateAll')}
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value as DateWindow)}
          className="input-solid min-h-[40px] px-3 text-xs font-medium"
        >
          <option value="all">{t('authority.filters.dateAll')}</option>
          <option value="24h">{t('authority.filters.date24h')}</option>
          <option value="72h">{t('authority.filters.date72h')}</option>
          <option value="7d">{t('authority.filters.date7d')}</option>
        </select>
      </Glass1>

      {isLoading && <ListSkeleton rows={5} />}
      {isError && <ErrorState onRetry={() => void refetch()} />}

      {!isLoading && !isError && filtered.length === 0 && (
        <EmptyState
          message={t('authority.emptyQueue')}
          action={
            <button
              type="button"
              onClick={clearFilters}
              className="min-h-[40px] rounded-[var(--radius-ctrl)] bg-[var(--lagoon)] px-4 py-2 text-xs font-semibold text-[var(--on-lagoon)]"
            >
              {t('authority.clearFilters')}
            </button>
          }
        />
      )}

      {!isLoading && !isError && filtered.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left: Dense Queue + Split Map */}
          <div className="lg:col-span-7 space-y-4">
            <Glass2 className="overflow-hidden rounded-[var(--radius-card)] p-0">
              <div
                role="listbox"
                aria-label={t('authority.queueTitle')}
                className="max-h-[420px] overflow-y-auto divide-y divide-[var(--line)]"
              >
                {filtered.map((r, idx) => {
                  const isSelected = activeReport?.id === r.id;
                  const weightBorder =
                    r.priority.band === 'high'
                      ? 'border-l-4 border-l-[var(--high)]'
                      : r.priority.band === 'medium'
                        ? 'border-l-4 border-l-[var(--medium)]'
                        : 'border-l-4 border-l-[var(--low)]';

                  return (
                    <button
                      key={r.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => setSelectedId(r.id)}
                      onKeyDown={(e) => handleRowKeyDown(e, idx)}
                      className={`w-full text-left px-4 py-3 transition-colors ${weightBorder} ${
                        isSelected
                          ? 'bg-[var(--shallows-soft)]'
                          : 'hover:bg-[var(--surface-solid)]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-[var(--ink-soft)]">
                            #{r.id}
                          </span>
                          <CategoryBadge category={r.finalCategory} />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <PriorityPill band={r.priority.band} score={r.priority.score} />
                          <StatusPill status={r.status} />
                        </div>
                      </div>
                      <p className="mt-1.5 line-clamp-1 text-sm font-medium text-[var(--ink)]">
                        {r.description}
                      </p>
                      <div className="mt-1 flex items-center justify-between text-xs text-[var(--ink-soft)]">
                        <span>{r.areaName ?? 'Dhaka'}</span>
                        <span className="tabular-nums">
                          {formatRelativeDate(r.createdAt, lang)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Glass2>

            {/* Split map */}
            <div className="h-[320px] overflow-hidden rounded-[var(--radius-sheet)] border border-[var(--line)]">
              <MapView
                reports={filtered}
                selectedId={activeReport?.id}
                onSelectReport={(r) => setSelectedId(r.id)}
                className="h-[320px] w-full"
              />
            </div>
          </div>

          {/* Right: Detail Panel */}
          <div className="lg:col-span-5">
            {activeReport ? (
              <AuthorityDetailPanel
                report={activeReport}
                onSelectReportId={(id) => setSelectedId(id)}
              />
            ) : (
              <EmptyState message={t('authority.selectReport')} />
            )}
          </div>
        </div>
      )}
    </main>
  );
}

