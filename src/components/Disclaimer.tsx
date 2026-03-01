import { AlertTriangle } from 'lucide-react'

export default function Disclaimer() {
  return (
    <div className="glass-card p-3 flex items-start gap-2 text-xs" role="alert">
      <AlertTriangle className="w-4 h-4 text-aurora-yellow shrink-0 mt-0.5" />
      <p className="text-text-muted leading-relaxed">
        <strong className="text-text-secondary">For research and analysis only.</strong>{' '}
        No trading signals or financial advice. Sentiment scores are computed algorithmically
        from public news headlines and may not reflect actual market sentiment. Correlation
        does not imply causation. Always verify independently before making any decisions.
      </p>
    </div>
  )
}
