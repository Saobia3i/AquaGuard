import { ArrowLeft, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { WaterGauge } from '../../components/gauge/WaterGauge';
import { Glass1 } from '../../components/glass/Glass';
import { StatusTimeline } from '../../components/timeline/StatusTimeline';
import { CategoryBadge, StatusPill } from '../../components/ui/Pills';
import { ErrorState, ListSkeleton } from '../../components/ui/States';
import { formatAbsoluteDate } from '../../lib/format';
import { useReportEventsQuery, useReportQuery } from '../../lib/queries';

export function CitizenReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'bn' ? 'bn' : 'en';

  const { data: report, isLoading, isError, refetch } = useReportQuery(id);
  const { data: events = [] } = useReportEventsQuery(id);

  const resolvedEvent = events.find((e) => e.to === 'resolved');

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-3 py-5 sm:px-5 space-y-4">
      <Link
        to="/my-reports"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[var(--lagoon)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        <span>{t('citizen.myReportsTitle')}</span>
      </Link>

      {isLoading && <ListSkeleton rows={3} />}
      {isError && <ErrorState onRetry={() => void refetch()} />}

      {!isLoading && !isError && report && (
        <>
          <Glass1 className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CategoryBadge category={report.finalCategory} />
              <StatusPill status={report.status} />
            </div>

            {report.photoUrl ? (
              <img
                src={report.photoUrl}
                alt={report.description}
                className="h-56 w-full rounded-[var(--radius-card)] object-cover border border-[var(--line)]"
              />
            ) : (
              <div className="rounded-[var(--radius-card)] border border-dashed border-[var(--line-strong)] p-4 text-xs text-[var(--ink-soft)]">
                {t('citizen.partialPhoto')}
              </div>
            )}

            <p className="text-base text-[var(--ink)] max-w-[70ch]">
              {report.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--ink-soft)]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                {report.areaName ?? `${report.location.lat.toFixed(4)}, ${report.location.lng.toFixed(4)}`}
              </span>
              <span>{formatAbsoluteDate(report.createdAt, lang)}</span>
            </div>

            {resolvedEvent && (
              <div className="rounded-[var(--radius-card)] bg-[var(--low-bg)] p-3 text-sm text-[var(--low-text)]">
                <p className="font-medium">
                  {t('citizen.resolvedNote', {
                    date: formatAbsoluteDate(resolvedEvent.at, lang),
                  })}
                </p>
                {resolvedEvent.note && <p className="mt-1">{resolvedEvent.note}</p>}
              </div>
            )}
          </Glass1>

          <WaterGauge priority={report.priority} />

          <Glass1 className="p-4 sm:p-5">
            <h2 className="mb-4 text-base font-semibold text-[var(--ink)]">
              {t('authority.timelineTitle')}
            </h2>
            <StatusTimeline events={events} />
          </Glass1>
        </>
      )}
    </main>
  );
}

