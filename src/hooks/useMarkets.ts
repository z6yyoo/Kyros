'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import type { Market, NewsItem, PriceSnapshot } from '@/lib/types'
import { fetchAllMarkets, fetchNews } from '@/lib/api'

export function useMarkets() {
  const [markets, setMarkets] = useState<Market[]>([])
  const [news, setNews] = useState<NewsItem[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<number>(0)
  const snapshots = useRef<Map<string, PriceSnapshot>>(new Map())

  const refresh = useCallback(async () => {
    try {
      const [marketResult, newsResult] = await Promise.allSettled([
        fetchAllMarkets(),
        fetchNews(),
      ])

      if (marketResult.status === 'fulfilled') {
        const { markets: newMarkets, errors: newErrors } = marketResult.value

        // Update snapshots with previous prices
        for (const m of newMarkets) {
          const key = `${m.platform}:${m.id}`
          const existing = snapshots.current.get(key)
          if (!existing) {
            snapshots.current.set(key, {
              marketId: m.id,
              platform: m.platform,
              price: m.probability,
              timestamp: Date.now(),
            })
          }
        }

        setMarkets(newMarkets)
        setErrors(newErrors)
      }

      if (newsResult.status === 'fulfilled') {
        setNews(newsResult.value)
      }

      setLastUpdated(Date.now())
    } catch (err) {
      setErrors([err instanceof Error ? err.message : 'Unknown error'])
    } finally {
      setLoading(false)
    }
  }, [])

  // Update snapshots after price change detection
  const updateSnapshots = useCallback(() => {
    for (const m of markets) {
      const key = `${m.platform}:${m.id}`
      snapshots.current.set(key, {
        marketId: m.id,
        platform: m.platform,
        price: m.probability,
        timestamp: Date.now(),
      })
    }
  }, [markets])

  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>

    const loop = async () => {
      updateSnapshots()
      await refresh()
      if (!cancelled) {
        timer = setTimeout(loop, 30_000)
      }
    }

    // Initial fetch immediately
    loop()

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [refresh, updateSnapshots])

  return {
    markets,
    news,
    errors,
    loading,
    lastUpdated,
    snapshots: snapshots.current,
    refresh,
  }
}
