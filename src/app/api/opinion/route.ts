import { NextRequest, NextResponse } from 'next/server'

const OPINION_API = 'https://proxy.opinion.trade:8443/api/bsc/api/v2'
const VALID_ENDPOINTS = ['topic', 'label', 'indicator', 'currency', 'activity']

const cache = new Map<string, { data: unknown; ts: number }>()
const CACHE_TTL = 30_000

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const endpoint = searchParams.get('endpoint') || 'topic'

  if (endpoint.includes('..') || !VALID_ENDPOINTS.some(e => endpoint === e || endpoint.startsWith(e + '/'))) {
    return NextResponse.json({ error: 'Invalid endpoint' }, { status: 400 })
  }

  const params = new URLSearchParams()
  searchParams.forEach((value, key) => {
    if (key !== 'endpoint') params.set(key, value)
  })

  const url = `${OPINION_API}/${endpoint}${params.toString() ? '?' + params.toString() : ''}`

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
        { error: `Upstream ${res.status}` },
        { status: res.status }
      )
    }
    const data = await res.json()

    if (data.errno === 10403) {
      return NextResponse.json(
        { error: 'Opinion API is geo-restricted in this region', geoblock: true },
        { status: 403 }
      )
    }

    cache.set(url, { data, ts: Date.now() })

    if (cache.size > 100) {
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
