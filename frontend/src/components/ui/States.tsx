import { AlertCircle, Droplets, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Glass1 } from '../glass/Glass';

export function WatercolorBackdrop() {
  return (
    <>
      <div className="watercolor-backdrop" aria-hidden="true">
        <div className="watercolor-wash watercolor-wash-1" />
        <div className="watercolor-wash watercolor-wash-2" />
        <div className="watercolor-wash watercolor-wash-3" />
        <div className="watercolor-grain" />
      </div>
      {/* Progressive-enhancement SVG refraction filter for dock & report droplet */}
      <svg className="sr-only" width="0" height="0" aria-hidden="true">
        <defs>
          <filter id="liquid" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.015"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
    </>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <Glass1 key={i} className="p-4 animate-pulse">
          <div className="flex items-center justify-between gap-3">
            <div className="h-4 w-32 rounded-full bg-[var(--line)]" />
            <div className="h-5 w-20 rounded-full bg-[var(--line)]" />
          </div>
          <div className="mt-3 h-4 w-5/6 rounded-full bg-[var(--line)]" />
          <div className="mt-2 h-3 w-1/2 rounded-full bg-[var(--line)]" />
        </Glass1>
      ))}
    </div>
  );
}

export function EmptyState({
  message,
  action,
}: {
  message: string;
  action?: ReactNode;
}) {
  return (
    <Glass1 className="flex flex-col items-center justify-center gap-3 p-8 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--shallows-soft)] text-[var(--lagoon)]">
        <Droplets className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
      </div>
      <p className="max-w-[42ch] text-sm text-[var(--ink-soft)]">{message}</p>
      {action}
    </Glass1>
  );
}

export function ErrorState({
  title,
  fix,
  onRetry,
}: {
  title?: string;
  fix?: string;
  onRetry?: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Glass1 className="flex flex-col items-start gap-3 p-6 border-[var(--high)]">
      <div className="flex items-center gap-2 text-[var(--high-text)]">
        <AlertCircle className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <h3 className="text-base font-semibold">
          {title ?? t('states.errorTitle')}
        </h3>
      </div>
      <p className="text-sm text-[var(--ink-soft)]">{fix ?? t('states.errorFix')}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-ctrl)] bg-[var(--lagoon)] px-4 py-2 text-sm font-medium text-[var(--on-lagoon)] hover:bg-[var(--lagoon-hover)]"
        >
          <RefreshCw className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          <span>{t('states.retry')}</span>
        </button>
      )}
    </Glass1>
  );
}

