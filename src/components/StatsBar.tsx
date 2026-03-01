'use client'
import type { Market, CorrelationResult } from '@/lib/types'
import { Activity, Newspaper, GitBranch, AlertCircle } from 'lucide-react'

interface StatsBarProps {
  markets: Market[]
  correlations: CorrelationResult[]
  newsCount: number
  alertCount: number
}

export default function StatsBar({ markets, correlations, newsCount, alertCount }: StatsBarProps) {
  const polyCount = markets.filter(m => m.platform === 'polymarket').length
  const kalshiCount = markets.filter(m => m.platform === 'kalshi').length
  const opinionCount = markets.filter(m => m.platform === 'opinion').length
  const avgCorrelation = correlations.length > 0
    ? correlations.reduce((s, c) => s + c.correlationScore, 0) / correlations.length
    : 0

  const stats = [
    {
      icon: Activity,
      label: 'Markets',
      value: markets.length,
      detail: `${polyCount} Poly · ${kalshiCount} Kalshi · ${opinionCount} Opinion`,
      color: 'text-aurora-teal',
    },
    {
      icon: Newspaper,
      label: 'News',
      value: newsCount,
      detail: 'Live RSS feeds',
      color: 'text-aurora-blue',
    },
    {
      icon: GitBranch,
      label: 'Correlations',
      value: correlations.length,
      detail: `Avg: ${avgCorrelation.toFixed(2)}`,
      color: 'text-aurora-purple',
    },
    {
      icon: AlertCircle,
      label: 'Alerts',
      value: alertCount,
      detail: 'Active alerts',
      color: 'text-red-400',
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map(stat => (
        <div key={stat.label} className="glass-card p-3">
          <div className="flex items-center gap-2 mb-1">
            <stat.icon className={`w-4 h-4 ${stat.color}`} />
            <span className="text-xs text-text-muted">{stat.label}</span>
          </div>
          <div className="text-xl font-bold text-text-primary">{stat.value}</div>
          <div className="text-xs text-text-muted mt-0.5">{stat.detail}</div>
        </div>
      ))}
    </div>
  )
}
