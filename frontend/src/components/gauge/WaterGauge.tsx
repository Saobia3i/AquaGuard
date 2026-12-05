import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../lib/format';
import type { PriorityBand, PriorityResult } from '../../lib/types';
import { Glass1 } from '../glass/Glass';
import { PriorityPill } from '../ui/Pills';

const BAND_FILL: Record<PriorityBand, string> = {
  low: 'var(--low)',
  medium: 'var(--medium)',
  high: 'var(--high)',
};

export function WaterGauge({
  priority,
  canOverride = false,
  onOverride,
  isOverriding = false,
}: {
  priority: PriorityResult;
  canOverride?: boolean;
  onOverride?: (band: PriorityBand, reason: string) => Promise<void> | void;
  isOverriding?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'bn' ? 'bn' : 'en';
  const [editing, setEditing] = useState(false);
  const [band, setBand] = useState<PriorityBand>(priority.band);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const fillHeight = Math.max(4, Math.min(100, priority.score));
  const fillColor = BAND_FILL[priority.band];

  const handleSave = async () => {
    if (reason.trim().length < 3) {
      setError(t('errors.noteRequired'));
      return;
    }
    setError('');
    await onOverride?.(band, reason.trim());
    setEditing(false);
    setReason('');
  };

  return (
    <Glass1 className="p-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--ink)]">
            {t('priority.label')}
          </h3>
          {priority.override && (
            <p className="text-xs text-[var(--ink-soft)] mt-0.5">
              {t('priority.overriddenBadge')}: {priority.override.reason}
            </p>
          )}
        </div>
        <PriorityPill band={priority.band} score={priority.score} />
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-stretch">
        {/* Glass vessel water-level gauge */}
        <div
          className="relative mx-auto sm:mx-0 w-24 h-44 shrink-0 rounded-[var(--radius-card)] border border-[var(--line-strong)] bg-[var(--surface-solid)] overflow-hidden shadow-inner"
          role="meter"
          aria-label={t('priority.label')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={priority.score}
        >
          {/* Band threshold lines at 35 and 65 */}
          <div
            className="absolute inset-x-0 border-t border-dashed border-[var(--line-strong)] z-10 pointer-events-none"
            style={{ bottom: '35%' }}
            title="35"
          />
          <div
            className="absolute inset-x-0 border-t border-dashed border-[var(--line-strong)] z-10 pointer-events-none"
            style={{ bottom: '65%' }}
            title="65"
          />

          {/* Water fill */}
          <div
            className="absolute inset-x-0 bottom-0 transition-[height] duration-500 ease-[var(--ease-water)]"
            style={{
              height: `${fillHeight}%`,
              backgroundColor: `color-mix(in srgb, ${fillColor} 65%, transparent)`,
            }}
          >
            {/* Gentle 6s wave on load only */}
            <svg
              className="absolute -top-3 left-0 w-[200%] h-4 gauge-wave-once"
              viewBox="0 0 200 16"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 8 Q 25 0, 50 8 T 100 8 T 150 8 T 200 8 L 200 16 L 0 16 Z"
                fill={`color-mix(in srgb, ${fillColor} 65%, transparent)`}
              />
            </svg>
          </div>

          {/* Score readout */}
          <div className="relative z-20 flex h-full flex-col items-center justify-center text-center pointer-events-none">
            <span className="tabular-nums text-2xl font-bold text-[var(--ink)]">
              {formatNumber(priority.score, lang)}
            </span>
            <span className="text-[11px] text-[var(--ink-soft)] tabular-nums">
              / {formatNumber(100, lang)}
            </span>
          </div>
        </div>

        {/* Explainable 5-factor breakdown */}
        <div className="flex-1 space-y-2">
          <div className="text-xs font-medium text-[var(--ink-soft)]">
            {t('priority.factorsTitle')}
          </div>
          <ul className="space-y-2">
            {priority.factors.map((f) => (
              <li key={f.key} className="text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[var(--ink)]">
                    {t(`priority.factors.${f.key}`)}
                  </span>
                  <span className="tabular-nums text-[var(--ink-soft)]">
                    {formatNumber(f.points, lang)} / {formatNumber(f.max, lang)}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--ink-soft)] leading-snug">
                  {f.reason}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Override action */}
      {canOverride && onOverride && (
        <div className="mt-4 pt-3 border-t border-[var(--line)]">
          {!editing ? (
            <button
              type="button"
              onClick={() => {
                setBand(priority.band);
                setEditing(true);
              }}
              className="min-h-[40px] rounded-[var(--radius-ctrl)] border border-[var(--line-strong)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--lagoon)]"
            >
              {t('priority.override')}
            </button>
          ) : (
            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-2">
                {(['low', 'medium', 'high'] as PriorityBand[]).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBand(b)}
                    className={`min-h-[38px] rounded-[var(--radius-ctrl)] px-3 py-1 text-xs font-medium border ${
                      band === b
                        ? 'border-[var(--lagoon)] bg-[var(--shallows-soft)] text-[var(--ink)]'
                        : 'border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink-soft)]'
                    }`}
                  >
                    {t(`priority.bands.${b}`)}
                  </button>
                ))}
              </div>
              <label className="block">
                <span className="text-xs font-medium text-[var(--ink)]">
                  {t('priority.overrideReasonLabel')}
                </span>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={t('priority.overrideReasonPlaceholder')}
                  className="input-solid mt-1 w-full px-3 py-2 text-sm"
                />
              </label>
              {error && (
                <p className="text-xs text-[var(--high-text)]" role="alert">
                  {error}
                </p>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isOverriding}
                  onClick={() => void handleSave()}
                  className="min-h-[40px] rounded-[var(--radius-ctrl)] bg-[var(--lagoon)] px-3.5 py-1.5 text-xs font-medium text-[var(--on-lagoon)] hover:bg-[var(--lagoon-hover)] disabled:opacity-60"
                >
                  {t('priority.overrideSave')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setError('');
                  }}
                  className="min-h-[40px] rounded-[var(--radius-ctrl)] px-3 py-1.5 text-xs font-medium text-[var(--ink-soft)] hover:text-[var(--ink)]"
                >
                  {t('priority.cancel')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </Glass1>
  );
}

