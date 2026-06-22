import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import PickerScreen from './PickerScreen'
import { CURRENCIES } from '../logic/currencies'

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

function setSearch(value: string) {
  const input = container.querySelector('.picker-search-input') as HTMLInputElement
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    'value',
  )?.set
  act(() => {
    setter?.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

function codes(): string[] {
  return Array.from(container.querySelectorAll('.picker-code')).map(
    (node) => node.textContent ?? '',
  )
}

describe('PickerScreen', () => {
  it('excludes the base and pinned currencies in add mode', () => {
    render(
      <PickerScreen
        mode="add"
        baseCurrency="USD"
        pinnedCodes={['EUR', 'GBP']}
        onPick={() => {}}
        onCancel={() => {}}
      />,
    )
    const shown = codes()
    expect(shown).not.toContain('USD')
    expect(shown).not.toContain('EUR')
    expect(shown).not.toContain('GBP')
    expect(shown).toContain('JPY')
  })

  it('filters by code as you type', () => {
    render(
      <PickerScreen
        mode="add"
        baseCurrency="USD"
        pinnedCodes={[]}
        onPick={() => {}}
        onCancel={() => {}}
      />,
    )
    setSearch('jp')
    expect(codes()).toEqual(['JPY'])
  })

  it('filters by name as you type', () => {
    render(
      <PickerScreen
        mode="add"
        baseCurrency="USD"
        pinnedCodes={[]}
        onPick={() => {}}
        onCancel={() => {}}
      />,
    )
    setSearch('swiss')
    expect(codes()).toEqual(['CHF'])
  })

  it('shows every currency in base mode and highlights the current base', () => {
    render(
      <PickerScreen
        mode="base"
        baseCurrency="USD"
        pinnedCodes={['EUR']}
        onPick={() => {}}
        onCancel={() => {}}
      />,
    )
    expect(codes().length).toBe(CURRENCIES.length)
    const active = container.querySelector('.picker-row-active .picker-code')
    expect(active?.textContent).toBe('USD')
  })

  it('reports an empty search result', () => {
    render(
      <PickerScreen
        mode="add"
        baseCurrency="USD"
        pinnedCodes={[]}
        onPick={() => {}}
        onCancel={() => {}}
      />,
    )
    setSearch('zzzz')
    expect(container.querySelector('.picker-empty')).not.toBeNull()
    expect(container.querySelector('.picker-list')).toBeNull()
  })

  it('emits the picked code', () => {
    let picked = ''
    render(
      <PickerScreen
        mode="add"
        baseCurrency="USD"
        pinnedCodes={[]}
        onPick={(code) => (picked = code)}
        onCancel={() => {}}
      />,
    )
    setSearch('jpy')
    const row = container.querySelector('.picker-row') as HTMLButtonElement
    act(() => {
      row.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(picked).toBe('JPY')
  })
})
