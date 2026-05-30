export type Platform = 'polymarket' | 'kalshi'

export interface Market {
  id: string
  title: string
  probability: number
  volume: number
  volume24h: number
  liquidity: number
  platform: Platform
  collateralCurrency?: 'pUSD' | 'USD'
  category: string
  imageUrl?: string
  url: string
  endDate?: string
  active: boolean
}

export interface NewsItem {
  id: string
  title: string
  description: string
  url: string
  source: string
  publishedAt: string
  category?: string
}

export interface SentimentResult {
  score: number        // -5 to +5 normalized
  comparative: number  // score / word count
  positive: string[]
  negative: string[]
  label: 'positive' | 'negative' | 'neutral'
}

export interface CorrelationResult {
  newsId: string
  marketId: string
  platform: Platform
  sentimentScore: number
  probDelta: number
  correlationScore: number
  newsTitle: string
  marketTitle: string
  timestamp: number
}

export interface Alert {
  id: string
  type: 'sentiment_drop' | 'sentiment_surge' | 'high_correlation'
  platform: Platform
  marketTitle: string
  newsTitle: string
  sentimentScore: number
  probDelta: number
  correlationScore: number
  timestamp: number
  read: boolean
}

export interface ThresholdConfig {
  sentimentThreshold: number   // e.g., -0.5
  probDeltaThreshold: number   // e.g., 5 (percent)
  correlationThreshold: number // e.g., 0.5
  enableNotifications: boolean
  enabledPlatforms: Platform[]
  probRangeMin: number         // e.g., 0.30
  probRangeMax: number         // e.g., 0.60
}

export interface PriceSnapshot {
  marketId: string
  platform: Platform
  price: number
  timestamp: number
}

export interface PolymarketTag {
  label: string
}

export interface PolymarketEvent {
  title?: string
  slug?: string
  image?: string
  endDate?: string
  volume_24hr?: string | number
  volume24hr?: string | number
  tags?: PolymarketTag[]
  markets?: PolymarketRawMarket[]
}

export interface PolymarketRawMarket extends Record<string, unknown> {
  id?: string
  conditionId?: string
  question?: string
  groupItemTitle?: string
  outcomePrices?: string
  bestBid?: number
  bestAsk?: number
  volume?: string | number
  volumeNum?: string | number
  volume_24hr?: string | number
  liquidity?: string | number
  liquidityNum?: string | number
  active?: boolean
  closed?: boolean
  image?: string
  endDate?: string
}

export const POLYMARKET_API_ENDPOINTS = {
  gamma: 'https://gamma-api.polymarket.com',
  data: 'https://data-api.polymarket.com',
  clob: 'https://clob.polymarket.com',
} as const

export const POLYMARKET_COLLATERAL_CURRENCY = 'pUSD'

export const REAL_TRADING_ENABLED = false

export const POLYMARKET_TRADING_CONFIG = {
  enabled: REAL_TRADING_ENABLED,
  mode: 'disabled-read-only-viewer',
  collateralCurrency: POLYMARKET_COLLATERAL_CURRENCY,
  clobEndpoint: POLYMARKET_API_ENDPOINTS.clob,
} as const
