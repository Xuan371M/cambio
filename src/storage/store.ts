import { isKnownCurrency } from '../logic/currencies'
import { DEFAULT_SETTINGS, type RatesSnapshot, type Settings } from '../logic/types'

export const SETTINGS_KEY = 'cambio.settings'

export const SNAPSHOT_KEY_PREFIX = 'cambio.snapshot.'

export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

function activeStore(store?: Store): Store | null {
  if (store !== undefined) {
    return store
  }

  if (typeof localStorage === 'undefined') {
    return null
  }

  return localStorage
}

function readJson<T>(store: Store, key: string): T | null {
  const raw = store.getItem(key)
  if (raw === null) {
    return null
  }

  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function snapshotKey(base: string): string {
  return `${SNAPSHOT_KEY_PREFIX}${base}`
}

function sanitizeSettings(value: Partial<Settings> | null): Settings {
  if (value === null) {
    return { ...DEFAULT_SETTINGS, pinnedCodes: [...DEFAULT_SETTINGS.pinnedCodes] }
  }

  const unlocked = value.unlocked === true

  const baseCurrency =
    typeof value.baseCurrency === 'string' && isKnownCurrency(value.baseCurrency)
      ? value.baseCurrency
      : DEFAULT_SETTINGS.baseCurrency

  const pinnedCodes = Array.isArray(value.pinnedCodes)
    ? value.pinnedCodes.filter((code): code is string => typeof code === 'string' && isKnownCurrency(code))
    : [...DEFAULT_SETTINGS.pinnedCodes]

  return { unlocked, baseCurrency, pinnedCodes }
}

function isSnapshot(value: unknown): value is RatesSnapshot {
  if (value === null || typeof value !== 'object') {
    return false
  }

  const record = value as Record<string, unknown>
  return (
    typeof record.base === 'string' &&
    typeof record.date === 'string' &&
    typeof record.fetchedAt === 'number' &&
    record.rates !== null &&
    typeof record.rates === 'object'
  )
}

export function loadSettings(store?: Store): Settings {
  const target = activeStore(store)
  if (target === null) {
    return { ...DEFAULT_SETTINGS, pinnedCodes: [...DEFAULT_SETTINGS.pinnedCodes] }
  }

  return sanitizeSettings(readJson<Partial<Settings>>(target, SETTINGS_KEY))
}

export function saveSettings(settings: Settings, store?: Store): void {
  const target = activeStore(store)
  if (target === null) {
    return
  }

  target.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

export function loadSnapshot(base: string, store?: Store): RatesSnapshot | null {
  const target = activeStore(store)
  if (target === null) {
    return null
  }

  const value = readJson<unknown>(target, snapshotKey(base))
  return isSnapshot(value) ? value : null
}

export function saveSnapshot(snapshot: RatesSnapshot, store?: Store): void {
  const target = activeStore(store)
  if (target === null) {
    return
  }

  target.setItem(snapshotKey(snapshot.base), JSON.stringify(snapshot))
}
