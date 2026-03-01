import { NextResponse } from 'next/server'
import Parser from 'rss-parser'

const RSS_FEEDS = [
  { name: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml', category: 'world' },
  { name: 'BBC Business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml', category: 'business' },
  { name: 'BBC Technology', url: 'https://feeds.bbci.co.uk/news/technology/rss.xml', category: 'tech' },
  { name: 'CNBC Top', url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114', category: 'business' },
  { name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml', category: 'world' },
  { name: 'NPR News', url: 'https://feeds.npr.org/1001/rss.xml', category: 'general' },
  { name: 'Reuters World', url: 'https://www.reutersagency.com/feed/?taxonomy=best-sectors&post_type=best', category: 'world' },
]

interface CachedNews {
  items: Array<{
    id: string
    title: string
    description: string
    url: string
    source: string
    publishedAt: string
    category?: string
  }>
  timestamp: number
}

let cache: CachedNews | null = null
const CACHE_TTL = 5 * 60 * 1000 // 5 min

const parser = new Parser({
  timeout: 8000,
  headers: { 'User-Agent': 'SentimentResearchTool/1.0' },
})

export async function GET() {
  if (cache && Date.now() - cache.timestamp < CACHE_TTL) {
    return NextResponse.json(cache.items, {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
    })
  }

  const allItems: CachedNews['items'] = []

  const results = await Promise.allSettled(
    RSS_FEEDS.map(async (feed) => {
      try {
        const parsed = await parser.parseURL(feed.url)
        return (parsed.items || []).slice(0, 12).map((item) => ({
          id: item.guid || item.link || `${feed.name}-${item.title}`,
          title: item.title || '',
          description: (item.contentSnippet || item.content || '').slice(0, 300),
          url: item.link || '',
          source: feed.name,
          publishedAt: item.isoDate || item.pubDate || new Date().toISOString(),
          category: feed.category,
        }))
      } catch {
        return []
      }
    })
  )

  for (const result of results) {
    if (result.status === 'fulfilled') {
      allItems.push(...result.value)
    }
  }

  allItems.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())

  const uniqueItems = allItems
    .filter((item, index, self) => index === self.findIndex(t => t.title === item.title))
    .slice(0, 80)

  cache = { items: uniqueItems, timestamp: Date.now() }

  return NextResponse.json(uniqueItems, {
    headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
  })
}
