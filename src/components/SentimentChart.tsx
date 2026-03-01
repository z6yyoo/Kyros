'use client'
import { useMemo } from 'react'
import type { CorrelationResult } from '@/lib/types'
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  ReferenceLine,
  Line,
  ComposedChart,
} from 'recharts'

interface SentimentChartProps {
  correlations: CorrelationResult[]
  platform?: string
}

const PLATFORM_COLORS: Record<string, string> = {
  polymarket: '#3b82f6',
  kalshi: '#a855f7',
  opinion: '#eab308',
}

function computeTrendLine(data: Array<{ sentiment: number; probDelta: number }>) {
  if (data.length < 2) return []
  const n = data.length
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0
  for (const d of data) {
    sumX += d.sentiment
    sumY += d.probDelta
    sumXY += d.sentiment * d.probDelta
    sumXX += d.sentiment * d.sentiment
  }
  const denom = n * sumXX - sumX * sumX
  if (Math.abs(denom) < 0.0001) return []
  const slope = (n * sumXY - sumX * sumY) / denom
  const intercept = (sumY - slope * sumX) / n
  return [
    { trendX: -1, trendY: slope * -1 + intercept },
    { trendX: 1, trendY: slope * 1 + intercept },
  ]
}

export default function SentimentChart({ correlations, platform }: SentimentChartProps) {
  const data = useMemo(() => {
    let filtered = correlations
    if (platform && platform !== 'all') {
      filtered = filtered.filter(c => c.platform === platform)
    }
    return filtered.slice(0, 50).map(c => ({
      sentiment: c.sentimentScore,
      probDelta: c.probDelta,
      correlation: c.correlationScore,
      name: c.marketTitle.length > 40 ? c.marketTitle.slice(0, 37) + '...' : c.marketTitle,
      newsTitle: c.newsTitle.length > 50 ? c.newsTitle.slice(0, 47) + '...' : c.newsTitle,
      platform: c.platform,
      prob: 0,
    }))
  }, [correlations, platform])

  const trendLine = useMemo(() => computeTrendLine(data), [data])

  if (data.length === 0) {
    return (
      <div className="glass-card p-6 flex items-center justify-center" style={{ height: 360 }}>
        <p className="text-text-muted text-sm">Waiting for correlation data...</p>
      </div>
    )
  }

  // Merge trend line into scatter data for ComposedChart
  const trendData = trendLine.length === 2 ? trendLine : []

  return (
    <div className="glass-card p-4" style={{ height: 360 }}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">
            Sentiment vs Probability Change
          </h3>
          <p className="text-xs text-text-muted mt-0.5">{data.length} data points · Bubble size = correlation strength</p>
        </div>
        <div className="flex items-center gap-3">
          {Object.entries(PLATFORM_COLORS).map(([p, color]) => (
            <div key={p} className="flex items-center gap-1">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-xs text-text-muted capitalize">{p}</span>
            </div>
          ))}
          {trendData.length > 0 && (
            <div className="flex items-center gap-1">
              <div className="w-4 h-[2px] bg-aurora-teal rounded" />
              <span className="text-xs text-text-muted">Trend</span>
            </div>
          )}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={296}>
        <ComposedChart margin={{ top: 10, right: 15, bottom: 25, left: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
          <ReferenceLine x={0} stroke="#2a3f6a" strokeDasharray="6 4" />
          <ReferenceLine y={0} stroke="#2a3f6a" strokeDasharray="6 4" />
          <XAxis
            dataKey="sentiment"
            name="Sentiment"
            type="number"
            domain={[-1, 1]}
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            label={{ value: 'Sentiment Score', position: 'bottom', fontSize: 11, fill: '#94a3b8', offset: 8 }}
            allowDuplicatedCategory={false}
          />
          <YAxis
            dataKey="probDelta"
            name="Prob Delta"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            label={{ value: 'Prob Change %', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#94a3b8' }}
          />
          <Tooltip
            contentStyle={{
              background: '#0f1729',
              border: '1px solid #2a3f6a',
              borderRadius: 10,
              fontSize: 12,
              color: '#f0f4ff',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              maxWidth: 320,
            }}
            content={({ payload }) => {
              if (!payload || payload.length === 0) return null
              const d = payload[0]?.payload
              if (!d?.name) return null
              return (
                <div style={{ background: '#0f1729', border: '1px solid #2a3f6a', borderRadius: 10, padding: '10px 12px', maxWidth: 300, boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#f0f4ff', marginBottom: 6 }}>{d.name}</div>
                  {d.newsTitle && (
                    <div style={{ fontSize: 10, color: '#94a3b8', marginBottom: 6, fontStyle: 'italic' }}>
                      News: {d.newsTitle}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 12, fontSize: 11 }}>
                    <span style={{ color: d.sentiment < 0 ? '#ef4444' : '#22c55e' }}>
                      Sentiment: {d.sentiment > 0 ? '+' : ''}{d.sentiment?.toFixed(3)}
                    </span>
                    <span style={{ color: '#94a3b8' }}>
                      Prob Δ: {d.probDelta > 0 ? '+' : ''}{d.probDelta?.toFixed(2)}%
                    </span>
                    <span style={{ color: '#f97316' }}>
                      Corr: {d.correlation?.toFixed(2)}
                    </span>
                  </div>
                  <div style={{ fontSize: 10, color: PLATFORM_COLORS[d.platform] || '#6b7280', marginTop: 4, textTransform: 'capitalize' }}>
                    {d.platform}
                  </div>
                </div>
              )
            }}
          />
          {/* Trend line */}
          {trendData.length > 0 && (
            <Line
              data={trendData}
              dataKey="trendY"
              type="linear"
              stroke="#14b8a6"
              strokeWidth={2}
              strokeDasharray="8 4"
              dot={false}
              legendType="none"
              xAxisId={0}
              yAxisId={0}
            />
          )}
          <Scatter data={data} fill="#3b82f6">
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={PLATFORM_COLORS[entry.platform] || '#6b7280'}
                fillOpacity={0.75}
                r={Math.max(5, entry.correlation * 14)}
              />
            ))}
          </Scatter>
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
