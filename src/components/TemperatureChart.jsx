import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

function TemperatureChart({ data, unit }) {
  const values = data.map((item) => item.temperature).filter(Number.isFinite)
  const min = values.length ? Math.floor(Math.min(...values) - 2) : 'auto'
  const max = values.length ? Math.ceil(Math.max(...values) + 2) : 'auto'

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}>
        <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} interval={3} />
        <YAxis
          domain={[min, max]}
          tick={{ fontSize: 11, fill: 'var(--muted)' }}
          axisLine={false}
          tickLine={false}
          unit={`°${unit}`}
        />
        <Tooltip
          formatter={(value) => [`${Math.round(value)}°${unit}`, 'Temperature']}
          contentStyle={{ borderRadius: 12, border: '1px solid var(--border)', background: 'var(--card)' }}
        />
        <Line type="monotone" dataKey="temperature" stroke="var(--accent-blue)" strokeWidth={3} dot={false} activeDot={{ r: 5 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}

export default TemperatureChart
