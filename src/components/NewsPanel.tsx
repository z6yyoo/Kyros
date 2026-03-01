'use client'
import type { NewsItem, SentimentResult } from '@/lib/types'
import { analyzeSentiment } from '@/lib/sentiment'
import { ExternalLink, TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { timeAgo } from '@/lib/utils'

interface NewsPanelProps {
  news: NewsItem[]
}

function SentimentBadge({ result }: { result: SentimentResult }) {
  if (result.label === 'negative') {
    return (
      <span className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded bg-red-500/15 text-red-400 border border-red-500/20">
        <TrendingDown className="w-3 h-3" />
        {result.score.toFixed(2)}
      </span>
    )
  }
  if (result.label === 'positive') {
    return (
      <span className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded bg-green-500/15 text-green-400 border border-green-500/20">
        <TrendingUp className="w-3 h-3" />
        +{result.score.toFixed(2)}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded bg-slate-500/15 text-slate-400 border border-slate-500/20">
      <Minus className="w-3 h-3" />
      {result.score.toFixed(2)}
    </span>
  )
}

export default function NewsPanel({ news }: NewsPanelProps) {
  if (news.length === 0) {
    return (
      <div className="glass-card p-6 text-center">
        <p className="text-text-muted text-sm">Loading news feed...</p>
      </div>
    )
  }

  return (
    <div className="glass-card overflow-hidden">
      <div className="p-4 border-b border-border-subtle">
        <h3 className="text-sm font-medium text-text-primary">Live News Feed</h3>
        <p className="text-xs text-text-muted mt-0.5">{news.length} articles from {new Set(news.map(n => n.source)).size} sources</p>
      </div>
      <ul role="list" className="max-h-[480px] overflow-y-auto divide-y divide-border-subtle">
        {news.slice(0, 30).map(item => {
          const sentiment = analyzeSentiment(`${item.title} ${item.description}`)
          return (
            <li key={item.id} className="p-3 hover:bg-white/[0.02] transition-colors">
              <div className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-aurora-teal font-medium">{item.source}</span>
                    <span className="text-xs text-text-muted">{timeAgo(item.publishedAt)}</span>
                    <SentimentBadge result={sentiment} />
                  </div>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-text-primary hover:text-aurora-blue transition-colors cursor-pointer line-clamp-2 leading-relaxed"
                  >
                    {item.title}
                  </a>
                  {(sentiment.negative.length > 0 || sentiment.positive.length > 0) && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {sentiment.negative.slice(0, 3).map(w => (
                        <span key={w} className="text-xs px-1 py-0.5 rounded bg-red-500/10 text-red-400">{w}</span>
                      ))}
                      {sentiment.positive.slice(0, 3).map(w => (
                        <span key={w} className="text-xs px-1 py-0.5 rounded bg-green-500/10 text-green-400">{w}</span>
                      ))}
                    </div>
                  )}
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 rounded hover:bg-white/5 cursor-pointer shrink-0"
                  aria-label={`Open article: ${item.title}`}
                >
                  <ExternalLink className="w-3.5 h-3.5 text-text-muted" />
                </a>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
