export type RatesSnapshot = {
  base: string
  date: string
  rates: Record<string, number>
  fetchedAt: number
}

export type Settings = {
  unlocked: boolean
  baseCurrency: string
  pinnedCodes: string[]
}

export const DEFAULT_BASE = 'USD'

export const DEFAULT_PINNED: string[] = ['EUR', 'GBP', 'JPY', 'CAD']

export const DEFAULT_SETTINGS: Settings = {
  unlocked: false,
  baseCurrency: DEFAULT_BASE,
  pinnedCodes: [...DEFAULT_PINNED],
}
