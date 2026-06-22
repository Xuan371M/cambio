import { describe, expect, it, vi } from 'vitest'
import {
  FRANKFURTER_FALLBACK,
  FRANKFURTER_PRIMARY,
  fetchRates,
  type FetchLike,
} from './ratesClient'

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: async () => body,
  } as Response

}

describe('fetchRates', () => {
  it('calls the primary endpoint with the base query and parses the snapshot', async () => {
    const fetchImpl: FetchLike = vi.fn(async () =>
      jsonResponse({ base: 'USD', date: '2026-06-22', rates: { EUR: 0.9, JPY: 150 } }),
    )

    const snapshot = await fetchRates('USD', fetchImpl)

    expect(fetchImpl).toHaveBeenCalledTimes(1)
    expect((fetchImpl as ReturnType<typeof vi.fn>).mock.calls[0][0]).toBe(
      `${FRANKFURTER_PRIMARY}?base=USD`,
    )
    expect(snapshot.base).toBe('USD')
    expect(snapshot.date).toBe('2026-06-22')
    expect(snapshot.rates.EUR).toBe(0.9)
    expect(typeof snapshot.fetchedAt).toBe('number')
  })

  it('falls back to the secondary endpoint when the primary fails', async () => {
    const fetchImpl = vi
      .fn<FetchLike>()
      .mockResolvedValueOnce(jsonResponse({}, false, 500))
      .mockResolvedValueOnce(jsonResponse({ base: 'EUR', date: '2026-06-22', rates: { USD: 1.1 } }))

    const snapshot = await fetchRates('EUR', fetchImpl)

    expect(fetchImpl).toHaveBeenCalledTimes(2)
    expect(fetchImpl.mock.calls[1][0]).toBe(`${FRANKFURTER_FALLBACK}?from=EUR`)
    expect(snapshot.base).toBe('EUR')
    expect(snapshot.rates.USD).toBe(1.1)
  })

  it('drops non numeric and non positive rate values defensively', async () => {
    const fetchImpl: FetchLike = vi.fn(async () =>
      jsonResponse({
        base: 'USD',
        date: '2026-06-22',
        rates: { EUR: 0.9, BAD: 'x', ZERO: 0, NEG: -1 },
      }),
    )

    const snapshot = await fetchRates('USD', fetchImpl)

    expect(snapshot.rates.EUR).toBe(0.9)
    expect(snapshot.rates.BAD).toBeUndefined()
    expect(snapshot.rates.ZERO).toBeUndefined()
    expect(snapshot.rates.NEG).toBeUndefined()
  })

  it('throws when both endpoints return an invalid payload', async () => {
    const fetchImpl: FetchLike = vi.fn(async () => jsonResponse({ nope: true }))
    await expect(fetchRates('USD', fetchImpl)).rejects.toThrow()
  })
})
