import { describe, expect, it } from 'vitest'
import { PLUS_PRODUCT_ID, adsEnabled, adsRemoved } from './entitlements'

describe('product id', () => {
  it('uses the cambio_plus product id', () => {
    expect(PLUS_PRODUCT_ID).toBe('cambio_plus')
  })
})

describe('adsEnabled', () => {
  it('shows ads to free users', () => {
    expect(adsEnabled(false)).toBe(true)
  })

  it('hides ads once unlocked', () => {
    expect(adsEnabled(true)).toBe(false)
  })
})

describe('adsRemoved', () => {
  it('reports ads removed only when unlocked', () => {
    expect(adsRemoved(true)).toBe(true)
    expect(adsRemoved(false)).toBe(false)
  })

  it('is the inverse of adsEnabled', () => {
    expect(adsRemoved(true)).toBe(!adsEnabled(true))
    expect(adsRemoved(false)).toBe(!adsEnabled(false))
  })
})
