import { AlertTriangle, ChevronDown, ChevronUp, MapPin, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../../app/store';
import { WaterGauge } from '../../components/gauge/WaterGauge';
import { Glass1 } from '../../components/glass/Glass';
import { StatusTimeline } from '../../components/timeline/StatusTimeline';
import { CategoryBadge, MockedPill, StatusPill } from '../../components/ui/Pills';
import { formatAbsoluteDate, formatNumber } from '../../lib/format';
import {
  useOverridePriorityMutation,
  useReportEventsQuery,
  useUpdateCategoryMutation,
  useUpdateStatusMutation,
} from '../../lib/queries';
import { getAllowedNextStatuses, requiresNoteForStatus } from '../../lib/status';
import type { IssueCategory, PriorityBand, Report, Status } from '../../lib/types';

const ALL_CATEGORIES: IssueCategory[] = [
  'clogged_drain',
  'standing_water',
  'waste_near_drain',
  'other',
  'clear',
];

export function AuthorityDetailPanel({
  report,
  onSelectReportId,
}: {
  report: Report;
  onSelectReportId?: (id: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'bn' ? 'bn' : 'en';
  const role = useAppStore((s) => s.role);

  const { data: events = [] } = useReportEventsQuery(report.id);
  const statusMutation = useUpdateStatusMutation(report.id);
  const categoryMutation = useUpdateCategoryMutation(report.id);
  const priorityMutation = useOverridePriorityMutation(report.id);

  // AI correction state
  const [correctingCategory, setCorrectingCategory] = useState(false);

  // Duplicate UI state
  const [dupExpanded, setDupExpanded] = useState(false);
  const [dismissedDups, setDismissedDups] = useState<Record<string, boolean>>({});

  // Status action state
  const [pendingStatus, setPendingStatus] = useState<Status | null>(null);
  const [actionNote, setActionNote] = useState('');
  const [actionError, setActionError] = useState('');
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const allowedNext = getAllowedNextStatuses(report.status, role);
  const ai = report.aiSuggestion;
  const aiPercent = ai ? Math.round(ai.confidence * 100) : 0;
  const isLowConfidence = ai ? ai.confidence < 0.6 : false;

  const activeCandidates = dismissedDups[report.id] ? [] : report.duplicateCandidates;

  const handleStatusSubmit = async (targetStatus: Status, duplicateOf?: string) => {
    const needsNote = requiresNoteForStatus(targetStatus);
    if (needsNote && actionNote.trim().length < 3) {
      setActionError(t('errors.noteRequired'));
      return;
    }
    setActionError('');
    try {
      await statusMutation.mutateAsync({
        to: targetStatus,
        byRole: role,
        ...(actionNote.trim() ? { note: actionNote.trim() } : {}),
        ...(duplicateOf ? { duplicateOf } : {}),
      });
      setLiveAnnouncement(`${t(`statuses.${targetStatus}`)}`);
      setPendingStatus(null);
      setActionNote('');
    } catch (err) {
      setActionError(err instanceof Error ? t(err.message) : t('states.errorTitle'));
    }
  };

  const handleOverridePriority = async (band: PriorityBand, reason: string) => {
    await priorityMutation.mutateAsync({
      band,
      reason,
      byRole: role,
    });
    setLiveAnnouncement(`${t('priority.label')}: ${t(`priority.bands.${band}`)}`);
  };

  return (
    <div className="space-y-4">
      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>

      {/* 1. Evidence (photo + location + description) */}
      <Glass1 className="p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-[var(--ink-soft)]">#{report.id}</span>
            <CategoryBadge category={report.finalCategory} />
          </div>
          <StatusPill status={report.status} />
        </div>

        {report.photoUrl ? (
          <img
            src={report.photoUrl}
            alt={report.description}
            className="h-48 w-full rounded-[var(--radius-card)] object-cover border border-[var(--line)]"
          />
        ) : (
          <div className="rounded-[var(--radius-card)] border border-dashed border-[var(--line-strong)] p-3 text-xs text-[var(--ink-soft)]">
            {t('citizen.partialPhoto')}
          </div>
        )}

        <p className="text-sm text-[var(--ink)] max-w-[70ch]">{report.description}</p>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-soft)]">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            {report.areaName ?? 'Dhaka'} ({report.location.lat.toFixed(4)},{' '}
            {report.location.lng.toFixed(4)})
          </span>
          <span className="tabular-nums">
            {formatAbsoluteDate(report.createdAt, lang)}
          </span>
        </div>
      </Glass1>

      {/* 2. AI Suggestion (always labelled Mocked in Phase 1) */}
      {ai && (
        <Glass1 className="p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--lagoon)]" strokeWidth={1.5} aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[var(--ink)]">
                {t('authority.aiTitle')}
              </h3>
            </div>
            {ai.mocked && <MockedPill />}
          </div>

          {isLowConfidence ? (
            <p className="text-xs font-medium text-[var(--medium-text)]">
              {t('authority.aiLowConfidence')}
            </p>
          ) : (
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[var(--ink)]">
                {t(`categories.${ai.category}`)}
              </span>
              <span className="text-xs text-[var(--ink-soft)] tabular-nums">
                {t('authority.aiConfidence', { percent: formatNumber(aiPercent, lang) })}
              </span>
            </div>
          )}

          {/* Confidence bar */}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--shallows-soft)]">
            <div
              className="h-full rounded-full bg-[var(--lagoon)]"
              style={{ width: `${aiPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-[var(--ink-soft)]">{ai.modelVersion}</span>
            <button
              type="button"
              onClick={() => setCorrectingCategory((v) => !v)}
              className="text-xs font-medium text-[var(--lagoon)] hover:underline"
            >
              {t('authority.aiCorrectButton')}
            </button>
          </div>

          {correctingCategory && (
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--line)]">
              {ALL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  disabled={categoryMutation.isPending}
                  onClick={() => {
                    void categoryMutation.mutateAsync(cat).then(() => {
                      setCorrectingCategory(false);
                    });
                  }}
                  className={`min-h-[34px] rounded-[var(--radius-ctrl)] border px-2.5 text-xs font-medium ${
                    report.finalCategory === cat
                      ? 'border-[var(--lagoon)] bg-[var(--shallows-soft)] text-[var(--ink)]'
                      : 'border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink-soft)]'
                  }`}
                >
                  {t(`categories.${cat}`)}
                </button>
              ))}
            </div>
          )}
        </Glass1>
      )}

      {/* 3. Priority Water-Level Gauge + Factors + Override */}
      <WaterGauge
        priority={report.priority}
        canOverride={role !== 'citizen'}
        onOverride={handleOverridePriority}
        isOverriding={priorityMutation.isPending}
      />

      {/* 4. Duplicate warning (inline, never modal) */}
      {activeCandidates.length > 0 && report.status !== 'duplicate' && (
        <Glass1 className="p-4 border-[var(--medium)] space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--medium-text)]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div>
                <h3 className="text-sm font-semibold text-[var(--ink)]">
                  {t('authority.duplicateTitle')}
                </h3>
                <p className="text-xs text-[var(--ink-soft)]">
                  {t('authority.duplicateSummary', { count: activeCandidates.length })}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDupExpanded((v) => !v)}
              aria-expanded={dupExpanded}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-[var(--radius-ctrl)] px-2 text-xs font-medium text-[var(--lagoon)]"
            >
              <span>{t('authority.duplicateInspect')}</span>
              {dupExpanded ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {dupExpanded && (
            <div className="space-y-2 pt-2 border-t border-[var(--line)]">
              {activeCandidates.map((cand) => (
                <div
                  key={cand.reportId}
                  className="rounded-[var(--radius-ctrl)] bg-[var(--surface-solid)] p-2.5 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onSelectReportId?.(cand.reportId)}
                      className="font-mono font-medium text-[var(--lagoon)] hover:underline"
                    >
                      #{cand.reportId}
                    </button>
                    <span className="text-[var(--ink-soft)]">{cand.reason}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPendingStatus('duplicate');
                        setActionNote(`Duplicate of #${cand.reportId}: ${cand.reason}`);
                      }}
                      className="min-h-[36px] rounded-[var(--radius-ctrl)] bg-[var(--lagoon)] px-3 py-1 text-xs font-medium text-[var(--on-lagoon)]"
                    >
                      {t('authority.duplicateMerge')}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDismissedDups((prev) => ({ ...prev, [report.id]: true }))
                      }
                      className="min-h-[36px] rounded-[var(--radius-ctrl)] border border-[var(--line)] px-3 py-1 text-xs font-medium text-[var(--ink-soft)]"
                    >
                      {t('authority.duplicateKeepSeparate')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Glass1>
      )}

      {/* 5. Actions + Status Timeline */}
      <Glass1 className="p-4 space-y-4">
        {allowedNext.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[var(--ink)]">
              {t('authority.actionsTitle')}
            </h3>
            <div className="flex flex-wrap gap-2">
              {allowedNext.map((nextSt) => (
                <button
                  key={nextSt}
                  type="button"
                  onClick={() => {
                    setPendingStatus(nextSt);
                    setActionError('');
                  }}
                  className={`min-h-[40px] rounded-[var(--radius-ctrl)] border px-3 py-1.5 text-xs font-medium transition-colors ${
                    pendingStatus === nextSt
                      ? 'border-[var(--lagoon)] bg-[var(--lagoon)] text-[var(--on-lagoon)]'
                      : 'border-[var(--line-strong)] bg-[var(--surface-solid)] text-[var(--ink)] hover:border-[var(--lagoon)]'
                  }`}
                >
                  {t('authority.moveStatusTo', { status: t(`statuses.${nextSt}`) })}
                </button>
              ))}
            </div>

            {pendingStatus && (
              <div className="rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface-solid)] p-3 space-y-2.5">
                <label className="block">
                  <span className="text-xs font-medium text-[var(--ink)]">
                    {t('authority.actionNoteLabel')}
                    {requiresNoteForStatus(pendingStatus) && ' *'}
                  </span>
                  {requiresNoteForStatus(pendingStatus) && (
                    <span className="block text-[11px] text-[var(--ink-soft)]">
                      {t('authority.actionNoteRequired')}
                    </span>
                  )}
                  <textarea
                    rows={2}
                    value={actionNote}
                    onChange={(e) => setActionNote(e.target.value)}
                    placeholder={t('authority.actionNotePlaceholder')}
                    className="input-solid mt-1 w-full px-3 py-2 text-sm"
                  />
                </label>

                {actionError && (
                  <p className="text-xs text-[var(--high-text)]" role="alert">
                    {actionError}
                  </p>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={statusMutation.isPending}
                    onClick={() =>
                      void handleStatusSubmit(
                        pendingStatus,
                        pendingStatus === 'duplicate'
                          ? activeCandidates[0]?.reportId
                          : undefined,
                      )
                    }
                    className="min-h-[40px] rounded-[var(--radius-ctrl)] bg-[var(--lagoon)] px-4 py-1.5 text-xs font-semibold text-[var(--on-lagoon)] hover:bg-[var(--lagoon-hover)] disabled:opacity-60"
                  >
                    {t('authority.confirmAction', {
                      status: t(`statuses.${pendingStatus}`),
                    })}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingStatus(null);
                      setActionNote('');
                      setActionError('');
                    }}
                    className="min-h-[40px] px-3 text-xs font-medium text-[var(--ink-soft)]"
                  >
                    {t('priority.cancel')}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="pt-2 border-t border-[var(--line)]">
          <h3 className="mb-3 text-sm font-semibold text-[var(--ink)]">
            {t('authority.timelineTitle')}
          </h3>
          <StatusTimeline events={events} />
        </div>
      </Glass1>
    </div>
  );
}

