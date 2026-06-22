import { describe, expect, it } from 'vitest'
import { convert, convertPinned, formatMoney } from './convert'
import type { RatesSnapshot } from './types'

const snapshot: RatesSnapshot = {
  base: 'USD',
  date: '2026-06-22',
  rates: {
    EUR: 0.9,
    GBP: 0.8,
    JPY: 150,
    BHD: 0.376,
  },
  fetchedAt: 1000,
}

describe('convert', () => {
  it('returns the same amount for identity', () => {
    expect(convert(100, 'USD', 'USD', snapshot)).toBe(100)
    expect(convert(100, 'EUR', 'EUR', snapshot)).toBe(100)
  })

  it('converts from the base to a target', () => {
    expect(convert(100, 'USD', 'EUR', snapshot)).toBeCloseTo(90, 10)
    expect(convert(2, 'USD', 'JPY', snapshot)).toBeCloseTo(300, 10)
  })

  it('converts from a target back to the base', () => {
    expect(convert(90, 'EUR', 'USD', snapshot)).toBeCloseTo(100, 10)
    expect(convert(300, 'JPY', 'USD', snapshot)).toBeCloseTo(2, 10)
  })

  it('converts across two non-base currencies both directions', () => {
    const eurToGbp = convert(100, 'EUR', 'GBP', snapshot)
    expect(eurToGbp).toBeCloseTo((100 / 0.9) * 0.8, 10)

    const gbpToEur = convert(eurToGbp as number, 'GBP', 'EUR', snapshot)
    expect(gbpToEur).toBeCloseTo(100, 10)
  })

  it('returns null for an unknown from code', () => {
    expect(convert(100, 'XXX', 'USD', snapshot)).toBeNull()
  })

  it('returns null for an unknown to code', () => {
    expect(convert(100, 'USD', 'XXX', snapshot)).toBeNull()
  })

  it('returns null for a non finite amount', () => {
    expect(convert(Number.NaN, 'USD', 'EUR', snapshot)).toBeNull()
    expect(convert(Number.POSITIVE_INFINITY, 'USD', 'EUR', snapshot)).toBeNull()
  })
})

describe('convertPinned', () => {
  it('computes all conversions for a pinned list at once', () => {
    const results = convertPinned(100, 'USD', ['EUR', 'JPY', 'XXX'], snapshot)
    expect(results).toHaveLength(3)
    expect(results[0]).toEqual({ code: 'EUR', amount: 90 })
    expect(results[1].code).toBe('JPY')
    expect(results[1].amount).toBeCloseTo(15000, 10)
    expect(results[2]).toEqual({ code: 'XXX', amount: null })
  })
})

describe('formatMoney', () => {
  it('formats two decimal currencies with grouping', () => {
    expect(formatMoney(1234.5, 'USD')).toBe('1,234.50')
    expect(formatMoney(0.1, 'EUR')).toBe('0.10')
  })

  it('formats a zero decimal currency without fraction digits', () => {
    expect(formatMoney(15000, 'JPY')).toBe('15,000')
    expect(formatMoney(15000.7, 'JPY')).toBe('15,001')
  })

  it('formats a three decimal currency', () => {
    expect(formatMoney(1.234, 'BHD')).toBe('1.234')
    expect(formatMoney(1234.5, 'BHD')).toBe('1,234.500')
    expect(formatMoney(10, 'KWD')).toBe('10.000')
  })

  it('falls back to two decimals for an unknown code', () => {
    expect(formatMoney(5, 'XXX')).toBe('5.00')
  })

  it('returns an empty string for a non finite amount', () => {
    expect(formatMoney(Number.NaN, 'USD')).toBe('')
  })
})
