import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, Sun, CloudSun } from 'lucide-react'

export function getWeatherInfo(code) {
  if (code === 0) return { label: 'Clear sky', kind: 'clear', Icon: Sun }
  if ([1, 2].includes(code)) return { label: code === 1 ? 'Mainly clear' : 'Partly cloudy', kind: code === 1 ? 'clear' : 'cloudy', Icon: CloudSun }
  if (code === 3) return { label: 'Overcast', kind: 'overcast', Icon: Cloud }
  if ([45, 48].includes(code)) return { label: 'Fog', kind: 'fog', Icon: CloudFog }
  if (code >= 51 && code <= 57) return { label: 'Drizzle', kind: 'rain', Icon: CloudRain }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { label: code >= 80 ? 'Rain showers' : 'Rain', kind: 'rain', Icon: CloudRain }
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return { label: code >= 85 ? 'Snow showers' : 'Snow', kind: 'snow', Icon: CloudSnow }
  if (code >= 95) return { label: 'Thunderstorm', kind: 'storm', Icon: CloudLightning }
  return { label: 'Mixed conditions', kind: 'cloudy', Icon: Cloud }
}
