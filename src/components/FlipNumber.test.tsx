import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import FlipNumber from './FlipNumber'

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

describe('FlipNumber', () => {
  it('exposes the plain value as readable text', () => {
    render(<FlipNumber value="1,234.50" />)
    const value = container.querySelector('.flap-value')
    expect(value?.textContent).toBe('1,234.50')
  })

  it('renders one reel per digit and one separator per non digit', () => {
    render(<FlipNumber value="16,178" />)
    expect(container.querySelectorAll('.flap-cell').length).toBe(5)
    expect(container.querySelectorAll('.flap-sep').length).toBe(1)
  })

  it('gives each reel a full strip of ten digits', () => {
    render(<FlipNumber value="9" />)
    const reel = container.querySelector('.flap-reel') as HTMLElement
    expect(reel.querySelectorAll('.flap-digit').length).toBe(10)
    expect(reel.style.transform).toBe('translateY(-90%)')
  })

  it('positions each reel by its digit value', () => {
    render(<FlipNumber value="50" />)
    const reels = container.querySelectorAll('.flap-reel')
    expect((reels[0] as HTMLElement).style.transform).toBe('translateY(-50%)')
    expect((reels[1] as HTMLElement).style.transform).toBe('translateY(-0%)')
  })

  it('updates the reels and the value when the prop changes', () => {
    render(<FlipNumber value="1" />)
    expect((container.querySelector('.flap-reel') as HTMLElement).style.transform).toBe(
      'translateY(-10%)',
    )
    render(<FlipNumber value="8" />)
    expect(container.querySelector('.flap-value')?.textContent).toBe('8')
    expect((container.querySelector('.flap-reel') as HTMLElement).style.transform).toBe(
      'translateY(-80%)',
    )
  })

  it('handles a shorter then longer value without leftover cells', () => {
    render(<FlipNumber value="5" />)
    expect(container.querySelectorAll('.flap-cell').length).toBe(1)
    render(<FlipNumber value="1,250" />)
    expect(container.querySelectorAll('.flap-cell').length).toBe(4)
    expect(container.querySelectorAll('.flap-sep').length).toBe(1)
  })

  it('renders nothing breakable for an empty value', () => {
    render(<FlipNumber value="" />)
    expect(container.querySelector('.flap-value')?.textContent).toBe('')
    expect(container.querySelectorAll('.flap-cell').length).toBe(0)
  })
})
