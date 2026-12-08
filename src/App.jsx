import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import {
  Cloud, Compass, Droplets, Gauge, Heart, LocateFixed, MapPin,
  Moon, Search, Sun, Sunrise, Sunset, Thermometer, Wind, X,
} from 'lucide-react'
import { searchCities } from './services/geocodingApi'
import { getWeather } from './services/weatherApi'
import { useLocalStorage } from './hooks/useLocalStorage'
import { getWeatherInfo } from './utils/weatherCodes'
import { formatSpeed, formatTemperature, formatVisibility } from './utils/weatherUtils'
import './App.css'

const TemperatureChart = lazy(() => import('./components/TemperatureChart.jsx'))
const DEFAULT_LOCATION = { name: 'Jakarta', admin1: 'Jakarta', country: 'Indonesia', latitude: -6.2088, longitude: 106.8456 }

function rawTimeLabel(value) {
  if (!value) return '—'
  const time = value.includes('T') ? value.split('T')[1] : value
  const [hour, minute] = time.split(':')
  const date = new Date(2000, 0, 1, Number(hour), Number(minute))
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(date)
}

function rawDateLabel(value, weekday = true) {
  if (!value) return '—'
  const date = new Date(`${value}T12:00:00`)
  return new Intl.DateTimeFormat('en-US', weekday
    ? { weekday: 'short', month: 'short', day: 'numeric' }
    : { month: 'short', day: 'numeric' }).format(date)
}

function hourLabel(value) {
  if (!value) return '—'
  const [hour] = value.split('T')[1].split(':')
  const date = new Date(2000, 0, 1, Number(hour))
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric' }).format(date)
}

function LoadingScreen() {
  return (
    <main className="loading-grid" aria-label="Loading weather">
      <div className="skeleton hero-skeleton" />
      <div className="skeleton details-skeleton" />
      <div className="skeleton forecast-skeleton" />
    </main>
  )
}

