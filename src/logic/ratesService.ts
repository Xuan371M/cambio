import { fetchRates, type FetchLike } from './ratesClient'
import { loadSnapshot, saveSnapshot, type Store } from '../storage/store'
import { DEFAULT_BASE, type RatesSnapshot } from './types'

export const STALE_AFTER_MS = 24 * 60 * 60 * 1000

export type GetRatesResult = {
  cached: RatesSnapshot | null
  fresh: Promise<RatesSnapshot | null>
}

export type GetRatesOptions = {
  fetchImpl?: FetchLike
  store?: Store
}

export function snapshotAgeMs(snapshot: RatesSnapshot, now: number = Date.now()): number {
  return Math.max(0, now - snapshot.fetchedAt)
}

export function isSnapshotStale(
  snapshot: RatesSnapshot | null,
  now: number = Date.now(),
  staleAfterMs: number = STALE_AFTER_MS,
): boolean {
  if (snapshot === null) {
    return true
  }

  return snapshotAgeMs(snapshot, now) >= staleAfterMs
}

export function getRates(base: string = DEFAULT_BASE, options: GetRatesOptions = {}): GetRatesResult {
  const { fetchImpl, store } = options
  const cached = loadSnapshot(base, store)

  const fresh = fetchRates(base, fetchImpl)
    .then((snapshot) => {
      saveSnapshot(snapshot, store)
      return snapshot
    })
    .catch(() => cached)

  return { cached, fresh }
}

export async function refreshRates(
  base: string = DEFAULT_BASE,
  options: GetRatesOptions = {},
): Promise<RatesSnapshot | null> {
  const { fetchImpl, store } = options

  try {
    const snapshot = await fetchRates(base, fetchImpl)
    saveSnapshot(snapshot, store)
    return snapshot
  } catch {
    return loadSnapshot(base, store)
  }
}
