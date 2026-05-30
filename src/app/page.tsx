'use client'
import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useMarkets } from '@/hooks/useMarkets'
import { analyzeSentiment } from '@/lib/sentiment'
import { computeCorrelations, exportToCSV } from '@/lib/correlation'
import type { Alert, ThresholdConfig, Platform } from '@/lib/types'
import AuroraBackground from '@/components/AuroraBackground'
import StatsBar from '@/components/StatsBar'
import MarketCard from '@/components/MarketCard'
import SentimentChart from '@/components/SentimentChart'
import AlertPanel from '@/components/AlertPanel'
import NewsPanel from '@/components/NewsPanel'
import ThresholdConfigPanel from '@/components/ThresholdConfig'
import EducationalPanel from '@/components/EducationalPanel'
import Disclaimer from '@/components/Disclaimer'
import { RefreshCw, Loader2, Wifi, WifiOff, Settings, X, Search, ArrowUpDown } from 'lucide-react'

type TabValue = 'all' | Platform

const TABS: { value: TabValue; label: string }[] = [
  { value: 'all', label: 'All Platforms' },
  { value: 'polymarket', label: 'Polymarket' },
  { value: 'kalshi', label: 'Kalshi' },
]

const DEFAULT_THRESHOLD: ThresholdConfig = {
  sentimentThreshold: -0.3,
  probDeltaThreshold: 3,
  correlationThreshold: 0.3,
  enableNotifications: false,
  enabledPlatforms: ['polymarket', 'kalshi'],
  probRangeMin: 0.30,
  probRangeMax: 0.60,
}

const STORAGE_KEY_THRESHOLD = 'kyros-threshold'
const STORAGE_KEY_ALERTS = 'kyros-alerts'

