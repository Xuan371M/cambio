import { describe, expect, it } from 'vitest'
import {
  CURRENCIES,
  currencyDecimals,
  findCurrency,
  isKnownCurrency,
} from './currencies'

describe('currency list', () => {
  it('bundles at least forty currencies', () => {
    expect(CURRENCIES.length).toBeGreaterThanOrEqual(40)
  })

  it('uses unique iso 4217 codes', () => {
    const codes = CURRENCIES.map((currency) => currency.code)
    expect(new Set(codes).size).toBe(codes.length)
    for (const code of codes) {
      expect(code).toMatch(/^[A-Z]{3}$/)
    }
  })

  it('carries name, symbol and a sane decimal count', () => {
    for (const currency of CURRENCIES) {
      expect(currency.name.length).toBeGreaterThan(0)
      expect(currency.symbol.length).toBeGreaterThan(0)
      expect([0, 2, 3]).toContain(currency.decimals)
    }
  })

  it('includes the majors and notable decimal edge cases', () => {
    expect(currencyDecimals('USD')).toBe(2)
    expect(currencyDecimals('JPY')).toBe(0)
    expect(currencyDecimals('BHD')).toBe(3)
    expect(currencyDecimals('KWD')).toBe(3)
  })
})

describe('lookups', () => {
  it('finds a known currency', () => {
    expect(findCurrency('USD')?.name).toBe('US Dollar')
  })

  it('returns undefined for an unknown code', () => {
    expect(findCurrency('XXX')).toBeUndefined()
    expect(isKnownCurrency('XXX')).toBe(false)
    expect(isKnownCurrency('EUR')).toBe(true)
  })

  it('defaults unknown decimals to two', () => {
    expect(currencyDecimals('XXX')).toBe(2)
  })
})
