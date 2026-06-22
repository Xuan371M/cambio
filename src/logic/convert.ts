import { currencyDecimals } from './currencies'
import type { RatesSnapshot } from './types'

function rateFor(code: string, snapshot: RatesSnapshot): number | null {
  if (code === snapshot.base) {
    return 1
  }

  const rate = snapshot.rates[code]
  if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
    return null
  }

  return rate
}

export function convert(
  amount: number,
  fromCode: string,
  toCode: string,
  snapshot: RatesSnapshot,
): number | null {
  if (!Number.isFinite(amount)) {
    return null
  }

  if (fromCode === toCode) {
    return amount
  }

  const fromRate = rateFor(fromCode, snapshot)
  const toRate = rateFor(toCode, snapshot)

  if (fromRate === null || toRate === null) {
    return null
  }

  const inBase = amount / fromRate
  return inBase * toRate
}

export type PinnedConversion = {
  code: string
  amount: number | null
}

export function convertPinned(
  amount: number,
  fromCode: string,
  codes: string[],
  snapshot: RatesSnapshot,
): PinnedConversion[] {
  return codes.map((code) => ({
    code,
    amount: convert(amount, fromCode, code, snapshot),
  }))
}

export function formatMoney(amount: number, currency: string): string {
  if (!Number.isFinite(amount)) {
    return ''
  }

  const decimals = currencyDecimals(currency)

  const formatter = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: true,
  })

  return formatter.format(amount)
}
