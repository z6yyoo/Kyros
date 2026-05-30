import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchPolymarketMarkets } from './api'
import {
  POLYMARKET_COLLATERAL_CURRENCY,
  POLYMARKET_TRADING_CONFIG,
  REAL_TRADING_ENABLED,
  PolymarketEvent,
} from './types'

const sampleEvent: PolymarketEvent = {
  title: 'Will Kyros ship v2?',
  slug: 'kyros-v2',
  image: 'https://example.com/kyros.png',
  tags: [{ label: 'Tech' }],
  markets: [
    {
      id: 'market-1',
      conditionId: 'condition-1',
      question: 'Will Kyros ship v2?',
      outcomePrices: '["0.61","0.39"]',
      volume: '2200',
      volume_24hr: '320',
      liquidity: '760',
      active: true,
      closed: false,
      endDate: '2026-06-30T00:00:00Z',
    },
  ],
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('fetchPolymarketMarkets', () => {
  it('loads Gamma events through the local proxy and marks pUSD collateral', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [sampleEvent],
    } as Response)

    const markets = await fetchPolymarketMarkets()

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/polymarket?endpoint=events&active=true&closed=false&order=volume24hr&ascending=false&limit=50',
    )
    expect(markets).toHaveLength(1)
    expect(markets[0]).toMatchObject({
      id: 'market-1',
      title: 'Will Kyros ship v2?',
      probability: 0.61,
      platform: 'polymarket',
      collateralCurrency: POLYMARKET_COLLATERAL_CURRENCY,
    })
  })

  it('keeps real trading disabled by config', () => {
    expect(REAL_TRADING_ENABLED).toBe(false)
    expect(POLYMARKET_TRADING_CONFIG).toMatchObject({
      enabled: false,
      mode: 'disabled-read-only-viewer',
      collateralCurrency: 'pUSD',
    })
  })
})