export default function Home() {
  const { markets, news, errors, loading, lastUpdated, snapshots, refresh } = useMarkets()
  const [activeTab, setActiveTab] = useState<TabValue>('all')
  const [alerts, setAlerts] = useState<Alert[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const savedAlerts = localStorage.getItem(STORAGE_KEY_ALERTS)
      if (!savedAlerts) return []
      const parsed = JSON.parse(savedAlerts)
      return Array.isArray(parsed) ? parsed.slice(0, 100) : []
    } catch {
      return []
    }
  })
  const [threshold, setThreshold] = useState<ThresholdConfig>(() => {
    if (typeof window === 'undefined') return DEFAULT_THRESHOLD
    try {
      const savedThreshold = localStorage.getItem(STORAGE_KEY_THRESHOLD)
      return savedThreshold ? { ...DEFAULT_THRESHOLD, ...JSON.parse(savedThreshold) } : DEFAULT_THRESHOLD
    } catch {
      return DEFAULT_THRESHOLD
    }
  })
  const [showConfig, setShowConfig] = useState(false)
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [sortBy, setSortBy] = useState<'volume' | 'probability' | 'newest'>('volume')
  const searchRef = useRef<HTMLInputElement>(null)

  // Debounce search input (200ms)
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 200)
    return () => clearTimeout(timer)
  }, [searchQuery])

  // Keyboard shortcuts: Cmd/Ctrl+K = focus search, Esc = clear
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        searchRef.current?.focus()
      }
      if (e.key === 'Escape') {
        setSearchQuery('')
        searchRef.current?.blur()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Persist threshold to localStorage
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY_THRESHOLD, JSON.stringify(threshold)) } catch {}
  }, [threshold])

  // Persist alerts to localStorage
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY_ALERTS, JSON.stringify(alerts.slice(0, 50))) } catch {}
  }, [alerts])

  // Get all categories
  const categories = useMemo(() => {
    const cats = new Set<string>()
    for (const m of markets) {
      if (m.category && m.category !== 'General') cats.add(m.category)
    }
    return ['all', ...Array.from(cats).sort()].slice(0, 10)
  }, [markets])

  // Filter markets to configurable probability range
  const filteredMarkets = useMemo(() => {
    let filtered = markets.filter(m =>
      m.probability >= threshold.probRangeMin && m.probability <= threshold.probRangeMax
    )
    if (activeTab !== 'all') {
      filtered = filtered.filter(m => m.platform === activeTab)
    }
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(m => m.category === selectedCategory)
    }
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase()
      filtered = filtered.filter(m => m.title.toLowerCase().includes(q))
    }
    // Sort
    if (sortBy === 'probability') {
      filtered.sort((a, b) => b.probability - a.probability)
    } else if (sortBy === 'newest') {
      filtered.sort((a, b) => (b.volume24h || 0) - (a.volume24h || 0))
    } else {
      filtered.sort((a, b) => (b.volume24h || b.volume) - (a.volume24h || a.volume))
    }
    return filtered
  }, [markets, activeTab, selectedCategory, debouncedSearch, sortBy, threshold.probRangeMin, threshold.probRangeMax])

  // Compute correlations
  const correlations = useMemo(() => {
    if (news.length === 0 || markets.length === 0) return []
    return computeCorrelations(news, markets, snapshots)
  }, [news, markets, snapshots])

  // Build sentiment map for market cards
  const marketSentimentMap = useMemo(() => {
    const map = new Map<string, { sentiment: ReturnType<typeof analyzeSentiment> & { newsTitle: string }; correlation: number }>()
    for (const corr of correlations) {
      const key = `${corr.platform}:${corr.marketId}`
      if (!map.has(key) || corr.correlationScore > (map.get(key)?.correlation ?? 0)) {
        const newsItem = news.find(n => n.id === corr.newsId)
        const sentiment = analyzeSentiment(newsItem ? `${newsItem.title} ${newsItem.description}` : corr.newsTitle)
        map.set(key, {
          sentiment: { ...sentiment, newsTitle: corr.newsTitle },
          correlation: corr.correlationScore,
        })
      }
    }
    return map
  }, [correlations, news])

  // Generate alerts from correlations
  useEffect(() => {
    const newAlerts: Alert[] = []
    for (const corr of correlations) {
      if (
        corr.sentimentScore < threshold.sentimentThreshold &&
        Math.abs(corr.probDelta) >= threshold.probDeltaThreshold &&
        corr.correlationScore >= threshold.correlationThreshold
      ) {
        const alertId = `${corr.newsId}-${corr.marketId}`
        if (!alerts.some(a => a.id === alertId)) {
          newAlerts.push({
            id: alertId,
            type: corr.sentimentScore < -0.5 ? 'sentiment_drop' : 'high_correlation',
            platform: corr.platform,
            marketTitle: corr.marketTitle,
            newsTitle: corr.newsTitle,
            sentimentScore: corr.sentimentScore,
            probDelta: corr.probDelta,
            correlationScore: corr.correlationScore,
            timestamp: corr.timestamp,
            read: false,
          })
        }
      }
    }

    if (newAlerts.length > 0) {
      const updateId = setTimeout(() => {
        setAlerts(prev => [...newAlerts, ...prev].slice(0, 100))
      }, 0)

      if (notificationsEnabled && typeof window !== 'undefined' && 'Notification' in window) {
        for (const alert of newAlerts.slice(0, 3)) {
          try {
            new Notification('Kyros Alert', {
              body: `${alert.marketTitle} — Sentiment ${alert.sentimentScore.toFixed(2)}, Correlation ${alert.correlationScore.toFixed(2)}`,
            })
          } catch { /* notifications may be blocked */ }
        }
      }
      return () => clearTimeout(updateId)
    }
  }, [correlations, threshold, notificationsEnabled]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleToggleNotifications = useCallback(async () => {
    if (!notificationsEnabled && typeof window !== 'undefined' && 'Notification' in window) {
      const perm = await Notification.requestPermission()
      if (perm === 'granted') {
        setNotificationsEnabled(true)
      }
    } else {
      setNotificationsEnabled(!notificationsEnabled)
    }
  }, [notificationsEnabled])

  const handleExportCSV = useCallback(() => {
    const csv = exportToCSV(correlations)
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kyros-correlations-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }, [correlations])

  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    await refresh()
    setRefreshing(false)
  }, [refresh])

  const tabCounts = useMemo(() => {
    const inRange = markets.filter(m =>
      m.probability >= threshold.probRangeMin && m.probability <= threshold.probRangeMax
    )
    return {
      all: inRange.length,
      polymarket: inRange.filter(m => m.platform === 'polymarket').length,
      kalshi: inRange.filter(m => m.platform === 'kalshi').length,
    }
  }, [markets, threshold.probRangeMin, threshold.probRangeMax])

  return (
    <div className="relative min-h-screen">
      <AuroraBackground />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight aurora-title">
              Kyros
            </h1>
            <p className="text-sm text-text-muted mt-0.5">
              News Sentiment & Market Correlation Research
            </p>
          </div>
          <div className="flex items-center gap-3">
            {errors.length > 0 && (
              <div className="flex items-center gap-1 text-xs text-red-400" title={errors.join(', ')}>
                <WifiOff className="w-3.5 h-3.5" />
                <span>{errors.length} error{errors.length > 1 ? 's' : ''}</span>
              </div>
            )}
            {lastUpdated > 0 && (
              <div className="flex items-center gap-1 text-xs text-text-muted">
                <Wifi className="w-3.5 h-3.5 text-aurora-green" />
                <span>Updated {new Date(lastUpdated).toLocaleTimeString('en-US', { timeZone: 'UTC', hour12: false })} UTC</span>
              </div>
            )}
            <button
              onClick={() => setShowConfig(!showConfig)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-card text-xs text-text-secondary
                       hover:text-text-primary cursor-pointer transition-colors"
              aria-label="Alert threshold settings"
            >
              <Settings className="w-3.5 h-3.5" />
              Config
            </button>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-card text-xs text-text-secondary
                       hover:text-text-primary cursor-pointer transition-colors disabled:opacity-50"
              aria-label="Refresh data"
            >
              {refreshing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              Refresh
            </button>
          </div>
        </header>

        {/* Disclaimer */}
        <div className="mb-4">
          <Disclaimer />
        </div>

        {/* Stats */}
        <div className="mb-4">
          <StatsBar
            markets={filteredMarkets}
            correlations={correlations}
            newsCount={news.length}
            alertCount={alerts.length}
          />
        </div>

        {/* Platform Tabs */}
        <div className="mb-4" role="tablist" aria-label="Platform filter">
          <div className="flex flex-wrap gap-2">
            {TABS.map(tab => (
              <button
                key={tab.value}
                role="tab"
                aria-selected={activeTab === tab.value}
                className="tab-btn"
                data-active={activeTab === tab.value ? 'true' : 'false'}
                data-platform={tab.value}
                onClick={() => setActiveTab(tab.value)}
              >
                {tab.label}
                <span className="ml-1.5 text-text-muted">({tabCounts[tab.value]})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter */}
        {categories.length > 2 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {categories.map(cat => (
              <button
                key={cat}
                className="category-pill"
                data-active={selectedCategory === cat ? 'true' : 'false'}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        )}

        {/* Main Content Grid */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 space-y-4">
              <div className="skeleton" style={{ height: 360 }} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="skeleton" style={{ height: 180 }} />
                ))}
              </div>
            </div>
            <div className="lg:col-span-4 space-y-4">
              <div className="skeleton" style={{ height: 120 }} />
              <div className="skeleton" style={{ height: 200 }} />
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 72 }} />
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Column — Markets */}
            <div className="lg:col-span-8 space-y-4">
              {/* Chart */}
              <SentimentChart correlations={correlations} platform={activeTab} />

              {/* Search + Sort bar */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <div className="relative flex-1 w-full sm:w-auto">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
                  <input
                    ref={searchRef}
                    type="text"
                    placeholder="Search markets... (⌘K)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-14 py-2 rounded-lg glass-card text-sm text-text-primary
                             placeholder:text-text-muted border border-border-subtle
                             focus:outline-none focus:border-aurora-teal/50 transition-colors"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted hover:text-text-primary cursor-pointer px-1.5 py-0.5 rounded bg-white/5"
                    >
                      Esc
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <ArrowUpDown className="w-3.5 h-3.5 text-text-muted" />
                  {(['volume', 'probability', 'newest'] as const).map(s => (
                    <button
                      key={s}
                      onClick={() => setSortBy(s)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                        sortBy === s
                          ? 'bg-aurora-teal/15 text-aurora-teal border border-aurora-teal/30'
                          : 'text-text-muted hover:text-text-secondary hover:bg-white/5'
                      }`}
                    >
                      {s === 'volume' ? 'Volume' : s === 'probability' ? 'Probability' : '24h Activity'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Market Cards */}
              <div>
                <h2 className="text-sm font-medium text-text-secondary mb-3">
                  Active Markets ({Math.round(threshold.probRangeMin * 100)}-{Math.round(threshold.probRangeMax * 100)}% probability)
                  {activeTab !== 'all' && ` — ${TABS.find(t => t.value === activeTab)?.label}`}
                  {searchQuery && ` — "${searchQuery}"`}
                </h2>
                {filteredMarkets.length === 0 ? (
                  <div className="glass-card p-8 text-center">
                    <p className="text-text-muted text-sm">
                      {searchQuery ? `No markets matching "${searchQuery}".` : 'No markets in this range for this platform.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredMarkets.slice(0, 24).map(market => {
                      const key = `${market.platform}:${market.id}`
                      const sentimentData = marketSentimentMap.get(key)
                      return (
                        <MarketCard
                          key={market.id}
                          market={market}
                          sentiment={sentimentData?.sentiment}
                          correlationScore={sentimentData?.correlation}
                        />
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column — Sidebar (Sticky) */}
            <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-6 lg:self-start lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
              {/* Alerts */}
              <AlertPanel
                alerts={alerts}
                onClear={() => setAlerts([])}
                onExportCSV={handleExportCSV}
                notificationsEnabled={notificationsEnabled}
                onToggleNotifications={handleToggleNotifications}
              />

              {/* News Feed */}
              <NewsPanel news={news} />

              {/* Educational */}
              <EducationalPanel />

              {/* Disclaimer (sidebar) */}
              <Disclaimer />
            </aside>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-8 pt-4 border-t border-border-subtle text-center">
          <p className="text-xs text-text-muted">
            Kyros — Open-source sentiment research tool. Not financial advice.
            Data from Polymarket pUSD and Kalshi public APIs.
          </p>
        </footer>
      </div>

      {/* Threshold Config Modal */}
      {showConfig && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={() => setShowConfig(false)}
        >
          <div
            className="glass-card w-full max-w-md mx-4 p-6 relative"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Alert threshold configuration"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                <Settings className="w-4 h-4 text-aurora-teal" />
                Alert Thresholds
              </h2>
              <button
                onClick={() => setShowConfig(false)}
                className="p-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors"
                aria-label="Close settings"
              >
                <X className="w-4 h-4 text-text-muted" />
              </button>
            </div>
            <ThresholdConfigPanel
              config={threshold}
              onChange={setThreshold}
              show={true}
              onToggle={() => setShowConfig(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
