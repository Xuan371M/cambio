import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getRates, isSnapshotStale, refreshRates, snapshotAgeMs } from './ratesService'
import { saveSnapshot, type Store } from '../storage/store'
import type { FetchLike } from './ratesClient'
import type { RatesSnapshot } from './types'

function memoryStore(): Store {
  const map = new Map<string, string>()
  return {
    getItem: (key) => (map.has(key) ? (map.get(key) as string) : null),
    setItem: (key, value) => {
      map.set(key, value)
    },
    removeItem: (key) => {
      map.delete(key)
    },
  }
}

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: async () => body,
  } as Response
}

function freshFetch(): FetchLike {
  return vi.fn(async () =>
    jsonResponse({ base: 'USD', date: '2026-06-22', rates: { EUR: 0.9 } }),
  )
}

function failingFetch(): FetchLike {
  return vi.fn(async () => jsonResponse({}, false, 500))
}

let store: Store

beforeEach(() => {
  store = memoryStore()
})

describe('staleness helpers', () => {
  const snapshot: RatesSnapshot = { base: 'USD', date: '2026-06-22', rates: {}, fetchedAt: 1000 }

  it('measures a non negative age', () => {
    expect(snapshotAgeMs(snapshot, 5000)).toBe(4000)
    expect(snapshotAgeMs(snapshot, 0)).toBe(0)
  })

  it('treats a missing snapshot as stale', () => {
    expect(isSnapshotStale(null)).toBe(true)
  })

  it('flags a snapshot older than the stale window', () => {
    const now = 1000 + 24 * 60 * 60 * 1000
    expect(isSnapshotStale(snapshot, now)).toBe(true)
    expect(isSnapshotStale(snapshot, now - 1)).toBe(false)
  })
})

describe('getRates', () => {
  it('returns no cache then resolves fresh rates and persists them', async () => {
    const fetchImpl = freshFetch()
    const result = getRates('USD', { fetchImpl, store })

    expect(result.cached).toBeNull()

    const fresh = await result.fresh
    expect(fresh?.rates.EUR).toBe(0.9)

    const second = getRates('USD', { fetchImpl: failingFetch(), store })
    expect(second.cached?.rates.EUR).toBe(0.9)
  })

  it('serves the cached snapshot immediately while refreshing', async () => {
    const cached: RatesSnapshot = {
      base: 'USD',
      date: '2026-06-20',
      rates: { EUR: 0.8 },
      fetchedAt: 1,
    }
    saveSnapshot(cached, store)

    const result = getRates('USD', { fetchImpl: freshFetch(), store })
    expect(result.cached?.rates.EUR).toBe(0.8)

    const fresh = await result.fresh
    expect(fresh?.rates.EUR).toBe(0.9)
  })

  it('falls back to the cached snapshot when the fetch fails', async () => {
    const cached: RatesSnapshot = {
      base: 'USD',
      date: '2026-06-20',
      rates: { EUR: 0.8 },
      fetchedAt: 1,
    }
    saveSnapshot(cached, store)

    const result = getRates('USD', { fetchImpl: failingFetch(), store })
    const fresh = await result.fresh
    expect(fresh?.rates.EUR).toBe(0.8)
  })

  it('resolves fresh to null when there is no cache and the fetch fails', async () => {
    const result = getRates('USD', { fetchImpl: failingFetch(), store })
    expect(result.cached).toBeNull()
    expect(await result.fresh).toBeNull()
  })
})

describe('refreshRates', () => {
  it('fetches and persists a new snapshot', async () => {
    const snapshot = await refreshRates('USD', { fetchImpl: freshFetch(), store })
    expect(snapshot?.rates.EUR).toBe(0.9)

    const offline = await refreshRates('USD', { fetchImpl: failingFetch(), store })
    expect(offline?.rates.EUR).toBe(0.9)
  })

  it('returns null when offline with no cache', async () => {
    expect(await refreshRates('USD', { fetchImpl: failingFetch(), store })).toBeNull()
  })
})
