import { useMemo, useState } from 'react'
import {
  PICKER_ALL_PINNED,
  PICKER_BASE_TITLE,
  PICKER_CANCEL,
  PICKER_EMPTY,
  PICKER_SEARCH_LABEL,
  PICKER_SEARCH_PLACEHOLDER,
  PICKER_TITLE,
} from '../copy'
import { CURRENCIES, type Currency } from '../logic/currencies'

type PickerMode = 'add' | 'base'

type PickerScreenProps = {
  mode: PickerMode
  baseCurrency: string
  pinnedCodes: string[]
  onPick: (code: string) => void
  onCancel: () => void
}

function matches(currency: Currency, query: string): boolean {
  if (query.length === 0) {
    return true
  }
  const needle = query.toLowerCase()
  return (
    currency.code.toLowerCase().includes(needle) ||
    currency.name.toLowerCase().includes(needle)
  )
}

export default function PickerScreen({
  mode,
  baseCurrency,
  pinnedCodes,
  onPick,
  onCancel,
}: PickerScreenProps) {
  const [query, setQuery] = useState('')

  const candidates = useMemo(() => {
    if (mode === 'base') {
      return CURRENCIES
    }
    const excluded = new Set([baseCurrency, ...pinnedCodes])
    return CURRENCIES.filter((currency) => !excluded.has(currency.code))
  }, [mode, baseCurrency, pinnedCodes])

  const results = useMemo(
    () => candidates.filter((currency) => matches(currency, query.trim())),
    [candidates, query],
  )

  const title = mode === 'base' ? PICKER_BASE_TITLE : PICKER_TITLE

  const emptyNote = candidates.length === 0 ? PICKER_ALL_PINNED : PICKER_EMPTY

  return (
    <div className="picker-backdrop" onClick={onCancel}>
      <div
        className="picker-sheet"
        role="dialog"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="picker-head">
          <span className="picker-title">{title}</span>
          <button type="button" className="picker-cancel" onClick={onCancel}>
            {PICKER_CANCEL}
          </button>
        </div>

        <label className="picker-search">
          <span className="picker-search-label">{PICKER_SEARCH_LABEL}</span>
          <input
            className="picker-search-input"
            type="text"
            value={query}
            placeholder={PICKER_SEARCH_PLACEHOLDER}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={PICKER_SEARCH_LABEL}
            autoFocus
          />
        </label>

        {results.length === 0 ? (
          <p className="picker-empty">{emptyNote}</p>
        ) : (
          <ul className="picker-list">
            {results.map((currency) => (
              <li key={currency.code}>
                <button
                  type="button"
                  className={
                    mode === 'base' && currency.code === baseCurrency
                      ? 'picker-row picker-row-active'
                      : 'picker-row'
                  }
                  onClick={() => onPick(currency.code)}
                >
                  <span className="picker-code">{currency.code}</span>
                  <span className="picker-name">{currency.name}</span>
                  <span className="picker-symbol num">{currency.symbol}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