function App() {
  const [unit, setUnit] = useLocalStorage('weatherly-unit', 'C')
  const [theme, setTheme] = useLocalStorage('weatherly-theme', 'light')
  const [favorites, setFavorites] = useLocalStorage('weatherly-favorites', [])
  const [recent, setRecent] = useLocalStorage('weatherly-recent', [])
  const [location, setLocation] = useState(DEFAULT_LOCATION)
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [activeSuggestion, setActiveSuggestion] = useState(-1)
  const [geoMessage, setGeoMessage] = useState('')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    getWeather(location, controller.signal).then((data) => {
      if (active) setWeather(data)
    }).catch((reason) => {
      if (active && reason.name !== 'AbortError') setError(reason.message || 'Unable to load weather data.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => {
      active = false
      controller.abort()
    }
  }, [location])

  useEffect(() => {
    if (!query.trim()) {
      return
    }
    const controller = new AbortController()
    const timeout = window.setTimeout(async () => {
      try {
        const results = await searchCities(query.trim(), controller.signal)
        setSuggestions(results)
        setSearchError('')
        setActiveSuggestion(-1)
      } catch (reason) {
        if (reason.name !== 'AbortError') {
          setSuggestions([])
          setSearchError('City search is unavailable. Check your connection and try again.')
        }
      } finally {
        if (!controller.signal.aborted) setSearchLoading(false)
      }
    }, 350)
    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [query])

  const chooseLocation = (place, addToRecent = true) => {
    setLoading(true)
    setError('')
    const normalized = {
      name: place.name,
      admin1: place.admin1,
      country: place.country,
      latitude: place.latitude,
      longitude: place.longitude,
    }
    setLocation(normalized)
    setQuery('')
    setSuggestions([])
    setSearchError('')
    setSearchLoading(false)
    if (addToRecent) {
      setRecent((items) => [
        normalized,
        ...items.filter((item) => item.latitude !== normalized.latitude || item.longitude !== normalized.longitude),
      ].slice(0, 8))
    }
  }

  const useGeolocation = () => {
    setGeoMessage('')
    if (!navigator.geolocation) {
      setGeoMessage('Location services are unavailable. Search for a city instead.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        chooseLocation({ name: 'My Location', admin1: '', country: '', latitude, longitude }, false)
        setGeoMessage('Using your current location.')
      },
      (reason) => {
        const messages = {
          1: 'Location permission was denied. You can still search for a city.',
          2: 'Your location is unavailable.',
          3: 'The location request timed out.',
        }
        setGeoMessage(messages[reason.code] || 'Unable to access your location.')
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    )
  }

  const toggleFavorite = () => {
    const exists = favorites.some((item) => item.latitude === location.latitude && item.longitude === location.longitude)
    setFavorites((items) => exists
      ? items.filter((item) => item.latitude !== location.latitude || item.longitude !== location.longitude)
      : [...items, location])
  }

  const current = weather?.current
  const weatherInfo = getWeatherInfo(current?.weather_code)
  const CurrentWeatherIcon = weatherInfo.Icon
  const isFavorite = favorites.some((item) => item.latitude === location.latitude && item.longitude === location.longitude)
  const atmosphere = useMemo(() => {
    if (!current) return 'clear'
    if (!current.is_day) return 'night'
    if (['rain', 'storm', 'snow', 'fog'].includes(weatherInfo.kind)) return weatherInfo.kind
    if (weatherInfo.kind === 'clear') return 'sunny'
    return weatherInfo.kind
  }, [current, weatherInfo.kind])

  const hourly = useMemo(() => {
    if (!weather?.hourly) return []
    let start = 0
    if (current?.time) {
      const passedIndices = weather.hourly.time
        .map((time, index) => time <= current.time ? index : -1)
        .filter((index) => index >= 0)
      start = passedIndices.at(-1) ?? 0
    }
    return weather.hourly.time.slice(start, start + 24).map((time, offset) => ({
      time,
      label: offset === 0 ? 'Now' : hourLabel(time),
      temperature: weather.hourly.temperature_2m[start + offset],
      code: weather.hourly.weather_code[start + offset],
      probability: weather.hourly.precipitation_probability?.[start + offset],
      visibility: weather.hourly.visibility?.[start + offset],
    }))
  }, [weather, current])

  const chartData = hourly.map((item) => ({
    time: item.label,
    temperature: item.temperature == null ? null : unit === 'F' ? (item.temperature * 9 / 5) + 32 : item.temperature,
  }))

  const retry = () => {
    setLoading(true)
    setError('')
    setLocation((place) => ({ ...place }))
  }

  return (
    <div className={`app atmosphere-${atmosphere} ${theme === 'dark' ? 'theme-dark' : ''}`}>
      <div className="atmosphere" aria-hidden="true">
        <span className="sun-orb" /><span className="moon-orb" />
        <span className="cloud cloud-one" /><span className="cloud cloud-two" />
        <span className="rain-field" /><span className="stars" />
      </div>

      <header className="header">
        <div className="brand"><span className="brand-mark"><Sun size={20} /></span><span>Weatherly</span></div>
        <div className="search-wrap">
          <Search size={18} aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => {
              const value = event.target.value
              setQuery(value)
              setSearchLoading(Boolean(value.trim()))
              setSearchError('')
              setActiveSuggestion(-1)
              if (!value.trim()) {
                setSuggestions([])
                setSearchLoading(false)
              }
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown' && suggestions.length) {
                event.preventDefault()
                setActiveSuggestion((index) => (index + 1) % suggestions.length)
              } else if (event.key === 'ArrowUp' && suggestions.length) {
                event.preventDefault()
                setActiveSuggestion((index) => (index <= 0 ? suggestions.length - 1 : index - 1))
              } else if (event.key === 'Enter' && suggestions[activeSuggestion]) {
                event.preventDefault()
                chooseLocation(suggestions[activeSuggestion])
              } else if (event.key === 'Escape') {
                setQuery('')
                setSuggestions([])
                setSearchLoading(false)
              }
            }}
            placeholder="Search city"
            aria-label="Search city"
            role="combobox"
            aria-expanded={Boolean(query)}
            aria-autocomplete="list"
            aria-controls="city-suggestions"
            aria-activedescendant={activeSuggestion >= 0 ? `city-suggestion-${activeSuggestion}` : undefined}
          />
          {query && <button className="icon-button search-clear" onClick={() => setQuery('')} aria-label="Clear search"><X size={16} /></button>}
          {(query.trim() || searchLoading) && (
            <div className="suggestions" id="city-suggestions" role="listbox">
              {searchLoading ? <div className="suggestion-message">Searching…</div> :
                searchError ? <div className="suggestion-message" role="alert">{searchError}</div> :
                suggestions.length ? suggestions.map((item, index) => (
                  <button
                    key={`${item.latitude}-${item.longitude}`}
                    id={`city-suggestion-${index}`}
                    className={index === activeSuggestion ? 'active' : ''}
                    onClick={() => chooseLocation(item)}
                    role="option"
                    aria-selected={index === activeSuggestion}
                  >
                    <MapPin size={16} /><span><strong>{item.name}</strong><small>{[item.admin1, item.country].filter(Boolean).join(', ')}</small></span>
                  </button>
                )) : <div className="suggestion-message">No matching cities found.</div>}
            </div>
          )}
        </div>
        <nav className="header-actions" aria-label="Weather controls">
          <button className="icon-button" onClick={useGeolocation} aria-label="Use current location" title="Use current location"><LocateFixed size={19} /></button>
          <button className="unit-toggle" onClick={() => setUnit(unit === 'C' ? 'F' : 'C')} aria-label={`Switch to degrees ${unit === 'C' ? 'Fahrenheit' : 'Celsius'}`}><strong>{unit === 'C' ? '°C' : '°F'}</strong></button>
          <button className="icon-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}>
            {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
          </button>
        </nav>
      </header>

      {geoMessage && <div className="geo-message" role="status">{geoMessage}<button onClick={() => setGeoMessage('')} aria-label="Dismiss"><X size={14} /></button></div>}

      {loading ? <LoadingScreen /> : error ? (
        <main className="error-state"><Cloud size={44} /><h1>Weather is temporarily unavailable</h1><p>{error}</p><button className="primary-button" onClick={retry}>Try again</button></main>
      ) : (
        <main className="dashboard">
          <section className="current-card glass">
            <div className="current-heading">
              <div>
                <div className="location-line"><MapPin size={17} /><h1>{location.name}</h1></div>
                <p>{[location.admin1, location.country].filter(Boolean).join(', ')}</p>
                {current?.time && <time>{rawDateLabel(current.time.slice(0, 10))} · {rawTimeLabel(current.time)}</time>}
              </div>
              <button className={`favorite-button ${isFavorite ? 'active' : ''}`} onClick={toggleFavorite} aria-label={isFavorite ? 'Remove favorite city' : 'Add favorite city'}>
                <Heart size={20} fill={isFavorite ? 'currentColor' : 'none'} />
              </button>
            </div>
            <div className="current-main">
              <div className="temperature-block">
                <div className="temperature">{formatTemperature(current?.temperature_2m, unit)}</div>
                <div className="condition">{weatherInfo.label}</div>
                <p>Feels like {formatTemperature(current?.apparent_temperature, unit)}</p>
              </div>
              <div className="hero-weather-icon"><CurrentWeatherIcon size={112} strokeWidth={1.25} /></div>
            </div>
            <div className="sun-times">
              <div><Sunrise size={18} /><span><small>Sunrise</small><strong>{rawTimeLabel(weather.daily.sunrise?.[0])}</strong></span></div>
              <div><Sunset size={18} /><span><small>Sunset</small><strong>{rawTimeLabel(weather.daily.sunset?.[0])}</strong></span></div>
            </div>
          </section>

          <section className="details-grid" aria-label="Weather details">
            {[
              [Thermometer, 'Feels like', formatTemperature(current?.apparent_temperature, unit)],
              [Droplets, 'Humidity', current?.relative_humidity_2m == null ? '—' : `${current.relative_humidity_2m}%`],
              [Wind, 'Wind', formatSpeed(current?.wind_speed_10m, unit)],
              [Compass, 'Wind direction', current?.wind_direction_10m == null ? '—' : `${Math.round(current.wind_direction_10m)}°`],
              [Gauge, 'Pressure', current?.pressure_msl == null ? '—' : `${Math.round(current.pressure_msl)} hPa`],
              [Cloud, 'Visibility', formatVisibility(hourly[0]?.visibility)],
              [Sun, 'UV index', weather.hourly.uv_index?.[hourly[0] ? weather.hourly.time.indexOf(hourly[0].time) : 0] ?? '—'],
            ].map(([Icon, label, value]) => (
              <article className="detail-card glass" key={label}><Icon size={20} /><div><span>{label}</span><strong>{value}</strong></div></article>
            ))}
          </section>

          <section className="section-card hourly-section glass">
            <div className="section-title"><div><span>Forecast</span><h2>Next 24 hours</h2></div></div>
            <div className="hourly-list">
              {hourly.map((item, index) => {
                const Info = getWeatherInfo(item.code)
                return (
                  <article className={`hour-card ${index === 0 ? 'now' : ''}`} key={item.time}>
                    <time>{item.label}</time>
                    <Info.Icon size={26} />
                    <strong>{formatTemperature(item.temperature, unit)}</strong>
                    {item.probability != null && item.probability > 20 && <small>{item.probability}% rain</small>}
                  </article>
                )
              })}
            </div>
          </section>

          <section className="lower-grid">
            <article className="section-card glass">
              <div className="section-title"><div><span>Overview</span><h2>7-day forecast</h2></div></div>
              <div className="weekly-list">
                {weather.daily.time.map((date, index) => {
                  const Info = getWeatherInfo(weather.daily.weather_code[index])
                  return (
                    <div className="day-row" key={date}>
                      <div className="day-name"><strong>{index === 0 ? 'Today' : rawDateLabel(date).split(',')[0]}</strong><small>{rawDateLabel(date, false)}</small></div>
                      <Info.Icon size={24} />
                      <span className="day-condition">{Info.label}</span>
                      <div className="day-temperatures"><strong>{formatTemperature(weather.daily.temperature_2m_max[index], unit)}</strong><span>{formatTemperature(weather.daily.temperature_2m_min[index], unit)}</span></div>
                    </div>
                  )
                })}
              </div>
            </article>

            <article className="section-card chart-card glass">
              <div className="section-title"><div><span>Temperature</span><h2>24-hour trend</h2></div></div>
              <div className="chart-wrap">
                <Suspense fallback={<div className="chart-loading">Loading chart…</div>}>
                  <TemperatureChart data={chartData} unit={unit} />
                </Suspense>
              </div>
            </article>
          </section>

          <section className="saved-grid">
            {[
              ['Recent searches', recent, (item) => chooseLocation(item)],
              ['Favorite cities', favorites, (item) => chooseLocation(item)],
            ].map(([title, items, select]) => (
              <article className="saved-card glass" key={title}>
                <div className="saved-heading"><h2>{title}</h2>{title === 'Recent searches' && items.length > 0 && <button onClick={() => setRecent([])}>Clear</button>}</div>
                {items.length ? <div className="city-chips">{items.map((item) => <button key={`${item.latitude}-${item.longitude}`} onClick={() => select(item)}><MapPin size={14} />{item.name}</button>)}</div> :
                  <p className="empty-copy">{title === 'Recent searches' ? 'Search history is empty.' : 'No favorite cities yet.'}</p>}
              </article>
            ))}
          </section>
        </main>
      )}
    </div>
  )
}

export default App
