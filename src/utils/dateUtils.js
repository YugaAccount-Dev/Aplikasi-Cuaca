export function formatLocalTime(iso, timezone, options = {}) {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: 'numeric',
    minute: '2-digit',
    ...options,
  }).format(new Date(iso))
}

export function formatLocalDate(iso, timezone, options = {}) {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    ...options,
  }).format(new Date(iso))
}
