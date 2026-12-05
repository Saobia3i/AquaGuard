import { Monitor, Moon, RotateCcw, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppStore, type ThemeMode } from '../../app/store';
import logoUrl from '../../assets/AquaGuard AI Water Shield.png';
import { useResetDemoMutation } from '../../lib/queries';
import type { Role } from '../../lib/types';
import { Glass3 } from '../glass/Glass';
import { SampleDataPill } from './Pills';

export function AppHeader() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { role, setRole, theme, setTheme } = useAppStore();
  const resetMutation = useResetDemoMutation();

  const isAuthorityRoute = location.pathname.startsWith('/authority');

  const handleRoleChange = (nextRole: Role) => {
    setRole(nextRole);
    if (nextRole === 'citizen' && isAuthorityRoute) {
      navigate('/');
    } else if (nextRole !== 'citizen' && !isAuthorityRoute) {
      navigate('/authority');
    }
  };

  const toggleLanguage = () => {
    const next = i18n.language === 'bn' ? 'en' : 'bn';
    void i18n.changeLanguage(next);
  };

  const cycleTheme = () => {
    const order: ThemeMode[] = ['system', 'light', 'dark'];
    const idx = order.indexOf(theme);
    setTheme(order[(idx + 1) % order.length]!);
  };

  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;

  return (
    <header className="sticky top-0 z-[var(--z-dock)] px-3 pt-3 sm:px-5">
      <Glass3
        refract
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 rounded-[var(--radius-card)] px-3 py-2 sm:px-4"
      >
        <div className="flex items-center gap-2.5">
          <Link
            to={role === 'citizen' ? '/' : '/authority'}
            className="flex items-center gap-2 rounded-[var(--radius-ctrl)] pr-1 focus-visible:outline-2"
          >
            <img
              src={logoUrl}
              alt={t('app.name')}
              className="h-9 w-9 rounded-[10px] object-contain bg-[var(--foam)] p-0.5 border border-[var(--line)]"
            />
            <div className="leading-tight">
              <span className="font-[var(--font-display)] text-base font-semibold text-[var(--ink)]">
                {t('app.name')}
              </span>
              <span className="hidden md:block text-xs text-[var(--ink-soft)]">
                {t('app.tagline')}
              </span>
            </div>
          </Link>
          <SampleDataPill />
        </div>

        <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2" aria-label="Primary controls">
          {/* Citizen / Authority quick links */}
          {role === 'citizen' ? (
            <div className="hidden sm:flex items-center gap-1">
              <Link
                to="/"
                className={`min-h-[38px] inline-flex items-center rounded-[var(--radius-ctrl)] px-3 text-sm font-medium transition-colors ${
                  location.pathname === '/'
                    ? 'bg-[var(--shallows-soft)] text-[var(--ink)]'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {t('app.nav.home')}
              </Link>
              <Link
                to="/my-reports"
                className={`min-h-[38px] inline-flex items-center rounded-[var(--radius-ctrl)] px-3 text-sm font-medium transition-colors ${
                  location.pathname.startsWith('/my-reports')
                    ? 'bg-[var(--shallows-soft)] text-[var(--ink)]'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {t('app.nav.myReports')}
              </Link>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1">
              <Link
                to="/authority"
                className={`min-h-[38px] inline-flex items-center rounded-[var(--radius-ctrl)] px-3 text-sm font-medium transition-colors ${
                  location.pathname === '/authority'
                    ? 'bg-[var(--shallows-soft)] text-[var(--ink)]'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {t('app.nav.queue')}
              </Link>
              <Link
                to="/authority/hotspots"
                className={`min-h-[38px] inline-flex items-center rounded-[var(--radius-ctrl)] px-3 text-sm font-medium transition-colors ${
                  location.pathname === '/authority/hotspots'
                    ? 'bg-[var(--shallows-soft)] text-[var(--ink)]'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {t('app.nav.hotspots')}
              </Link>
            </div>
          )}

          {/* Demo Role Switcher */}
          <label className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-soft)]">
            <span className="hidden lg:inline">{t('app.roleLabel')}:</span>
            <select
              aria-label={t('app.roleLabel')}
              value={role}
              onChange={(e) => handleRoleChange(e.target.value as Role)}
              className="input-solid min-h-[38px] rounded-[var(--radius-ctrl)] px-2.5 py-1 text-xs font-medium"
            >
              <option value="citizen">{t('app.roles.citizen')}</option>
              <option value="operator">{t('app.roles.operator')}</option>
              <option value="admin">{t('app.roles.admin')}</option>
            </select>
          </label>

          {/* Language toggle */}
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Switch language"
            className="min-h-[38px] min-w-[44px] rounded-[var(--radius-ctrl)] border border-[var(--line)] bg-[var(--surface-solid)] px-2.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--lagoon)]"
          >
            {i18n.language === 'bn' ? t('app.language.en') : t('app.language.bn')}
          </button>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={cycleTheme}
            title={`${t('app.theme.label')}: ${t(`app.theme.${theme}`)}`}
            aria-label={`${t('app.theme.label')}: ${t(`app.theme.${theme}`)}`}
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[var(--radius-ctrl)] border border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink)] hover:border-[var(--lagoon)]"
          >
            <ThemeIcon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>

          {/* Reset sample data */}
          <button
            type="button"
            onClick={() => resetMutation.mutate()}
            disabled={resetMutation.isPending}
            title={t('app.resetDemo')}
            aria-label={t('app.resetDemo')}
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[var(--radius-ctrl)] border border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink-soft)] hover:text-[var(--ink)] hover:border-[var(--lagoon)]"
          >
            <RotateCcw
              className={`h-4 w-4 ${resetMutation.isPending ? 'animate-spin' : ''}`}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>
        </nav>
      </Glass3>
    </header>
  );
}

