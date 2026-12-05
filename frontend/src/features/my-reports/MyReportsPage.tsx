import { ArrowRight, Droplets, MapPin } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useAppStore } from '../../app/store';
import { Glass1 } from '../../components/glass/Glass';
import { CategoryBadge, PriorityPill, StatusPill } from '../../components/ui/Pills';
import { EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';
import { formatRelativeDate } from '../../lib/format';
import { useReportsQuery } from '../../lib/queries';

export function MyReportsPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'bn' ? 'bn' : 'en';
  const citizenId = useAppStore((s) => s.citizenId);
  const { data: reports, isLoading, isError, refetch } = useReportsQuery();

  const myReports = useMemo(
    () => (reports ?? []).filter((r) => r.citizenId === citizenId),
    [reports, citizenId],
  );

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-3 py-5 sm:px-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-[var(--ink)]">
          {t('citizen.myReportsTitle')}
        </h1>
        <Link
          to="/report/photo"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-ctrl)] bg-[var(--lagoon)] px-4 py-2 text-sm font-medium text-[var(--on-lagoon)] hover:bg-[var(--lagoon-hover)]"
        >
          <Droplets className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>{t('citizen.reportButton')}</span>
        </Link>
      </div>

      {isLoading && <ListSkeleton rows={3} />}
      {isError && <ErrorState onRetry={() => void refetch()} />}

      {!isLoading && !isError && myReports.length === 0 && (
        <EmptyState
          message={t('citizen.myReportsEmpty')}
          action={
            <Link
              to="/report/photo"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-ctrl)] bg-[var(--lagoon)] px-4 py-2 text-sm font-medium text-[var(--on-lagoon)]"
            >
              {t('citizen.reportButton')}
            </Link>
          }
        />
      )}

      {!isLoading && !isError && myReports.length > 0 && (
        <ul className="space-y-3">
          {myReports.map((r) => (
            <li key={r.id}>
              <Link to={`/my-reports/${r.id}`} className="block group">
                <Glass1 className="p-4 transition-colors hover:border-[var(--lagoon)]">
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

                  {/* Partial state indicators */}
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-soft)]">
                    {!r.photoUrl && (
                      <span className="rounded-full border border-[var(--line)] px-2 py-0.5">
                        {t('citizen.partialPhoto')}
                      </span>
                    )}
                    {r.location.accuracyM && r.location.accuracyM > 50 && (
                      <span className="rounded-full border border-[var(--line)] px-2 py-0.5">
                        {t('citizen.partialLocation', { meters: r.location.accuracyM })}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-[var(--ink-soft)]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                      {r.areaName ?? 'Dhaka'} · {formatRelativeDate(r.createdAt, lang)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[var(--lagoon)]">
                      {t('citizen.viewDetails')}
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                  </div>
                </Glass1>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

