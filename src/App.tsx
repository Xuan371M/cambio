import { useState } from 'react'
import './fonts.css'
import './App.css'
import { APP_NAME, APP_TAGLINE, NAV_ADD, NAV_BOARD, NAV_SETTINGS } from './copy'
import BoardScreen from './screens/BoardScreen'
import PickerScreen from './screens/PickerScreen'
import SettingsScreen from './screens/SettingsScreen'
import { useRates } from './state/useRates'

type Tab = 'board' | 'settings'

type Picker = { mode: 'add' } | { mode: 'base' } | null

export default function App() {
  const rates = useRates()
  const [tab, setTab] = useState<Tab>('board')
  const [picker, setPicker] = useState<Picker>(null)

  function openAdd() {
    setPicker({ mode: 'add' })
  }

  function openBase() {
    setPicker({ mode: 'base' })
  }

  function closePicker() {
    setPicker(null)
  }

  function handlePicked(code: string) {
    if (picker === null) {
      return
    }
    if (picker.mode === 'add') {
      rates.addPinned(code)
    } else {
      rates.setBase(code)
    }
    setPicker(null)
  }

  return (
    <div className="app">
      <div className="paper-grain" aria-hidden="true" />
      <header className="app-bar">
        <div className="app-wordmark">
          <span className="app-name">{APP_NAME}</span>
          <span className="app-tagline">{APP_TAGLINE}</span>
        </div>
        <span className="app-stamp" aria-hidden="true">
          <span className="app-stamp-arrows">FX</span>
          <span className="app-stamp-line">bureau de change</span>
        </span>
      </header>

      <main className="app-main">
        {tab === 'board' ? (
          <BoardScreen
            rates={rates}
            onAdd={openAdd}
            onChooseBase={openBase}
            onRemoveAds={() => setTab('settings')}
          />
        ) : (
          <SettingsScreen rates={rates} onChooseBase={openBase} />
        )}
      </main>

      <nav className="tab-bar">
        <button
          type="button"
          className={tab === 'board' ? 'tab tab-active' : 'tab'}
          onClick={() => setTab('board')}
        >
          {NAV_BOARD}
        </button>
        <button type="button" className="tab tab-new" onClick={openAdd}>
          {NAV_ADD}
        </button>
        <button
          type="button"
          className={tab === 'settings' ? 'tab tab-active' : 'tab'}
          onClick={() => setTab('settings')}
        >
          {NAV_SETTINGS}
        </button>
      </nav>

      {picker !== null ? (
        <PickerScreen
          mode={picker.mode}
          baseCurrency={rates.settings.baseCurrency}
          pinnedCodes={rates.settings.pinnedCodes}
          onPick={handlePicked}
          onCancel={closePicker}
        />
      ) : null}
    </div>
  )
}
