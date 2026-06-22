import { useMemo, useState } from 'react'
import {
  BOARD_ADD_ACTION,
  BOARD_AMOUNT_LABEL,
  BOARD_BASE_LABEL,
  BOARD_EMPTY_ACTION,
  BOARD_EMPTY_BODY,
  BOARD_EMPTY_TITLE,
  BOARD_PINNED_LABEL,
  BOARD_REMOVE_LABEL,
  BOARD_SWAP_HINT,
  BOARD_TITLE,
  BOARD_UNAVAILABLE,
  DATELINE_NONE,
  DATELINE_PENDING,
  DATELINE_PREFIX,
  REFRESH_ACTION,
  REFRESH_BUSY,
  STALE_NOTE,
} from '../copy'
import { convertPinned, formatMoney } from '../logic/convert'
import { findCurrency } from '../logic/currencies'
import FlipNumber from '../components/FlipNumber'
import AdSlot from '../components/AdSlot'
import type { RatesState } from '../state/useRates'

type BoardScreenProps = {
  rates: RatesState
  onAdd: () => void
  onChooseBase: () => void
  onRemoveAds?: () => void
}

function parseAmount(value: string): number {
  if (value.trim().length === 0) {
    return 0
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function symbolFor(code: string): string {
  const currency = findCurrency(code)
  return currency === undefined ? code : currency.symbol
}

function nameFor(code: string): string {
  const currency = findCurrency(code)
  return currency === undefined ? code : currency.name
}

export default function BoardScreen({ rates, onAdd, onChooseBase, onRemoveAds }: BoardScreenProps) {
  const { settings, snapshot, loading, stale, refresh, unlocked } = rates
  const [amountText, setAmountText] = useState('100')

  const amount = parseAmount(amountText)

  const rows = useMemo(() => {
    if (snapshot === null) {
      return settings.pinnedCodes.map((code) => ({ code, amount: null }))
    }
    return convertPinned(amount, settings.baseCurrency, settings.pinnedCodes, snapshot)
  }, [amount, settings.baseCurrency, settings.pinnedCodes, snapshot])

  function dateline() {
    if (snapshot !== null && snapshot.date.length > 0) {
      return `${DATELINE_PREFIX} ${snapshot.date}`
    }
    if (loading) {
      return DATELINE_PENDING
    }
    return DATELINE_NONE
  }

  return (
    <section className="screen board-screen">
      <div className="screen-head">
        <h2 className="screen-title">{BOARD_TITLE}</h2>
        <button
          type="button"
          className="refresh-button"
          onClick={() => void refresh()}
          disabled={loading}
        >
          {loading ? REFRESH_BUSY : REFRESH_ACTION}
        </button>
      </div>

      <div className="entry">
        <span className="entry-label">{BOARD_AMOUNT_LABEL}</span>
        <div className="entry-field">
          <button type="button" className="base-chip" onClick={onChooseBase}>
            <span className="base-chip-key">{BOARD_BASE_LABEL}</span>
            <span className="base-chip-code">{settings.baseCurrency}</span>
            <span className="base-chip-symbol">{symbolFor(settings.baseCurrency)}</span>
          </button>
          <input
            className="entry-input num"
            inputMode="decimal"
            type="text"
            value={amountText}
            onChange={(event) => setAmountText(event.target.value)}
            aria-label={BOARD_AMOUNT_LABEL}
          />
        </div>
        <span className="entry-base-name">{nameFor(settings.baseCurrency)}</span>
      </div>

      <div className="dateline">
        <span className="dateline-text num">{dateline()}</span>
        {stale ? <span className="dateline-stale">{STALE_NOTE}</span> : null}
      </div>

      {settings.pinnedCodes.length === 0 ? (
        <div className="empty">
          <span className="empty-title">{BOARD_EMPTY_TITLE}</span>
          <p className="empty-body">{BOARD_EMPTY_BODY}</p>
          <button type="button" className="action-primary" onClick={onAdd}>
            {BOARD_EMPTY_ACTION}
          </button>
        </div>
      ) : (
        <>
          <div className="rule">
            <span className="rule-label">{BOARD_PINNED_LABEL}</span>
            <span className="rule-line" />
            <span className="rule-hint">{BOARD_SWAP_HINT}</span>
          </div>
          <ul className="rate-list">
            {rows.map((row) => (
              <li key={row.code} className="rate-item">
                <button
                  type="button"
                  className="rate-row"
                  onClick={() => rates.setBase(row.code)}
                >
                  <span className="rate-chip">
                    <span className="rate-code">{row.code}</span>
                    <span className="rate-name">{nameFor(row.code)}</span>
                  </span>
                  <span className="rate-figure num">
                    {row.amount === null ? (
                      <span className="rate-missing">{BOARD_UNAVAILABLE}</span>
                    ) : (
                      <span className="rate-board">
                        <span className="rate-symbol">{symbolFor(row.code)}</span>
                        <FlipNumber value={formatMoney(row.amount, row.code)} />
                      </span>
                    )}
                  </span>
                </button>
                <button
                  type="button"
                  className="rate-remove"
                  aria-label={`${BOARD_REMOVE_LABEL} ${row.code}`}
                  onClick={() => rates.removePinned(row.code)}
                >
                  {BOARD_REMOVE_LABEL}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="action-secondary board-add" onClick={onAdd}>
            {BOARD_ADD_ACTION}
          </button>
        </>
      )}

      <AdSlot unlocked={unlocked} onRemoveAds={onRemoveAds} />
    </section>
  )
}
