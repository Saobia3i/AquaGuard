export function formatNumber(value: number, lang: 'en' | 'bn'): string {
  return new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US').format(value);
}

export function formatAbsoluteDate(iso: string, lang: 'en' | 'bn'): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatRelativeDate(iso: string, lang: 'en' | 'bn'): string {
  const date = new Date(iso);
  const diffMs = date.getTime() - Date.now();
  const absSec = Math.abs(diffMs) / 1000;

  const rtf = new Intl.RelativeTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
    numeric: 'auto',
  });

  if (absSec < 60) {
    return rtf.format(Math.round(diffMs / 1000), 'second');
  }
  const absMin = absSec / 60;
  if (absMin < 60) {
    return rtf.format(Math.round(diffMs / 60_000), 'minute');
  }
  const absHours = absMin / 60;
  if (absHours < 24) {
    return rtf.format(Math.round(diffMs / 3_600_000), 'hour');
  }
  const absDays = absHours / 24;
  if (absDays < 30) {
    return rtf.format(Math.round(diffMs / 86_400_000), 'day');
  }
  return formatAbsoluteDate(iso, lang);
}

