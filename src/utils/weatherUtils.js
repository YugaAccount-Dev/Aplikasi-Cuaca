export function celsiusToFahrenheit(value) {
  return value == null ? null : (value * 9 / 5) + 32
}

export function formatTemperature(value, unit) {
  if (value == null || Number.isNaN(value)) return '—'
  const converted = unit === 'F' ? celsiusToFahrenheit(value) : value
  return `${Math.round(converted)}°`
}

export function formatSpeed(value, unit) {
  if (value == null) return '—'
  return unit === 'F' ? `${Math.round(value * 0.621371)} mph` : `${Math.round(value)} km/h`
}

export function formatVisibility(value) {
  return value == null ? '—' : `${(value / 1000).toFixed(1)} km`
}
