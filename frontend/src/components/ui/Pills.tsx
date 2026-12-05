import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  Droplets,
  Flame,
  Info,
  ShieldCheck,
  Trash2,
  UserCheck,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { IssueCategory, PriorityBand, Status } from '../../lib/types';

export function SampleDataPill() {
  const { t } = useTranslation();
  return (
    <span
      title={t('app.sampleDataTitle')}
      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--shallows-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink)]"
    >
      <Info className="h-3.5 w-3.5 text-[var(--lagoon)]" strokeWidth={1.5} aria-hidden="true" />
      <span>{t('app.sampleData')}</span>
    </span>
  );
}

export function MockedPill() {
  const { t } = useTranslation();
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--medium-bg)] px-2 py-0.5 text-xs font-medium text-[var(--medium-text)]">
      <span>{t('app.mocked')}</span>
    </span>
  );
}

const BAND_STYLES: Record<
  PriorityBand,
  { bg: string; text: string; Icon: typeof Circle }
> = {
  low: {
    bg: 'bg-[var(--low-bg)]',
    text: 'text-[var(--low-text)]',
    Icon: Circle,
  },
  medium: {
    bg: 'bg-[var(--medium-bg)]',
    text: 'text-[var(--medium-text)]',
    Icon: AlertTriangle,
  },
  high: {
    bg: 'bg-[var(--high-bg)]',
    text: 'text-[var(--high-text)]',
    Icon: Flame,
  },
};

export function PriorityPill({
  band,
  score,
}: {
  band: PriorityBand;
  score?: number;
}) {
  const { t, i18n } = useTranslation();
  const style = BAND_STYLES[band];
  const Icon = style.Icon;
  const formattedScore =
    score !== undefined
      ? new Intl.NumberFormat(i18n.language === 'bn' ? 'bn-BD' : 'en-US').format(score)
      : null;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${style.bg} ${style.text}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>{t(`priority.bands.${band}`)}</span>
      {formattedScore !== null && (
        <span className="tabular-nums opacity-85">({formattedScore})</span>
      )}
    </span>
  );
}

const STATUS_STYLES: Record<
  Status,
  { bg: string; text: string; Icon: typeof Circle }
> = {
  submitted: {
    bg: 'bg-[var(--shallows-soft)]',
    text: 'text-[var(--ink)]',
    Icon: Clock,
  },
  under_review: {
    bg: 'bg-[var(--medium-bg)]',
    text: 'text-[var(--medium-text)]',
    Icon: AlertTriangle,
  },
  verified: {
    bg: 'bg-[var(--shallows-soft)]',
    text: 'text-[var(--lagoon)]',
    Icon: ShieldCheck,
  },
  assigned: {
    bg: 'bg-[var(--assigned-bg)]',
    text: 'text-[var(--assigned-text)]',
    Icon: UserCheck,
  },
  in_progress: {
    bg: 'bg-[var(--assigned-bg)]',
    text: 'text-[var(--assigned-text)]',
    Icon: Wrench,
  },
  resolved: {
    bg: 'bg-[var(--low-bg)]',
    text: 'text-[var(--low-text)]',
    Icon: CheckCircle2,
  },
  rejected: {
    bg: 'bg-[var(--high-bg)]',
    text: 'text-[var(--high-text)]',
    Icon: XCircle,
  },
  duplicate: {
    bg: 'bg-[var(--shallows-soft)]',
    text: 'text-[var(--ink-soft)]',
    Icon: Copy,
  },
};

export function StatusPill({ status }: { status: Status }) {
  const { t } = useTranslation();
  const style = STATUS_STYLES[status];
  const Icon = style.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${style.bg} ${style.text}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>{t(`statuses.${status}`)}</span>
    </span>
  );
}

export function CategoryBadge({ category }: { category: IssueCategory }) {
  const { t } = useTranslation();
  const Icon =
    category === 'waste_near_drain'
      ? Trash2
      : category === 'standing_water'
        ? Droplets
        : Circle;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-soft)]">
      <Icon className="h-3.5 w-3.5 text-[var(--lagoon)]" strokeWidth={1.5} aria-hidden="true" />
      <span>{t(`categories.${category}`)}</span>
    </span>
  );
}

