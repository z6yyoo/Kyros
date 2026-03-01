'use client'
import { useState } from 'react'
import type { Alert } from '@/lib/types'
import { Bell, BellOff, Download, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { getPlatformName, timeAgo } from '@/lib/utils'

interface AlertPanelProps {
  alerts: Alert[]
  onClear: () => void
  onExportCSV: () => void
  notificationsEnabled: boolean
  onToggleNotifications: () => void
}

export default function AlertPanel({
  alerts,
  onClear,
  onExportCSV,
  notificationsEnabled,
  onToggleNotifications,
}: AlertPanelProps) {
  const [expanded, setExpanded] = useState(true)

  return (
    <div className="glass-card overflow-hidden">
      <button
        className="w-full flex items-center justify-between p-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        aria-controls="alert-list"
      >
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${alerts.length > 0 ? 'bg-red-500 alert-pulse' : 'bg-slate-500'}`} />
          <h3 className="text-sm font-medium text-text-primary">
            Sentiment Alerts
          </h3>
          {alerts.length > 0 && (
            <span className="bg-red-500/20 text-red-400 text-xs px-2 py-0.5 rounded-full">
              {alerts.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); onToggleNotifications() }}
            className="p-2.5 rounded-lg hover:bg-white/5 cursor-pointer transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
            title={notificationsEnabled ? 'Disable notifications' : 'Enable notifications'}
            aria-label={notificationsEnabled ? 'Disable notifications' : 'Enable notifications'}
          >
            {notificationsEnabled ? (
              <Bell className="w-4 h-4 text-aurora-green" />
            ) : (
              <BellOff className="w-4 h-4 text-text-muted" />
            )}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onExportCSV() }}
            className="p-2.5 rounded-lg hover:bg-white/5 cursor-pointer transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
            title="Export CSV"
            aria-label="Export correlation data as CSV"
          >
            <Download className="w-4 h-4 text-text-muted" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              if (alerts.length === 0 || window.confirm(`Clear all ${alerts.length} alerts?`)) {
                onClear()
              }
            }}
            className="p-2.5 rounded-lg hover:bg-white/5 cursor-pointer transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
            title="Clear alerts"
            aria-label="Clear all alerts"
          >
            <Trash2 className="w-4 h-4 text-text-muted" />
          </button>
          {expanded ? <ChevronUp className="w-4 h-4 text-text-muted" /> : <ChevronDown className="w-4 h-4 text-text-muted" />}
        </div>
      </button>

      {expanded && (
        <div id="alert-list" className="border-t border-border-subtle max-h-80 overflow-y-auto">
          {alerts.length === 0 ? (
            <p className="p-4 text-sm text-text-muted text-center">
              No alerts yet. Monitoring for sentiment-market correlations...
            </p>
          ) : (
            <ul role="list">
              {alerts.map(alert => (
                <li
                  key={alert.id}
                  className="p-3 border-b border-border-subtle last:border-b-0 new-alert-entry hover:bg-white/[0.02]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className={`badge-${alert.platform === 'polymarket' ? 'poly' : alert.platform} px-1.5 py-0.5 rounded text-xs font-medium`}>
                          {getPlatformName(alert.platform)}
                        </span>
                        <span className={`text-xs px-1.5 py-0.5 rounded ${
                          alert.correlationScore > 0.6
                            ? 'bg-orange-500/20 text-orange-400'
                            : 'bg-slate-500/20 text-slate-400'
                        }`}>
                          Corr: {alert.correlationScore.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-xs text-text-primary line-clamp-1">{alert.marketTitle}</p>
                      <p className="text-xs text-text-muted line-clamp-1 mt-0.5">
                        Sentiment {alert.sentimentScore > 0 ? '+' : ''}{alert.sentimentScore.toFixed(2)} | Prob {alert.probDelta > 0 ? '+' : ''}{alert.probDelta.toFixed(1)}%
                      </p>
                    </div>
                    <span className="text-xs text-text-muted shrink-0">{timeAgo(alert.timestamp)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
