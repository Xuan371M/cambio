import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BillingFacade } from './purchase'
import { requestPlus, restorePlus, setBillingFacade } from './purchase'

let nativePlatform = false
let pluginAvailable = false

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    isNativePlatform: () => nativePlatform,
    getPlatform: () => (nativePlatform ? 'ios' : 'web'),
    isPluginAvailable: () => pluginAvailable,
  },
}))

function makeFacade(overrides: Partial<BillingFacade>): BillingFacade {
  return {
    initialize: async () => true,
    order: async () => true,
    owned: () => true,
    restore: async () => {},
    ...overrides,
  }
}

beforeEach(() => {
  nativePlatform = false
  pluginAvailable = false
  setBillingFacade(null)
})

afterEach(() => {
  setBillingFacade(null)
})

describe('web and dev build', () => {
  it('grants the unlock without touching a store', async () => {
    nativePlatform = false
    expect(await requestPlus()).toBe('granted')
  })

  it('grants restore without touching a store', async () => {
    nativePlatform = false
    expect(await restorePlus()).toBe('granted')
  })

  it('grants on native when the store plugin is unavailable', async () => {
    nativePlatform = true
    pluginAvailable = false
    expect(await requestPlus()).toBe('granted')
  })
})

describe('native purchase through an injected facade', () => {
  it('grants when the order succeeds and the product is owned', async () => {
    nativePlatform = true
    setBillingFacade(makeFacade({ order: async () => true, owned: () => true }))
    expect(await requestPlus()).toBe('granted')
  })

  it('fails when the user cancels or the payment errors', async () => {
    nativePlatform = true
    setBillingFacade(makeFacade({ order: async () => false, owned: () => false }))
    expect(await requestPlus()).toBe('failed')
  })

  it('fails when the order completes but ownership is not recorded', async () => {
    nativePlatform = true
    setBillingFacade(makeFacade({ order: async () => true, owned: () => false }))
    expect(await requestPlus()).toBe('failed')
  })

  it('reports unavailable when the store cannot initialize', async () => {
    nativePlatform = true
    setBillingFacade(makeFacade({ initialize: async () => false }))
    expect(await requestPlus()).toBe('unavailable')
  })
})

describe('native restore through an injected facade', () => {
  it('grants when the non-consumable is owned', async () => {
    nativePlatform = true
    setBillingFacade(makeFacade({ owned: () => true }))
    expect(await restorePlus()).toBe('granted')
  })

  it('fails when nothing is owned', async () => {
    nativePlatform = true
    setBillingFacade(makeFacade({ owned: () => false }))
    expect(await restorePlus()).toBe('failed')
  })

  it('reports unavailable when the store cannot initialize', async () => {
    nativePlatform = true
    setBillingFacade(makeFacade({ initialize: async () => false }))
    expect(await restorePlus()).toBe('unavailable')
  })
})
