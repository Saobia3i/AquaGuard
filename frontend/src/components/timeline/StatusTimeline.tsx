import { useTranslation } from 'react-i18next';
import { formatAbsoluteDate, formatRelativeDate } from '../../lib/format';
import type { StatusEvent } from '../../lib/types';

export function StatusTimeline({ events }: { events: StatusEvent[] }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'bn' ? 'bn' : 'en';

  if (events.length === 0) return null;

  return (
    <ol className="relative space-y-4 pl-6" aria-label={t('authority.timelineTitle')}>
      <div
        className="absolute left-[9px] top-2 bottom-2 w-0.5 bg-[var(--line-strong)]"
        aria-hidden="true"
      />
      {events.map((ev, idx) => {
        const isCurrent = idx === events.length - 1;
        return (
          <li key={`${ev.at}-${idx}`} className="relative">
            {/* Droplet node */}
            <span
              aria-hidden="true"
              className={`absolute -left-6 top-1 h-4 w-4 droplet-shape border-2 transition-colors duration-250 ${
                isCurrent
                  ? 'border-[var(--lagoon)] bg-[var(--foam)] ring-4 ring-[var(--shallows-soft)]'
                  : 'border-[var(--lagoon)] bg-[var(--lagoon)]'
              }`}
            />
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm font-medium text-[var(--ink)]">
                {t(`statuses.${ev.to}`)}
              </span>
              <time
                dateTime={ev.at}
                title={formatAbsoluteDate(ev.at, lang)}
                className="text-xs text-[var(--ink-soft)] tabular-nums"
              >
                {formatRelativeDate(ev.at, lang)}
              </time>
            </div>
            <div className="text-xs text-[var(--ink-soft)]">
              {t(`app.roles.${ev.byRole}`)}
            </div>
            {ev.note && (
              <p className="mt-1.5 rounded-[var(--radius-ctrl)] border border-[var(--line)] bg-[var(--surface-solid)] px-3 py-2 text-xs text-[var(--ink)]">
                {ev.note}
              </p>
            )}
            {ev.afterPhotoUrl && (
              <img
                src={ev.afterPhotoUrl}
                alt=""
                className="mt-2 h-24 w-36 rounded-[var(--radius-ctrl)] object-cover border border-[var(--line)]"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

