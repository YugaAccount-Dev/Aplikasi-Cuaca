const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast'

export async function getWeather(location, signal) {
  const params = new URLSearchParams({
    latitude: location.latitude,
    longitude: location.longitude,
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m',
    hourly: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,visibility,uv_index',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,wind_speed_10m_max',
    timezone: 'auto',
    forecast_days: '7',
  })

  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), 12000)
  const abortRequest = () => controller.abort()
  signal?.addEventListener('abort', abortRequest, { once: true })
  if (signal?.aborted) controller.abort()

  let response
  try {
    response = await fetch(`${WEATHER_URL}?${params}`, { signal: controller.signal })
  } catch (reason) {
    if (signal?.aborted) throw reason
    if (reason.name === 'AbortError') throw new Error('The weather request timed out. Please try again.')
    throw reason
  } finally {
    window.clearTimeout(timeoutId)
    signal?.removeEventListener('abort', abortRequest)
  }
  if (!response.ok) throw new Error(`Weather service returned ${response.status}`)
  const data = await response.json()
  const hasForecastArrays = Array.isArray(data?.hourly?.time)
    && Array.isArray(data?.hourly?.temperature_2m)
    && Array.isArray(data?.hourly?.weather_code)
    && Array.isArray(data?.daily?.time)
    && Array.isArray(data?.daily?.weather_code)
    && Array.isArray(data?.daily?.temperature_2m_max)
    && Array.isArray(data?.daily?.temperature_2m_min)

  if (!data?.current || !hasForecastArrays) {
    throw new Error('Incomplete weather information received')
  }
  return data
}
