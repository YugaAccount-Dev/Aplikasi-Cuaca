# Weatherly

A polished, responsive weather dashboard built with React and Vite. Weatherly uses live Open-Meteo data for current conditions, hourly forecasts, seven-day forecasts, and temperature charts.

## Features

- City search with debounced geocoding suggestions
- Browser geolocation with permission and fallback messaging
- Celsius/Fahrenheit conversion
- Persistent light/dark theme
- Recent searches and favorite cities
- 24-hour forecast and interactive Recharts temperature chart
- Seven-day forecast, weather details, sunrise, and sunset
- Adaptive weather themes and lightweight atmospheric animations
- Loading, error, empty, and reduced-motion states

## Technology

- React 19
- Vite 8
- Tailwind CSS 4
- Recharts
- Lucide React
- Open-Meteo Forecast and Geocoding APIs

## Getting started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The application does not require an API key.

## Commands

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Project structure

```text
src/
├── components/
├── hooks/
├── services/
├── utils/
├── components/
│   └── TemperatureChart.jsx
├── App.jsx
├── App.css
└── index.css
```

The component structure is kept modular by separating API calls, storage hooks, weather code mapping, formatting utilities, and application presentation.

## APIs

- [Open-Meteo Forecast API](https://open-meteo.com/en/docs)
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)

## Deployment

Build with `npm run build`, then deploy the generated `dist` directory to a static host such as Vercel, Netlify, Cloudflare Pages, or GitHub Pages.

## Known limitations

- Geolocation provides coordinates and a "My Location" label; it does not perform reverse geocoding.
- Visibility may be unavailable for individual forecast entries.
- Open-Meteo availability and forecast data depend on its public service.
