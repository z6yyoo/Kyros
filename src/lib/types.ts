export type Platform = 'polymarket' | 'kalshi' | 'opinion'

export interface Market {
  id: string
  title: string
  probability: number
  volume: number
  volume24h: number
  liquidity: number
  platform: Platform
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
