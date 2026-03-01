'use client'
import type { ThresholdConfig } from '@/lib/types'

interface ThresholdConfigProps {
  config: ThresholdConfig
  onChange: (config: ThresholdConfig) => void
  show: boolean
  onToggle: () => void
}

export default function ThresholdConfig({ config, onChange }: ThresholdConfigProps) {
  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="sentiment-threshold" className="block text-xs text-text-secondary mb-1.5">
          Sentiment threshold: <strong className="text-text-primary">{config.sentimentThreshold.toFixed(1)}</strong>
        </label>
        <input
          id="sentiment-threshold"
          type="range"
          min="-1"
          max="0"
          step="0.1"
          value={config.sentimentThreshold}
          onChange={(e) => onChange({ ...config, sentimentThreshold: parseFloat(e.target.value) })}
          className="w-full accent-red-500 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-text-muted mt-0.5">
          <span>Very negative</span>
          <span>Neutral</span>
        </div>
      </div>

      <div>
        <label htmlFor="prob-threshold" className="block text-xs text-text-secondary mb-1.5">
          Min prob change: <strong className="text-text-primary">{config.probDeltaThreshold}%</strong>
        </label>
        <input
          id="prob-threshold"
          type="range"
          min="1"
          max="20"
          step="1"
          value={config.probDeltaThreshold}
          onChange={(e) => onChange({ ...config, probDeltaThreshold: parseInt(e.target.value) })}
          className="w-full accent-aurora-blue cursor-pointer"
        />
        <div className="flex justify-between text-xs text-text-muted mt-0.5">
          <span>1%</span>
          <span>20%</span>
        </div>
      </div>

      <div>
        <label htmlFor="corr-threshold" className="block text-xs text-text-secondary mb-1.5">
          Min correlation: <strong className="text-text-primary">{config.correlationThreshold.toFixed(1)}</strong>
        </label>
        <input
          id="corr-threshold"
          type="range"
          min="0.1"
          max="0.9"
          step="0.1"
          value={config.correlationThreshold}
          onChange={(e) => onChange({ ...config, correlationThreshold: parseFloat(e.target.value) })}
          className="w-full accent-orange-500 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-text-muted mt-0.5">
          <span>Low (0.1)</span>
          <span>High (0.9)</span>
        </div>
      </div>

      <div className="border-t border-border-subtle pt-4">
        <p className="text-xs text-text-secondary mb-3 font-medium">Probability Range</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="prob-range-min" className="block text-xs text-text-secondary mb-1.5">
              Min: <strong className="text-text-primary">{Math.round((config.probRangeMin ?? 0.3) * 100)}%</strong>
            </label>
            <input
              id="prob-range-min"
              type="range"
              min="0"
              max="0.9"
              step="0.05"
              value={config.probRangeMin ?? 0.3}
              onChange={(e) => {
                const val = parseFloat(e.target.value)
                onChange({ ...config, probRangeMin: Math.min(val, (config.probRangeMax ?? 0.6) - 0.05) })
              }}
              className="w-full accent-aurora-teal cursor-pointer"
            />
          </div>
          <div>
            <label htmlFor="prob-range-max" className="block text-xs text-text-secondary mb-1.5">
              Max: <strong className="text-text-primary">{Math.round((config.probRangeMax ?? 0.6) * 100)}%</strong>
            </label>
            <input
              id="prob-range-max"
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={config.probRangeMax ?? 0.6}
              onChange={(e) => {
                const val = parseFloat(e.target.value)
                onChange({ ...config, probRangeMax: Math.max(val, (config.probRangeMin ?? 0.3) + 0.05) })
              }}
              className="w-full accent-aurora-teal cursor-pointer"
            />
          </div>
        </div>
        <div className="flex justify-between text-xs text-text-muted mt-0.5">
          <span>0%</span>
          <span>100%</span>
        </div>
      </div>
    </div>
  )
}
