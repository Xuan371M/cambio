import { beforeEach, describe, expect, it } from 'vitest'
import {
  SETTINGS_KEY,
  loadSettings,
  loadSnapshot,
  saveSettings,
  saveSnapshot,
  type Store,
} from './store'
import { DEFAULT_SETTINGS, type RatesSnapshot, type Settings } from '../logic/types'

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

let store: Store

beforeEach(() => {
  store = memoryStore()
})

describe('settings persistence', () => {
  it('returns defaults when nothing is stored', () => {
    expect(loadSettings(store)).toEqual(DEFAULT_SETTINGS)
  })

  it('round trips a settings object', () => {
    const settings: Settings = { unlocked: true, baseCurrency: 'EUR', pinnedCodes: ['USD', 'JPY'] }
    saveSettings(settings, store)
    expect(loadSettings(store)).toEqual(settings)
  })

  it('sanitizes an unknown base and bad pinned codes', () => {
    store.setItem(
      SETTINGS_KEY,
      JSON.stringify({ unlocked: 'yes', baseCurrency: 'XXX', pinnedCodes: ['EUR', 'XXX', 5] }),
    )

    const loaded = loadSettings(store)
    expect(loaded.unlocked).toBe(false)
    expect(loaded.baseCurrency).toBe(DEFAULT_SETTINGS.baseCurrency)
    expect(loaded.pinnedCodes).toEqual(['EUR'])
  })

  it('recovers from corrupt json', () => {
    store.setItem(SETTINGS_KEY, '{not json')
    expect(loadSettings(store)).toEqual(DEFAULT_SETTINGS)
  })
})

describe('snapshot persistence', () => {
  const snapshot: RatesSnapshot = {
    base: 'USD',
    date: '2026-06-22',
    rates: { EUR: 0.9 },
    fetchedAt: 1234,
  }

  it('round trips a snapshot keyed by base', () => {
    saveSnapshot(snapshot, store)
    expect(loadSnapshot('USD', store)).toEqual(snapshot)
    expect(loadSnapshot('EUR', store)).toBeNull()
  })

  it('returns null for a malformed stored snapshot', () => {
    store.setItem('cambio.snapshot.USD', JSON.stringify({ base: 'USD' }))
    expect(loadSnapshot('USD', store)).toBeNull()
  })
})
