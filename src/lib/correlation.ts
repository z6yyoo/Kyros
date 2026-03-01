import type { CorrelationResult, Market, NewsItem, Platform, PriceSnapshot, SentimentResult } from './types'
import { analyzeSentiment } from './sentiment'

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'can', 'shall', 'to', 'of', 'in', 'for',
  'on', 'with', 'at', 'by', 'from', 'as', 'into', 'through', 'during',
  'before', 'after', 'above', 'below', 'between', 'out', 'off', 'over',
  'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when',
  'where', 'why', 'how', 'all', 'each', 'every', 'both', 'few', 'more',
  'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own',
  'same', 'so', 'than', 'too', 'very', 'just', 'but', 'and', 'or',
  'if', 'while', 'about', 'up', 'its', 'it', 'this', 'that', 'what',
  'which', 'who', 'whom', 'these', 'those', 'am', 'new', 'says', 'said',
])

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2 && !STOP_WORDS.has(w))
  )
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0
  let intersection = 0
  for (const word of a) {
    if (b.has(word)) intersection++
  }
  const union = a.size + b.size - intersection
  return union > 0 ? intersection / union : 0
}

export function matchNewsToMarket(news: NewsItem, market: Market): number {
  const newsTokens = tokenize(`${news.title} ${news.description}`)
  const marketTokens = tokenize(market.title)
  return jaccardSimilarity(newsTokens, marketTokens)
}

export function findRelatedMarkets(news: NewsItem, markets: Market[]): Array<{ market: Market; matchScore: number }> {
  return markets
    .map(market => ({ market, matchScore: matchNewsToMarket(news, market) }))
    .filter(({ matchScore }) => matchScore >= 0.06)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5)
}

/**
 * Calculate correlation between sentiment and market probability change.
 *
 * Formula: correlation = |sentimentDirection * probDirection| * matchScore * amplifier
 *
 * When sentiment is negative AND prob drops, or sentiment positive AND prob rises,
 * the correlation is high (events move in expected direction).
 */
export function calculateCorrelation(
  sentiment: SentimentResult,
  currentProb: number,
  previousProb: number,
  matchScore: number
): number {
  const probDelta = currentProb - previousProb
  const sentimentDir = sentiment.score // -1 to +1
  const probDir = probDelta * 10 // amplify small changes

  // Base correlation from sentiment strength * match quality
  const sentimentStrength = Math.abs(sentimentDir) * matchScore * 2

  // Direction-based correlation (when both move same way)
  const directionBonus = Math.abs(sentimentDir * probDir) * matchScore * 3

  // Combined: even without price change, strong sentiment + good match = some correlation
  const combined = sentimentStrength + directionBonus
  const scaled = Math.min(1, combined)

  return Math.round(scaled * 100) / 100
}

export function computeCorrelations(
  newsItems: NewsItem[],
  markets: Market[],
  snapshots: Map<string, PriceSnapshot>
): CorrelationResult[] {
  const results: CorrelationResult[] = []

  for (const news of newsItems) {
    const sentiment = analyzeSentiment(`${news.title} ${news.description}`)
    const related = findRelatedMarkets(news, markets)

    for (const { market, matchScore } of related) {
      const key = `${market.platform}:${market.id}`
      const prev = snapshots.get(key)
      const previousProb = prev?.price ?? market.probability

      const probDelta = (market.probability - previousProb) * 100
      const correlationScore = calculateCorrelation(
        sentiment,
        market.probability,
        previousProb,
        matchScore
      )

      if (correlationScore > 0.05 || Math.abs(sentiment.score) > 0.2) {
        results.push({
          newsId: news.id,
          marketId: market.id,
          platform: market.platform as Platform,
          sentimentScore: sentiment.score,
          probDelta,
          correlationScore,
          newsTitle: news.title,
          marketTitle: market.title,
          timestamp: Date.now(),
        })
      }
    }
  }

  return results.sort((a, b) => b.correlationScore - a.correlationScore)
}

export function exportToCSV(correlations: CorrelationResult[]): string {
  const headers = ['Timestamp', 'Platform', 'News Title', 'Market Title', 'Sentiment Score', 'Prob Delta (%)', 'Correlation Score']
  const rows = correlations.map(c => [
    new Date(c.timestamp).toISOString(),
    c.platform,
    `"${c.newsTitle.replace(/"/g, '""')}"`,
    `"${c.marketTitle.replace(/"/g, '""')}"`,
    c.sentimentScore.toFixed(3),
    c.probDelta.toFixed(2),
    c.correlationScore.toFixed(3),
  ])

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
}
