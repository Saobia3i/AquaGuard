import { Droplets, List, Map as MapIcon, MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { Glass1, Glass2, Glass3 } from '../../components/glass/Glass';
import { MapView } from '../../components/map/MapView';
import { CategoryBadge, PriorityPill, StatusPill } from '../../components/ui/Pills';
import { EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';
import { formatRelativeDate } from '../../lib/format';
import { useReportsQuery } from '../../lib/queries';
import type { Report } from '../../lib/types';

export function CitizenHomePage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'bn' ? 'bn' : 'en';
  const navigate = useNavigate();
  const { data: reports, isLoading, isError, refetch } = useReportsQuery();

  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);

  const openReports = useMemo(
    () =>
      (reports ?? []).filter(
        (r) => r.status !== 'resolved' && r.status !== 'rejected' && r.status !== 'duplicate',
      ),
    [reports],
  );

  const selectedReport = useMemo(
    () => openReports.find((r) => r.id === selectedId) ?? openReports[0],
    [openReports, selectedId],
  );

  const handleSelectReport = (report: Report) => {
    setSelectedId(report.id);
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-3 px-3 py-3 sm:px-5">
      {/* Mobile secondary nav + Map/List toggle for accessibility */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:hidden">
          <Link
            to="/my-reports"
            className="min-h-[40px] inline-flex items-center rounded-[var(--radius-ctrl)] border border-[var(--line)] bg-[var(--surface-solid)] px-3 text-xs font-medium text-[var(--ink)]"
          >
            {t('app.nav.myReports')}
          </Link>
        </div>
        <div className="ml-auto flex items-center gap-1 rounded-[var(--radius-ctrl)] border border-[var(--line)] bg-[var(--surface-solid)] p-1">
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] px-3 text-xs font-medium ${
              viewMode === 'map'
                ? 'bg-[var(--lagoon)] text-[var(--on-lagoon)]'
                : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span>{t('app.nav.mapView')}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] px-3 text-xs font-medium ${
              viewMode === 'list'
                ? 'bg-[var(--lagoon)] text-[var(--on-lagoon)]'
                : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
          >
            <List className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span>{t('app.nav.listView')}</span>
          </button>
        </div>
      </div>

      {isError && <ErrorState onRetry={() => void refetch()} />}

      {isLoading && <ListSkeleton rows={4} />}

      {!isLoading && !isError && (
        <div className="relative flex-1 min-h-[68dvh] flex flex-col gap-3">
          {viewMode === 'map' ? (
            <div className="relative flex-1 min-h-[66dvh] overflow-hidden rounded-[var(--radius-sheet)] border border-[var(--line)]">
              <MapView
                reports={openReports}
                selectedId={selectedReport?.id}
                onSelectReport={handleSelectReport}
                className="h-full min-h-[66dvh] w-full"
              />

              {/* Glass-2 bottom sheet */}
              <div className="pointer-events-none absolute inset-x-3 bottom-3 z-[var(--z-sheet)] flex flex-col items-center gap-3 sm:flex-row sm:items-end sm:justify-between">
                <Glass2 className="pointer-events-auto w-full max-w-md p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h1 className="text-base font-semibold text-[var(--ink)]">
                      {t('citizen.nearYou')} ·{' '}
                      <span className="text-[var(--lagoon)]">
                        {t('citizen.openCount', { count: openReports.length })}
                      </span>
                    </h1>
                  </div>

                  {openReports.length === 0 ? (
                    <p className="mt-2 text-xs text-[var(--ink-soft)]">
                      {t('citizen.noNearby')}
                    </p>
                  ) : selectedReport ? (
                    <div className="mt-3 rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface-solid)] p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <CategoryBadge category={selectedReport.finalCategory} />
                        <div className="flex items-center gap-1.5">
                          <PriorityPill band={selectedReport.priority.band} />
                          <StatusPill status={selectedReport.status} />
                        </div>
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm text-[var(--ink)]">
                        {selectedReport.description}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[var(--ink-soft)]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                          {selectedReport.areaName ?? 'Dhaka'}
                        </span>
                        <span className="tabular-nums">
                          {formatRelativeDate(selectedReport.createdAt, lang)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-[var(--ink-soft)]">
                      {t('citizen.tapPinHint')}
                    </p>
                  )}
                </Glass2>

                {/* Signature Report Droplet Button in thumb zone */}
                <button
                  type="button"
                  onClick={() => navigate('/report/photo')}
                  className="pointer-events-auto droplet-float group flex items-center gap-3 rounded-full focus-visible:outline-2"
                >
                  <Glass3
                    refract
                    className="flex h-14 w-14 items-center justify-center droplet-shape bg-[var(--lagoon)] text-[var(--on-lagoon)] shadow-[var(--shadow-3)]"
                  >
                    <Droplets className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                  </Glass3>
                  <Glass3 className="rounded-full px-4 py-2.5 text-sm font-semibold text-[var(--ink)]">
                    {t('citizen.reportButton')}
                  </Glass3>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 pb-20">
              {openReports.length === 0 ? (
                <EmptyState
                  message={t('citizen.noNearby')}
                  action={
                    <Link
                      to="/report/photo"
                      className="min-h-[44px] inline-flex items-center gap-2 rounded-[var(--radius-ctrl)] bg-[var(--lagoon)] px-4 py-2 text-sm font-medium text-[var(--on-lagoon)]"
                    >
                      <Droplets className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                      <span>{t('citizen.reportButton')}</span>
                    </Link>
                  }
                />
              ) : (
                openReports.map((r) => (
                  <Glass1 key={r.id} className="p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CategoryBadge category={r.finalCategory} />
                      <div className="flex items-center gap-1.5">
                        <PriorityPill band={r.priority.band} />
                        <StatusPill status={r.status} />
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-[var(--ink)] max-w-[70ch]">
                      {r.description}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-xs text-[var(--ink-soft)]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        {r.areaName ?? 'Dhaka'}
                      </span>
                      <span>{formatRelativeDate(r.createdAt, lang)}</span>
                    </div>
                  </Glass1>
                ))
              )}

              <div className="fixed bottom-5 right-5 z-[var(--z-dock)]">
                <Link
                  to="/report/photo"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[var(--lagoon)] px-5 py-3 text-sm font-semibold text-[var(--on-lagoon)] shadow-[var(--shadow-3)] hover:bg-[var(--lagoon-hover)]"
                >
                  <Droplets className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  <span>{t('citizen.reportButton')}</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}

