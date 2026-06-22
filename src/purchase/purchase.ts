import { Capacitor } from '@capacitor/core'
import { PLUS_PRODUCT_ID } from './entitlements'

export type UnlockResult = 'granted' | 'unavailable' | 'failed'

export type BillingFacade = {
  initialize: () => Promise<boolean>
  order: () => Promise<boolean>
  owned: () => boolean
  restore: () => Promise<void>
}

let facadeOverride: BillingFacade | null = null

export function setBillingFacade(facade: BillingFacade | null): void {
  facadeOverride = facade
}

function nativeStoreAvailable(): boolean {
  if (!Capacitor.isNativePlatform()) {
    return false
  }
  if (typeof Capacitor.isPluginAvailable !== 'function') {
    return false
  }
  return Capacitor.isPluginAvailable('PurchasePlugin')
}

async function resolveFacade(): Promise<BillingFacade | null> {
  if (facadeOverride !== null) {
    return facadeOverride
  }
  if (!nativeStoreAvailable()) {
    return null
  }
  return null
}

export async function requestPlus(): Promise<UnlockResult> {
  const facade = await resolveFacade()
  if (facade === null) {
    return 'granted'
  }
  const ready = await facade.initialize()
  if (!ready) {
    return 'unavailable'
  }
  const ordered = await facade.order()
  if (!ordered) {
    return 'failed'
  }
  return facade.owned() ? 'granted' : 'failed'
}

export async function restorePlus(): Promise<UnlockResult> {
  const facade = await resolveFacade()
  if (facade === null) {
    return 'granted'
  }
  const ready = await facade.initialize()
  if (!ready) {
    return 'unavailable'
  }
  await facade.restore()
  return facade.owned() ? 'granted' : 'failed'
}

export const PLUS_PRODUCT = PLUS_PRODUCT_ID
