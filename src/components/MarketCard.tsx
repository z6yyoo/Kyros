'use client'
import { useRef, useEffect, useState } from 'react'
import type { Market } from '@/lib/types'
import type { SentimentResult } from '@/lib/types'
import { formatPercent, formatVolume, getPlatformName } from '@/lib/utils'
import { TrendingUp, TrendingDown, Minus, ExternalLink } from 'lucide-react'

function CorrelationRing({ score }: { score: number }) {
  const radius = 16
  const circumference = 2 * Math.PI * radius
  const filled = circumference * Math.min(score, 1)
  const strokeColor = score > 0.6 ? '#f97316' : score > 0.3 ? '#eab308' : '#64748b'
  const bgColor = score > 0.6 ? 'rgba(249,115,22,0.15)' : score > 0.3 ? 'rgba(234,179,8,0.15)' : 'rgba(100,116,139,0.15)'
  const textColor = score > 0.6 ? '#fb923c' : score > 0.3 ? '#facc15' : '#94a3b8'

  return (
    <div className="relative" style={{ width: 42, height: 42 }} title={`Correlation: ${score.toFixed(2)}`}>
      <svg width="42" height="42" viewBox="0 0 42 42">
        <circle cx="21" cy="21" r={radius} fill={bgColor} stroke="#1e2d4a" strokeWidth="2" />
        <circle
          cx="21" cy="21" r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeDasharray={`${filled} ${circumference - filled}`}
          strokeDashoffset={circumference / 4}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.5s ease' }}
        />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center text-xs font-bold"
        style={{ color: textColor }}
      >
        {score.toFixed(2)}
      </span>
    </div>
  )
}

interface MarketCardProps {
  market: Market
  sentiment?: SentimentResult & { newsTitle?: string }
  correlationScore?: number
}

export default function MarketCard({ market, sentiment, correlationScore }: MarketCardProps) {
  const platformClass = `badge-${market.platform === 'polymarket' ? 'poly' : market.platform}`
  const probColor = market.probability > 0.5 ? 'text-aurora-green' : market.probability < 0.4 ? 'text-red-400' : 'text-text-primary'
  const prevProb = useRef(market.probability)
  const [flashClass, setFlashClass] = useState('')

  useEffect(() => {
    if (prevProb.current !== market.probability) {
      const nextFlashClass = market.probability > prevProb.current ? 'price-flash-up' : 'price-flash-down'
      prevProb.current = market.probability
      const startTimer = setTimeout(() => {
        setFlashClass(nextFlashClass)
      }, 0)
      const clearTimer = setTimeout(() => setFlashClass(''), 600)
      return () => {
        clearTimeout(startTimer)
        clearTimeout(clearTimer)
      }
    }
  }, [market.probability])

  return (
    <div className={`glass-card market-card-hover p-4 animate-fade-in ${correlationScore && correlationScore > 0.3 ? 'card-alert-glow' : ''}`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className={`${platformClass} px-2 py-0.5 rounded-full text-xs font-medium`}>
              {getPlatformName(market.platform)}
            </span>
            {market.collateralCurrency && (
              <span className="text-xs text-text-muted">{market.collateralCurrency}</span>
            )}
            {market.category !== 'General' && (
              <span className="text-xs text-text-muted">{market.category}</span>
            )}
          </div>
          <h3 className="text-sm font-medium text-text-primary line-clamp-2 leading-snug">
            {market.title}
          </h3>
        </div>
        <div className="text-right shrink-0">
          <div className={`text-xl font-bold ${probColor} ${flashClass}`} style={{ padding: '2px 6px' }} aria-live="polite">
            {formatPercent(market.probability)}
          </div>
          <div className="text-xs text-text-muted">probability</div>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs text-text-muted mb-3">
        <span>Vol: {formatVolume(market.volume)}</span>
        {market.volume24h > 0 && <span>24h: {formatVolume(market.volume24h)}</span>}
        {market.liquidity > 0 && <span>Liq: {formatVolume(market.liquidity)}</span>}
      </div>

      {sentiment && (
        <div className="border-t border-border-subtle pt-3 mt-1">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              {sentiment.label === 'negative' ? (
                <TrendingDown className="w-3.5 h-3.5 text-red-400" />
              ) : sentiment.label === 'positive' ? (
                <TrendingUp className="w-3.5 h-3.5 text-aurora-green" />
              ) : (
                <Minus className="w-3.5 h-3.5 text-text-muted" />
              )}
              <span className={`text-xs font-medium ${
                sentiment.label === 'negative' ? 'text-red-400' :
                sentiment.label === 'positive' ? 'text-aurora-green' :
                'text-text-muted'
              }`}>
                {sentiment.score > 0 ? '+' : ''}{sentiment.score.toFixed(2)} sentiment
              </span>
            </div>
            {correlationScore !== undefined && correlationScore > 0 && (
              <CorrelationRing score={correlationScore} />
            )}
          </div>
          {sentiment.newsTitle && (
            <p className="text-xs text-text-muted line-clamp-1 italic">
              Related: {sentiment.newsTitle}
            </p>
          )}
        </div>
      )}

      <a
        href={market.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1 text-xs text-aurora-blue mt-2 cursor-pointer hover:underline"
      >
        View on {getPlatformName(market.platform)} <ExternalLink className="w-3 h-3" />
      </a>
    </div>
  )
}
