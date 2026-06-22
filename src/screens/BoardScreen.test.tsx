import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import BoardScreen from './BoardScreen'
import type { RatesState } from '../state/useRates'
import type { RatesSnapshot, Settings } from '../logic/types'

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => {
    root.unmount()
  })
  container.remove()
})

function render(node: React.ReactElement) {
  act(() => {
    root.render(node)
  })
}

const SNAPSHOT: RatesSnapshot = {
  base: 'USD',
  date: '2026-06-20',
  rates: { EUR: 0.9, GBP: 0.8, JPY: 150 },
  fetchedAt: Date.now(),
}

function makeRates(overrides: Partial<RatesState> = {}): RatesState {
  const settings: Settings = {
    unlocked: false,
    baseCurrency: 'USD',
    pinnedCodes: ['EUR', 'GBP'],
  }
  return {
    ready: true,
    settings,
    snapshot: SNAPSHOT,
    loading: false,
    stale: false,
    unlocked: false,
    setBase: () => {},
    addPinned: () => {},
    removePinned: () => {},
    reorderPinned: () => {},
    setUnlocked: () => {},
    unlockPlus: async () => 'granted',
    restorePurchase: async () => 'granted',
    refresh: async () => {},
    ...overrides,
  }
}

function setInput(value: string) {
  const input = container.querySelector('.entry-input') as HTMLInputElement
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    'value',
  )?.set
  act(() => {
    setter?.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

describe('BoardScreen', () => {
  it('renders a converted figure per pinned currency', () => {
    render(<BoardScreen rates={makeRates()} onAdd={() => {}} onChooseBase={() => {}} />)
    const figures = container.querySelectorAll('.rate-figure')
    expect(figures.length).toBe(2)
    expect(figures[0].textContent).toContain('90.00')
    expect(figures[1].textContent).toContain('80.00')
  })

  it('updates every row when the amount changes', () => {
    render(<BoardScreen rates={makeRates()} onAdd={() => {}} onChooseBase={() => {}} />)
    setInput('200')
    const figures = container.querySelectorAll('.rate-figure')
    expect(figures[0].textContent).toContain('180.00')
    expect(figures[1].textContent).toContain('160.00')
  })

  it('swaps the base when a pinned row is tapped', () => {
    let next = ''
    const rates = makeRates({ setBase: (code) => (next = code) })
    render(<BoardScreen rates={rates} onAdd={() => {}} onChooseBase={() => {}} />)
    const row = container.querySelector('.rate-row') as HTMLButtonElement
    act(() => {
      row.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(next).toBe('EUR')
  })

  it('removes a pinned currency from its remove control', () => {
    let removed = ''
    const rates = makeRates({ removePinned: (code) => (removed = code) })
    render(<BoardScreen rates={rates} onAdd={() => {}} onChooseBase={() => {}} />)
    const removeButton = container.querySelector('.rate-remove') as HTMLButtonElement
    act(() => {
      removeButton.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(removed).toBe('EUR')
  })

  it('shows an empty state when nothing is pinned', () => {
    const rates = makeRates({
      settings: { unlocked: false, baseCurrency: 'USD', pinnedCodes: [] },
    })
    render(<BoardScreen rates={rates} onAdd={() => {}} onChooseBase={() => {}} />)
    expect(container.querySelector('.empty')).not.toBeNull()
    expect(container.querySelector('.rate-list')).toBeNull()
  })

  it('surfaces the dateline and a stale note', () => {
    render(
      <BoardScreen rates={makeRates({ stale: true })} onAdd={() => {}} onChooseBase={() => {}} />,
    )
    expect(container.querySelector('.dateline-text')?.textContent).toContain('2026-06-20')
    expect(container.querySelector('.dateline-stale')).not.toBeNull()
  })

  it('marks rows without a rate as unavailable', () => {
    const rates = makeRates({
      settings: { unlocked: false, baseCurrency: 'USD', pinnedCodes: ['EUR', 'CHF'] },
    })
    render(<BoardScreen rates={rates} onAdd={() => {}} onChooseBase={() => {}} />)
    expect(container.querySelector('.rate-missing')).not.toBeNull()
  })
})
