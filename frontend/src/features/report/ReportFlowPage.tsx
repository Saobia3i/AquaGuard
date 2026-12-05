import { zodResolver } from '@hookform/resolvers/zod';
import {
  Camera,
  CheckCircle2,
  LocateFixed,
  MapPin,
  Send,
  Trash2,
} from 'lucide-react';
import { useEffect, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { useAppStore } from '../../app/store';
import { Glass1, Glass2 } from '../../components/glass/Glass';
import { MapView } from '../../components/map/MapView';
import { CategoryBadge } from '../../components/ui/Pills';
import { DHAKA_CENTER } from '../../lib/geo';
import { compressImageToDataUrl, validateImageFile } from '../../lib/image';
import { useCreateReportMutation } from '../../lib/queries';
import type { IssueCategory, ReportLocation } from '../../lib/types';

type StepSlug = 'photo' | 'location' | 'details' | 'review' | 'sent';
const STEPS: Exclude<StepSlug, 'sent'>[] = ['photo', 'location', 'details', 'review'];

const CATEGORIES: IssueCategory[] = [
  'clogged_drain',
  'standing_water',
  'waste_near_drain',
  'other',
];

const detailsSchema = z.object({
  category: z.enum([
    'clogged_drain',
    'standing_water',
    'waste_near_drain',
    'other',
    'clear',
  ]),
  description: z.string().trim().min(10),
});

type DetailsFormValues = z.infer<typeof detailsSchema>;

export function ReportFlowPage() {
  const { step = 'photo', id: sentId } = useParams<{ step?: string; id?: string }>();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'bn' ? 'bn' : 'en';

  const { citizenId, draft, updateDraft, clearDraft } = useAppStore();
  const createMutation = useCreateReportMutation();

  const currentStep: StepSlug =
    step === 'location' || step === 'details' || step === 'review' || step === 'sent'
      ? step
      : 'photo';

  const stepIdx = currentStep === 'sent' ? 4 : STEPS.indexOf(currentStep);
  const progressPct = ((stepIdx + 1) / 4) * 100;

  // Photo state
  const [compressing, setCompressing] = useState(false);
  const [photoError, setPhotoError] = useState('');

  // Location state
  const [locating, setLocating] = useState(false);
  const [locationMsg, setLocationMsg] = useState('');
  const [locationError, setLocationError] = useState('');

  // Submit ripple state
  const [rippling, setRippling] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<DetailsFormValues>({
    resolver: zodResolver(detailsSchema),
    mode: 'onBlur',
    defaultValues: {
      category: draft.category,
      description: draft.description,
    },
  });

  const watchedCategory = watch('category');

  useEffect(() => {
    setValue('category', draft.category);
    setValue('description', draft.description);
  }, [draft.category, draft.description, setValue]);

  const hasSavedDraft =
    currentStep !== 'sent' &&
    draft.updatedAt > 0 &&
    (Boolean(draft.photoUrl) || Boolean(draft.location) || draft.description.length > 0);

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');

    const check = validateImageFile(file);
    if (!check.valid) {
      setPhotoError(
        check.errorKey === 'photoTooBig'
          ? t('reportFlow.photo.tooBig')
          : t('reportFlow.photo.invalidType'),
      );
      return;
    }

    setCompressing(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      updateDraft({ photoUrl: compressed });
    } catch {
      setPhotoError(t('reportFlow.photo.invalidType'));
    } finally {
      setCompressing(false);
    }
  };

  const handleUseGps = () => {
    setLocationError('');
    setLocationMsg('');
    if (!('geolocation' in navigator)) {
      setLocationError(t('reportFlow.location.gpsDenied'));
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc: ReportLocation = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          source: 'gps',
          accuracyM: Math.round(pos.coords.accuracy),
        };
        updateDraft({ location: loc });
        setLocationMsg(
          t('reportFlow.location.gpsSuccess', { meters: loc.accuracyM ?? 25 }),
        );
        setLocating(false);
      },
      () => {
        setLocating(false);
        setLocationError(t('reportFlow.location.gpsDenied'));
        if (!draft.location) {
          updateDraft({
            location: {
              lat: DHAKA_CENTER.lat,
              lng: DHAKA_CENTER.lng,
              source: 'manual',
            },
          });
        }
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const handleContinueFromLocation = () => {
    if (!draft.location) {
      setLocationError(t('reportFlow.location.required'));
      return;
    }
    setLocationError('');
    navigate('/report/details');
  };

  const onSubmitDetails = (values: DetailsFormValues) => {
    updateDraft({
      category: values.category,
      description: values.description,
    });
    navigate('/report/review');
  };

  const handleSendReport = async () => {
    if (!draft.location) {
      navigate('/report/location');
      return;
    }
    setRippling(true);
    try {
      const created = await createMutation.mutateAsync({
        citizenId,
        photoUrl: draft.photoUrl,
        description: draft.description,
        language: lang,
        location: draft.location,
        citizenCategory: draft.category,
        ...(draft.areaName.trim() ? { areaName: draft.areaName.trim() } : {}),
      });
      clearDraft();
      setTimeout(() => {
        setRippling(false);
        navigate(`/report/sent/${created.id}`);
      }, 420);
    } catch {
      setRippling(false);
    }
  };

  if (currentStep === 'sent') {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-3 py-8 sm:px-5">
        <Glass2 className="w-full p-6 sm:p-8 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--low-bg)] text-[var(--low-text)]">
            <CheckCircle2 className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold text-[var(--ink)]">
            {t('reportFlow.sent.heading')}
          </h1>
          <p className="text-sm text-[var(--ink-soft)]">
            {t('reportFlow.sent.subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Link
              to={sentId ? `/my-reports/${sentId}` : '/my-reports'}
              className="min-h-[44px] inline-flex items-center justify-center rounded-[var(--radius-ctrl)] bg-[var(--lagoon)] px-5 py-2.5 text-sm font-semibold text-[var(--on-lagoon)] hover:bg-[var(--lagoon-hover)]"
            >
              {t('reportFlow.sent.trackButton')}
            </Link>
            <Link
              to="/"
              className="min-h-[44px] inline-flex items-center justify-center rounded-[var(--radius-ctrl)] border border-[var(--line-strong)] bg-[var(--surface-solid)] px-5 py-2.5 text-sm font-medium text-[var(--ink)]"
            >
              {t('reportFlow.sent.backToMap')}
            </Link>
          </div>
        </Glass2>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-3 py-4 sm:px-5 space-y-4">
      {/* Water-line progress across top */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-soft)]">
          <span>{t('reportFlow.title')}</span>
          <span>
            {t(`reportFlow.step${currentStep.charAt(0).toUpperCase()}${currentStep.slice(1)}`)}
          </span>
        </div>
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-[var(--shallows-soft)]"
          role="progressbar"
          aria-valuenow={Math.round(progressPct)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-[var(--lagoon)] transition-[width] duration-250 ease-[var(--ease-water)]"
            style={{ width: `${Math.min(100, progressPct)}%` }}
          />
        </div>
      </div>

      {hasSavedDraft && (
        <div className="flex items-center justify-between gap-2 rounded-[var(--radius-ctrl)] border border-[var(--line)] bg-[var(--shallows-soft)] px-3 py-2 text-xs text-[var(--ink)]">
          <span>{t('reportFlow.draftRestored')}</span>
          <button
            type="button"
            onClick={() => {
              clearDraft();
              navigate('/report/photo');
            }}
            className="inline-flex items-center gap-1 font-medium text-[var(--lagoon)] hover:underline"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span>{t('reportFlow.discardDraft')}</span>
          </button>
        </div>
      )}

      {/* Step 1: Photo */}
      {currentStep === 'photo' && (
        <Glass2 className="p-5 sm:p-6 space-y-4">
          <div>
            <h1 className="text-xl font-semibold text-[var(--ink)]">
              {t('reportFlow.photo.heading')}
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              {t('reportFlow.photo.hint')}
            </p>
          </div>

          {draft.photoUrl && (
            <div className="space-y-2">
              <img
                src={draft.photoUrl}
                alt="Selected drainage issue"
                className="h-56 w-full rounded-[var(--radius-card)] object-cover border border-[var(--line)]"
              />
              <p className="text-xs text-[var(--low-text)]">
                {t('reportFlow.photo.compressedNote')}
              </p>
            </div>
          )}

          {photoError && (
            <p className="text-sm text-[var(--high-text)]" role="alert">
              {photoError}
            </p>
          )}

          <label className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-ctrl)] border border-[var(--line-strong)] bg-[var(--surface-solid)] px-4 py-3 text-sm font-medium text-[var(--ink)] hover:border-[var(--lagoon)]">
            <Camera className="h-5 w-5 text-[var(--lagoon)]" strokeWidth={1.5} aria-hidden="true" />
            <span>
              {compressing
                ? t('reportFlow.photo.compressing')
                : draft.photoUrl
                  ? t('reportFlow.photo.change')
                  : t('reportFlow.photo.choose')}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              className="sr-only"
              onChange={(e) => void handlePhotoChange(e)}
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                updateDraft({ photoUrl: '' });
                navigate('/report/location');
              }}
              className="min-h-[44px] text-sm font-medium text-[var(--ink-soft)] hover:text-[var(--ink)]"
            >
              {t('reportFlow.photo.skip')}
            </button>
            <button
              type="button"
              disabled={!draft.photoUrl || compressing}
              onClick={() => navigate('/report/location')}
              className="min-h-[44px] rounded-[var(--radius-ctrl)] bg-[var(--lagoon)] px-5 py-2.5 text-sm font-semibold text-[var(--on-lagoon)] hover:bg-[var(--lagoon-hover)] disabled:opacity-50"
            >
              {t('reportFlow.continue')}
            </button>
          </div>
        </Glass2>
      )}

      {/* Step 2: Location */}
      {currentStep === 'location' && (
        <Glass2 className="p-5 sm:p-6 space-y-4">
          <div>
            <h1 className="text-xl font-semibold text-[var(--ink)]">
              {t('reportFlow.location.heading')}
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              {t('reportFlow.location.permissionReason')}
            </p>
          </div>

          <button
            type="button"
            onClick={handleUseGps}
            disabled={locating}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[var(--radius-ctrl)] border border-[var(--line-strong)] bg-[var(--surface-solid)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--lagoon)]"
          >
            <LocateFixed className="h-4 w-4 text-[var(--lagoon)]" strokeWidth={1.5} aria-hidden="true" />
            <span>
              {locating
                ? t('reportFlow.location.locating')
                : t('reportFlow.location.useGps')}
            </span>
          </button>

          {locationMsg && (
            <p className="text-xs text-[var(--low-text)]" role="status">
              {locationMsg}
            </p>
          )}
          {locationError && (
            <p className="text-xs text-[var(--high-text)]" role="alert">
              {locationError}
            </p>
          )}

          <div className="h-64 w-full overflow-hidden rounded-[var(--radius-card)] border border-[var(--line)]">
            <MapView
              pickerLocation={draft.location ?? { lat: DHAKA_CENTER.lat, lng: DHAKA_CENTER.lng, source: 'manual' }}
              onPickLocation={(loc) => {
                updateDraft({ location: loc });
                setLocationError('');
              }}
              className="h-64 w-full"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-soft)]">
            <span>{t('reportFlow.location.manualHint')}</span>
            {draft.location && (
              <span className="inline-flex items-center gap-1 font-medium text-[var(--lagoon)]">
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                {t('reportFlow.location.pinPlaced')} ({draft.location.lat.toFixed(4)},{' '}
                {draft.location.lng.toFixed(4)})
              </span>
            )}
          </div>

          <label className="block">
            <span className="text-sm font-medium text-[var(--ink)]">
              {t('reportFlow.location.areaLabel')}
            </span>
            <input
              type="text"
              value={draft.areaName}
              onChange={(e) => updateDraft({ areaName: e.target.value })}
              placeholder={t('reportFlow.location.areaPlaceholder')}
              className="input-solid mt-1 w-full px-3 py-2.5 text-base"
            />
          </label>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/report/photo')}
              className="min-h-[44px] px-3 text-sm font-medium text-[var(--ink-soft)] hover:text-[var(--ink)]"
            >
              {t('reportFlow.back')}
            </button>
            <button
              type="button"
              onClick={handleContinueFromLocation}
              className="min-h-[44px] rounded-[var(--radius-ctrl)] bg-[var(--lagoon)] px-5 py-2.5 text-sm font-semibold text-[var(--on-lagoon)] hover:bg-[var(--lagoon-hover)]"
            >
              {t('reportFlow.continue')}
            </button>
          </div>
        </Glass2>
      )}

      {/* Step 3: Details */}
      {currentStep === 'details' && (
        <Glass2 className="p-5 sm:p-6">
          <form onSubmit={handleSubmit(onSubmitDetails)} className="space-y-4" noValidate>
            <h1 className="text-xl font-semibold text-[var(--ink)]">
              {t('reportFlow.details.heading')}
            </h1>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-[var(--ink)]">
                {t('reportFlow.details.categoryLabel')}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setValue('category', cat, { shouldValidate: true })}
                    className={`min-h-[44px] rounded-[var(--radius-ctrl)] border px-3 py-2 text-left text-sm font-medium transition-colors ${
                      watchedCategory === cat
                        ? 'border-[var(--lagoon)] bg-[var(--shallows-soft)] text-[var(--ink)]'
                        : 'border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink-soft)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {t(`categories.${cat}`)}
                  </button>
                ))}
              </div>
              {errors.category && (
                <p className="text-xs text-[var(--high-text)]" role="alert">
                  {t('reportFlow.details.categoryError')}
                </p>
              )}
            </fieldset>

            <label className="block">
              <span className="text-sm font-medium text-[var(--ink)]">
                {t('reportFlow.details.descriptionLabel')}
              </span>
              <textarea
                rows={4}
                {...register('description', {
                  onChange: (e) => updateDraft({ description: e.target.value }),
                })}
                placeholder={t('reportFlow.details.descriptionPlaceholder')}
                className="input-solid mt-1 w-full px-3 py-2.5 text-base"
                aria-invalid={Boolean(errors.description)}
              />
              {errors.description && (
                <p className="mt-1 text-xs text-[var(--high-text)]" role="alert">
                  {t('reportFlow.details.descriptionError')}
                </p>
              )}
            </label>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/report/location')}
                className="min-h-[44px] px-3 text-sm font-medium text-[var(--ink-soft)] hover:text-[var(--ink)]"
              >
                {t('reportFlow.back')}
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-[var(--radius-ctrl)] bg-[var(--lagoon)] px-5 py-2.5 text-sm font-semibold text-[var(--on-lagoon)] hover:bg-[var(--lagoon-hover)]"
              >
                {t('reportFlow.continue')}
              </button>
            </div>
          </form>
        </Glass2>
      )}

      {/* Step 4: Review */}
      {currentStep === 'review' && (
        <Glass2 className="p-5 sm:p-6 space-y-4">
          <h1 className="text-xl font-semibold text-[var(--ink)]">
            {t('reportFlow.review.heading')}
          </h1>

          <Glass1 className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--ink-soft)]">
                {t('reportFlow.review.categoryLabel')}
              </span>
              <CategoryBadge category={draft.category} />
            </div>

            {draft.photoUrl ? (
              <img
                src={draft.photoUrl}
                alt="Report preview"
                className="h-44 w-full rounded-[var(--radius-card)] object-cover border border-[var(--line)]"
              />
            ) : (
              <p className="text-xs text-[var(--ink-soft)]">
                {t('citizen.partialPhoto')}
              </p>
            )}

            <div>
              <div className="text-xs text-[var(--ink-soft)]">
                {t('reportFlow.review.locationLabel')}
              </div>
              <div className="text-sm font-medium text-[var(--ink)]">
                {draft.areaName || 'Dhaka'}{' '}
                {draft.location &&
                  `(${draft.location.lat.toFixed(4)}, ${draft.location.lng.toFixed(4)})`}
              </div>
            </div>

            <div>
              <div className="text-xs text-[var(--ink-soft)]">
                {t('reportFlow.review.descriptionLabel')}
              </div>
              <p className="text-sm text-[var(--ink)] max-w-[70ch]">
                {draft.description}
              </p>
            </div>
          </Glass1>

          <p className="text-xs text-[var(--ink-soft)]">
            {t('reportFlow.review.privacyNote')}
          </p>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/report/details')}
              className="min-h-[44px] px-3 text-sm font-medium text-[var(--ink-soft)] hover:text-[var(--ink)]"
            >
              {t('reportFlow.back')}
            </button>
            <div className="relative">
              {rippling && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[var(--radius-ctrl)] border-2 border-[var(--lagoon)] submit-ripple"
                />
              )}
              <button
                type="button"
                disabled={createMutation.isPending}
                onClick={() => void handleSendReport()}
                className="relative inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-ctrl)] bg-[var(--lagoon)] px-5 py-2.5 text-sm font-semibold text-[var(--on-lagoon)] hover:bg-[var(--lagoon-hover)] disabled:opacity-60"
              >
                <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  {createMutation.isPending
                    ? t('reportFlow.sending')
                    : t('reportFlow.sendReport')}
                </span>
              </button>
            </div>
          </div>
        </Glass2>
      )}
    </main>
  );
}

