import type { Market, NewsItem } from './types'

// ============ POLYMARKET ============
export async function fetchPolymarketMarkets(): Promise<Market[]> {
  const res = await fetch(
    '/api/polymarket?endpoint=events&active=true&closed=false&order=volume24hr&ascending=false&limit=50'
  )
  if (!res.ok) throw new Error('Failed to fetch Polymarket events')
  const events = await res.json()

  const markets: Market[] = []
  for (const event of events) {
    if (!event.markets || !Array.isArray(event.markets)) continue
    const hasOpen = event.markets.some((m: Record<string, unknown>) => !m.closed)
    if (!hasOpen) continue

    const topMarkets = event.markets
      .filter((m: Record<string, unknown>) => m.active && !m.closed)
      .slice(0, 2)

    for (const m of topMarkets) {
      const prob = getPolymarketPrice(m)
      if (prob < 0.05 || prob > 0.95) continue

      markets.push({
        id: m.id || m.conditionId || String(Math.random()),
        title: m.question || m.groupItemTitle || event.title,
        probability: prob,
        volume: Number(m.volumeNum || m.volume || 0),
        volume24h: Number(event.volume_24hr || m.volume_24hr || 0),
        liquidity: Number(m.liquidityNum || m.liquidity || 0),
        platform: 'polymarket',
        category: event.tags?.[0]?.label || 'General',
        imageUrl: event.image || m.image,
        url: `https://polymarket.com/event/${event.slug}`,
        endDate: m.endDate || event.endDate,
        active: true,
      })
    }
  }
  return markets
}

function getPolymarketPrice(m: Record<string, unknown>): number {
  const bid = m.bestBid as number | null
  const ask = m.bestAsk as number | null
  const spread = bid != null && ask != null ? ask - bid : 1

  if (bid != null && ask != null && spread < 0.5) return (bid + ask) / 2
  if (bid != null && bid > 0 && bid < 1) return bid
  if (ask != null && ask > 0 && ask < 0.95) return ask
  if (ask != null && ask >= 0.95 && (bid == null || bid === 0)) return 0

  const rawPrices = m.outcomePrices as string | null
  if (rawPrices && rawPrices !== '[]') {
    try {
      const p = JSON.parse(rawPrices)
      const yesPrice = parseFloat(p[0] || '0')
      if (yesPrice > 0.001 && yesPrice < 0.999) return yesPrice
    } catch { /* ignore */ }
  }

  if (bid === 0 && ask === 1) return 0
  if (ask != null && ask > 0 && ask < 0.5) return ask
  return 0
}

// ============ KALSHI ============
export async function fetchKalshiMarkets(): Promise<Market[]> {
  const res = await fetch(
    '/api/kalshi?endpoint=events&status=open&with_nested_markets=true&limit=40'
  )
  if (!res.ok) throw new Error('Failed to fetch Kalshi events')
  const data = await res.json()
  const events = data.events || []

  const markets: Market[] = []
  for (const event of events) {
    const eventMarkets = event.markets || []
    const topMarkets = eventMarkets
      .filter((m: Record<string, unknown>) => m.status === 'active' || m.status === 'open')
      .slice(0, 2)

    for (const m of topMarkets) {
      const yesBid = Number(m.yes_bid || 0) / 100
      const yesAsk = Number(m.yes_ask || 0) / 100
      const prob = yesBid > 0 && yesAsk > 0
        ? (yesBid + yesAsk) / 2
        : Number(m.last_price || 50) / 100
      if (prob < 0.05 || prob > 0.95) continue

      markets.push({
        id: m.ticker || m.id || String(Math.random()),
        title: m.yes_sub_title || m.title || event.title,
        probability: prob,
        volume: Number(m.volume || 0),
        volume24h: Number(m.volume_24h || 0),
        liquidity: Number(m.open_interest || 0),
        platform: 'kalshi',
        category: event.category || m.category || 'General',
        imageUrl: event.image_url || m.image_url,
        url: `https://kalshi.com/markets/${m.ticker || ''}`,
        endDate: m.expiration_time || m.close_time,
        active: true,
      })
    }
  }
  return markets
}

// ============ OPINION ============
async function fetchOpinionPage(page: number): Promise<Market[]> {
  const res = await fetch(
    `/api/opinion?endpoint=topic&sortBy=5&chainId=56&limit=30&page=${page}&status=2&isShow=1`
  )
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    if (data.geoblock) throw new Error('Opinion API geo-restricted')
    throw new Error('Failed to fetch Opinion markets')
  }
  const data = await res.json()
  if (data.errno !== 0 || !data.result?.list) return []

  const markets: Market[] = []
  for (const topic of data.result.list) {
    const labelName = Array.isArray(topic.labelName) ? topic.labelName[0] : (topic.labelName || 'General')

    if (topic.childList && topic.childList.length > 0) {
      for (const child of topic.childList.slice(0, 3)) {
        const prob = Number(child.yesBuyPrice || 0)
        if (prob < 0.05 || prob > 0.95) continue
        markets.push({
          id: String(child.topicId || child.conditionId || child.createTime || Math.random()),
          title: child.title || topic.title,
          probability: prob,
          volume: Number(child.turnover || child.volume || topic.volume || 0),
          volume24h: Number(child.volume24h || topic.volume24h || 0),
          liquidity: Number(child.liquidity || 0),
          platform: 'opinion',
          category: labelName,
          imageUrl: topic.thumbnailUrl || topic.icon || child.icon,
          url: `https://opinion.trade/market/${topic.slug || topic.topicId}`,
          active: true,
        })
      }
    } else {
      const prob = Number(topic.yesBuyPrice || 0)
      if (prob < 0.05 || prob > 0.95) continue
      markets.push({
        id: String(topic.topicId || topic.conditionId || topic.createTime || Math.random()),
        title: topic.title,
        probability: prob,
        volume: Number(topic.totalPrice || topic.volume || 0),
        volume24h: Number(topic.volume24h || 0),
        liquidity: Number(topic.liquidity || 0),
        platform: 'opinion',
        category: labelName,
        imageUrl: topic.thumbnailUrl || topic.icon,
        url: `https://opinion.trade/market/${topic.slug || topic.topicId}`,
        active: true,
      })
    }
  }
  return markets
}

export async function fetchOpinionMarkets(): Promise<Market[]> {
  // Fetch pages 1-5 to find enough markets in 30-60% range
  const results = await Promise.allSettled([
    fetchOpinionPage(1),
    fetchOpinionPage(2),
    fetchOpinionPage(3),
    fetchOpinionPage(4),
    fetchOpinionPage(5),
  ])

  const allMarkets: Market[] = []
  for (const result of results) {
    if (result.status === 'fulfilled') {
      allMarkets.push(...result.value)
    }
  }
  return allMarkets
}

// ============ ALL PLATFORMS ============
export async function fetchAllMarkets(): Promise<{ markets: Market[]; errors: string[] }> {
  const errors: string[] = []
  const results = await Promise.allSettled([
    fetchPolymarketMarkets(),
    fetchKalshiMarkets(),
    fetchOpinionMarkets(),
  ])

  const markets: Market[] = []
  const names = ['Polymarket', 'Kalshi', 'Opinion']

  results.forEach((result, i) => {
    if (result.status === 'fulfilled') {
      markets.push(...result.value)
    } else {
      errors.push(`${names[i]}: ${result.reason?.message || 'Unknown error'}`)
    }
  })

  return { markets, errors }
}

// ============ NEWS ============
export async function fetchNews(): Promise<NewsItem[]> {
  const res = await fetch('/api/news')
  if (!res.ok) return []
  return res.json()
}
