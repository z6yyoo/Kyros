'use client'
import { useState } from 'react'
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react'

const TOPICS = [
  {
    title: 'What is Sentiment-Market Correlation?',
    content: `Sentiment-market correlation measures how news sentiment (positive or negative tone in headlines)
    relates to changes in prediction market probabilities. When negative news about a topic emerges, the
    probability of related prediction markets may decrease — this correlation helps researchers understand
    how media coverage influences market expectations.`,
  },
  {
    title: 'How is Sentiment Calculated?',
    content: `We use the AFINN lexicon, which assigns sentiment scores to common English words. Each word
    gets a score from -5 (very negative) to +5 (very positive). The overall sentiment is the average
    score across all recognized words in a headline. For example: "Crisis threatens economic growth"
    would score negatively because "crisis" (-3) and "threatens" (-2) outweigh any neutral words.`,
  },
  {
    title: 'How is Correlation Score Computed?',
    content: `The correlation score combines three factors: (1) Sentiment direction — how negative or
    positive the news is. (2) Probability delta — how much the market probability changed. (3) Match
    quality — how relevant the news is to the market topic (using Jaccard similarity of keywords).
    A high score means the sentiment direction and probability change align strongly on a relevant topic.`,
  },
  {
    title: 'Why 30-60% Markets Only?',
    content: `Markets with probabilities between 30-60% are the most interesting for sentiment research
    because they represent genuinely uncertain outcomes. Markets near 0% or 100% have already been
    largely resolved, so news sentiment has minimal impact. The 30-60% range shows the highest
    sensitivity to new information.`,
  },
  {
    title: 'Important Limitations',
    content: `This tool has important limitations: (1) Correlation ≠ causation — sentiment changes and
    probability changes may both be caused by the same underlying event, not one causing the other.
    (2) AFINN is a simple lexicon and may miss context, sarcasm, or domain-specific language.
    (3) Market probabilities change for many reasons beyond news sentiment. (4) Small sample sizes
    may produce misleading correlations. Always verify findings independently.`,
  },
]

export default function EducationalPanel() {
  const [expandedTopic, setExpandedTopic] = useState<number | null>(null)
  const [show, setShow] = useState(false)

  return (
    <div className="glass-card overflow-hidden">
      <button
        onClick={() => setShow(!show)}
        className="w-full flex items-center gap-2 p-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
        aria-expanded={show}
        aria-controls="educational-content"
      >
        <BookOpen className="w-4 h-4 text-aurora-teal" />
        <span className="text-sm font-medium text-text-primary">How It Works</span>
        {show ? <ChevronUp className="w-4 h-4 text-text-muted ml-auto" /> : <ChevronDown className="w-4 h-4 text-text-muted ml-auto" />}
      </button>

      {show && (
        <div id="educational-content" className="border-t border-border-subtle">
          {TOPICS.map((topic, i) => (
            <div key={i} className="border-b border-border-subtle last:border-b-0">
              <button
                onClick={() => setExpandedTopic(expandedTopic === i ? null : i)}
                className="w-full flex items-center justify-between p-3 text-left cursor-pointer hover:bg-white/[0.02] transition-colors"
                aria-expanded={expandedTopic === i}
              >
                <span className="text-xs font-medium text-text-secondary">{topic.title}</span>
                {expandedTopic === i ? (
                  <ChevronUp className="w-3.5 h-3.5 text-text-muted shrink-0" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-text-muted shrink-0" />
                )}
              </button>
              {expandedTopic === i && (
                <div className="px-3 pb-3">
                  <p className="text-xs text-text-muted leading-relaxed">{topic.content}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
