import { useCallback, useEffect, useMemo, useState } from 'react'
import { getRates, isSnapshotStale, refreshRates } from '../logic/ratesService'
import { isKnownCurrency } from '../logic/currencies'
import { loadSettings, loadSnapshot, saveSettings } from '../storage/store'
import { type RatesSnapshot, type Settings } from '../logic/types'
import { requestPlus, restorePlus, type UnlockResult } from '../purchase/purchase'

export type RatesState = {
  ready: boolean
  settings: Settings
  snapshot: RatesSnapshot | null
  loading: boolean
  stale: boolean
  unlocked: boolean
  setBase: (code: string) => void
  addPinned: (code: string) => void
  removePinned: (code: string) => void
  reorderPinned: (from: number, to: number) => void
  setUnlocked: (value: boolean) => void
  unlockPlus: () => Promise<UnlockResult>
  restorePurchase: () => Promise<UnlockResult>
  refresh: () => Promise<void>
}

function moveItem(codes: string[], from: number, to: number): string[] {
  if (from < 0 || from >= codes.length || to < 0 || to >= codes.length || from === to) {
    return codes
  }

  const next = [...codes]
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved)
  return next
}

export function useRates(): RatesState {
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const [snapshot, setSnapshot] = useState<RatesSnapshot | null>(() =>
    loadSnapshot(loadSettings().baseCurrency),
  )
  const [loading, setLoading] = useState(true)

  const persist = useCallback((next: Settings) => {
    setSettings(next)
    saveSettings(next)
  }, [])

  useEffect(() => {
    let active = true

    const { cached, fresh } = getRates(settings.baseCurrency)

    Promise.resolve()
      .then(() => {
        if (active && cached !== null) {
          setSnapshot(cached)
        }
        return fresh
      })
      .then((result) => {
        if (active && result !== null) {
          setSnapshot(result)
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [settings.baseCurrency])

  const setBase = useCallback(
    (code: string) => {
      if (!isKnownCurrency(code)) {
        return
      }
      persist({ ...settings, baseCurrency: code })
    },
    [persist, settings],
  )

  const addPinned = useCallback(
    (code: string) => {
      if (!isKnownCurrency(code) || settings.pinnedCodes.includes(code)) {
        return
      }
      persist({ ...settings, pinnedCodes: [...settings.pinnedCodes, code] })
    },
    [persist, settings],
  )

  const removePinned = useCallback(
    (code: string) => {
      persist({ ...settings, pinnedCodes: settings.pinnedCodes.filter((item) => item !== code) })
    },
    [persist, settings],
  )

  const reorderPinned = useCallback(
    (from: number, to: number) => {
      persist({ ...settings, pinnedCodes: moveItem(settings.pinnedCodes, from, to) })
    },
    [persist, settings],
  )

  const setUnlocked = useCallback(
    (value: boolean) => {
      persist({ ...settings, unlocked: value })
    },
    [persist, settings],
  )

  const unlockPlus = useCallback(async (): Promise<UnlockResult> => {
    const result = await requestPlus()
    if (result === 'granted') {
      persist({ ...settings, unlocked: true })
    }
    return result
  }, [persist, settings])

  const restorePurchase = useCallback(async (): Promise<UnlockResult> => {
    const result = await restorePlus()
    if (result === 'granted') {
      persist({ ...settings, unlocked: true })
    }
    return result
  }, [persist, settings])

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const result = await refreshRates(settings.baseCurrency)
      if (result !== null) {
        setSnapshot(result)
      }
    } finally {
      setLoading(false)
    }
  }, [settings.baseCurrency])

  const stale = useMemo(() => isSnapshotStale(snapshot), [snapshot])

  return {
    ready: true,
    settings,
    snapshot,
    loading,
    stale,
    unlocked: settings.unlocked,
    setBase,
    addPinned,
    removePinned,
    reorderPinned,
    setUnlocked,
    unlockPlus,
    restorePurchase,
    refresh,
  }
}
