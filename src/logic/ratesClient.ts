import { DEFAULT_BASE, type RatesSnapshot } from './types'

export const FRANKFURTER_PRIMARY = 'https://api.frankfurter.dev/v1/latest'

export const FRANKFURTER_FALLBACK = 'https://api.frankfurter.app/latest'

export type FetchLike = (input: string) => Promise<Response>

function primaryUrl(base: string): string {
  return `${FRANKFURTER_PRIMARY}?base=${encodeURIComponent(base)}`
}

function fallbackUrl(base: string): string {
  return `${FRANKFURTER_FALLBACK}?from=${encodeURIComponent(base)}`
}

function parseSnapshot(payload: unknown, requestedBase: string, fetchedAt: number): RatesSnapshot {
  if (payload === null || typeof payload !== 'object') {
    throw new Error('invalid rates payload')
  }

  const record = payload as Record<string, unknown>

  const base = typeof record.base === 'string' ? record.base : requestedBase
  const date = typeof record.date === 'string' ? record.date : ''
  const rawRates = record.rates

  if (rawRates === null || typeof rawRates !== 'object') {
    throw new Error('invalid rates map')
  }

  const rates: Record<string, number> = {}
  for (const [code, value] of Object.entries(rawRates as Record<string, unknown>)) {
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
      rates[code] = value
    }
  }

  return { base, date, rates, fetchedAt }
}

async function requestRates(url: string, base: string, fetchImpl: FetchLike): Promise<RatesSnapshot> {
  const response = await fetchImpl(url)
  if (!response.ok) {
    throw new Error(`rates request failed with status ${response.status}`)
  }

  const payload: unknown = await response.json()
  return parseSnapshot(payload, base, Date.now())
}

export async function fetchRates(
  base: string = DEFAULT_BASE,
  fetchImpl: FetchLike = (input) => fetch(input),
): Promise<RatesSnapshot> {
  try {
    return await requestRates(primaryUrl(base), base, fetchImpl)
  } catch {
    return requestRates(fallbackUrl(base), base, fetchImpl)
  }
}
