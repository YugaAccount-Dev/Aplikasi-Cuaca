const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'

export async function searchCities(query, signal) {
  const params = new URLSearchParams({ name: query, count: '8', language: 'en', format: 'json' })
  const response = await fetch(`${GEOCODING_URL}?${params}`, { signal })
  if (!response.ok) throw new Error(`Location search returned ${response.status}`)
  const data = await response.json()
  return Array.isArray(data.results) ? data.results : []
}
