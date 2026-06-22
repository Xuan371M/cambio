import { useState } from 'react'
import {
  ABOUT_BODY,
  APP_VERSION,
  DATELINE_NONE,
  DATELINE_PENDING,
  DATELINE_PREFIX,
  NAV_SETTINGS,
  PLUS_BENEFIT_ADS,
  PLUS_BENEFIT_ONCE,
  PLUS_BODY,
  PLUS_DONE_BODY,
  PLUS_DONE_TITLE,
  PLUS_RESTORE,
  PLUS_SECTION_LABEL,
  PLUS_UNAVAILABLE,
  PLUS_UNLOCK,
  REFRESH_ACTION,
  REFRESH_BUSY,
  SETTINGS_ABOUT_LABEL,
  SETTINGS_BASE_BODY,
  SETTINGS_BASE_LABEL,
  SETTINGS_MOVE_DOWN,
  SETTINGS_MOVE_UP,
  SETTINGS_PINNED_BODY,
  SETTINGS_PINNED_EMPTY,
  SETTINGS_PINNED_LABEL,
  SETTINGS_RATES_BODY,
  SETTINGS_RATES_LABEL,
  SETTINGS_REMOVE,
  SETTINGS_VERSION_LABEL,
} from '../copy'
import { findCurrency } from '../logic/currencies'
import type { RatesState } from '../state/useRates'

type SettingsScreenProps = {
  rates: RatesState
  onChooseBase: () => void
}

function nameFor(code: string): string {
  const currency = findCurrency(code)
  return currency === undefined ? code : currency.name
}

export default function SettingsScreen({ rates, onChooseBase }: SettingsScreenProps) {
  const { settings, snapshot, loading, refresh, reorderPinned, removePinned, unlocked, unlockPlus, restorePurchase } =
    rates
  const [plusMessage, setPlusMessage] = useState('')

  function handleUnlock() {
    setPlusMessage('')
    void unlockPlus().then((result) => {
      if (result !== 'granted') {
        setPlusMessage(PLUS_UNAVAILABLE)
      }
    })
  }

  function handleRestore() {
    setPlusMessage('')
    void restorePurchase().then((result) => {
      if (result !== 'granted') {
        setPlusMessage(PLUS_UNAVAILABLE)
      }
    })
  }

  function ratesLine() {
    if (snapshot !== null && snapshot.date.length > 0) {
      return `${DATELINE_PREFIX} ${snapshot.date}`
    }
    if (loading) {
      return DATELINE_PENDING
    }
    return DATELINE_NONE
  }

  return (
    <section className="screen settings-screen">
      <h2 className="screen-title">{NAV_SETTINGS}</h2>

      <div className="settings-group">
        <span className="section-label">{PLUS_SECTION_LABEL}</span>
        {unlocked ? (
          <div className="plus-done">
            <span className="plus-done-title">{PLUS_DONE_TITLE}</span>
            <p className="plus-done-body">{PLUS_DONE_BODY}</p>
          </div>
        ) : (
          <div className="plus-offer">
            <p className="plus-body">{PLUS_BODY}</p>
            <ul className="plus-benefits">
              <li className="plus-benefit">{PLUS_BENEFIT_ADS}</li>
              <li className="plus-benefit">{PLUS_BENEFIT_ONCE}</li>
            </ul>
            <div className="plus-actions">
              <button type="button" className="action-primary" onClick={handleUnlock}>
                {PLUS_UNLOCK}
              </button>
              <button type="button" className="action-secondary" onClick={handleRestore}>
                {PLUS_RESTORE}
              </button>
            </div>
            {plusMessage.length > 0 ? <p className="plus-note">{plusMessage}</p> : null}
          </div>
        )}
      </div>

      <div className="settings-group">
        <span className="section-label">{SETTINGS_BASE_LABEL}</span>
        <button type="button" className="settings-base-row" onClick={onChooseBase}>
          <span className="settings-base-code">{settings.baseCurrency}</span>
          <span className="settings-base-name">{nameFor(settings.baseCurrency)}</span>
        </button>
        <p className="settings-body">{SETTINGS_BASE_BODY}</p>
      </div>

      <div className="settings-group">
        <span className="section-label">{SETTINGS_PINNED_LABEL}</span>
        <p className="settings-body">{SETTINGS_PINNED_BODY}</p>
        {settings.pinnedCodes.length === 0 ? (
          <p className="settings-empty">{SETTINGS_PINNED_EMPTY}</p>
        ) : (
          <ul className="manage-list">
            {settings.pinnedCodes.map((code, index) => (
              <li key={code} className="manage-row">
                <span className="manage-chip">
                  <span className="manage-code">{code}</span>
                  <span className="manage-name">{nameFor(code)}</span>
                </span>
                <span className="manage-actions">
                  <button
                    type="button"
                    className="manage-button"
                    aria-label={`${SETTINGS_MOVE_UP} ${code}`}
                    disabled={index === 0}
                    onClick={() => reorderPinned(index, index - 1)}
                  >
                    {SETTINGS_MOVE_UP}
                  </button>
                  <button
                    type="button"
                    className="manage-button"
                    aria-label={`${SETTINGS_MOVE_DOWN} ${code}`}
                    disabled={index === settings.pinnedCodes.length - 1}
                    onClick={() => reorderPinned(index, index + 1)}
                  >
                    {SETTINGS_MOVE_DOWN}
                  </button>
                  <button
                    type="button"
                    className="manage-button manage-remove"
                    aria-label={`${SETTINGS_REMOVE} ${code}`}
                    onClick={() => removePinned(code)}
                  >
                    {SETTINGS_REMOVE}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="settings-group">
        <span className="section-label">{SETTINGS_RATES_LABEL}</span>
        <div className="rates-row">
          <span className="rates-asof num">{ratesLine()}</span>
          <button
            type="button"
            className="action-secondary rates-refresh"
            onClick={() => void refresh()}
            disabled={loading}
          >
            {loading ? REFRESH_BUSY : REFRESH_ACTION}
          </button>
        </div>
        <p className="settings-body">{SETTINGS_RATES_BODY}</p>
      </div>

      <div className="settings-group">
        <span className="section-label">{SETTINGS_ABOUT_LABEL}</span>
        <p className="settings-body">{ABOUT_BODY}</p>
      </div>

      <div className="settings-group">
        <div className="version-row">
          <span className="settings-label-inline">{SETTINGS_VERSION_LABEL}</span>
          <span className="num">{APP_VERSION}</span>
        </div>
      </div>
    </section>
  )
}
