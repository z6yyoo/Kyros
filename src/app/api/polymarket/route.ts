import { NextRequest, NextResponse } from 'next/server'

const GAMMA_API = 'https://gamma-api.polymarket.com'
const DATA_API = 'https://data-api.polymarket.com'
const CLOB_API = 'https://clob.polymarket.com'

const GAMMA_ENDPOINTS = ['events', 'markets', 'tags']
const CLOB_ENDPOINTS = ['book', 'midpoint', 'price', 'spread', 'prices-history']
const DATA_ENDPOINTS = ['trades', 'positions', 'activity']

const cache = new Map<string, { data: unknown; ts: number }>()
const CACHE_TTL = 30_000

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const endpoint = searchParams.get('endpoint') || 'events'

  if (endpoint.includes('..')) {
    return NextResponse.json({ error: 'Invalid endpoint' }, { status: 400 })
  }

  const isClob = CLOB_ENDPOINTS.some(e => endpoint === e || endpoint.startsWith(e + '/'))
  const isData = DATA_ENDPOINTS.some(e => endpoint === e || endpoint.startsWith(e + '/'))
  const isGamma = GAMMA_ENDPOINTS.some(e => endpoint === e || endpoint.startsWith(e + '/'))

  if (!isClob && !isData && !isGamma) {
    return NextResponse.json({ error: 'Invalid endpoint' }, { status: 400 })
  }

  let baseUrl = GAMMA_API
  if (isClob) baseUrl = CLOB_API
  else if (isData) baseUrl = DATA_API

  const params = new URLSearchParams()
  searchParams.forEach((value, key) => {
    if (key !== 'endpoint') params.set(key, value)
  })

  const url = `${baseUrl}/${endpoint}${params.toString() ? '?' + params.toString() : ''}`

  const cached = cache.get(url)
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    return NextResponse.json(cached.data)
  }

  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) {
      return NextResponse.json(
        { error: `Upstream ${res.status}: ${res.statusText}` },
        { status: res.status }
      )
    }
    const data = await res.json()
    cache.set(url, { data, ts: Date.now() })

    if (cache.size > 200) {
      const now = Date.now()
      for (const [k, v] of cache) {
        if (now - v.ts > CACHE_TTL * 4) cache.delete(k)
      }
    }

    return NextResponse.json(data)
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Fetch failed' },
      { status: 502 }
    )
  }
}
