import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')))
  localStorage.clear()
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => {
    root.unmount()
  })
  container.remove()
  vi.unstubAllGlobals()
})

function render(node: React.ReactElement) {
  act(() => {
    root.render(node)
  })
}

describe('App shell', () => {
  it('mounts the board offline without crashing', async () => {
    render(<App />)
    await act(async () => {
      await Promise.resolve()
    })
    expect(container.querySelector('.app-name')?.textContent).toBe('Cambio')
    expect(container.querySelector('.board-screen')).not.toBeNull()
    expect(container.querySelector('.tab-bar')).not.toBeNull()
  })

  it('opens the currency picker from the add tab', async () => {
    render(<App />)
    await act(async () => {
      await Promise.resolve()
    })
    const addTab = container.querySelector('.tab-new') as HTMLButtonElement
    act(() => {
      addTab.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(container.querySelector('.picker-sheet')).not.toBeNull()
  })

  it('switches to the settings tab', async () => {
    render(<App />)
    await act(async () => {
      await Promise.resolve()
    })
    const tabs = container.querySelectorAll('.tab')
    const settingsTab = tabs[tabs.length - 1] as HTMLButtonElement
    act(() => {
      settingsTab.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(container.querySelector('.settings-screen')).not.toBeNull()
  })
})
