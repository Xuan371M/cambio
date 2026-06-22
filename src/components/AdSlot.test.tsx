import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import AdSlot from './AdSlot'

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

describe('AdSlot', () => {
  it('shows a reserved placeholder to free users', () => {
    render(<AdSlot unlocked={false} />)
    expect(container.querySelector('.ad-slot')).not.toBeNull()
    expect(container.querySelector('.ad-slot-frame')).not.toBeNull()
  })

  it('renders nothing once unlocked', () => {
    render(<AdSlot unlocked={true} />)
    expect(container.querySelector('.ad-slot')).toBeNull()
  })

  it('routes the remove affordance to its handler', () => {
    let asked = 0
    render(<AdSlot unlocked={false} onRemoveAds={() => (asked += 1)} />)
    const remove = container.querySelector('.ad-slot-remove') as HTMLButtonElement
    act(() => {
      remove.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(asked).toBe(1)
  })

  it('omits the remove affordance when no handler is given', () => {
    render(<AdSlot unlocked={false} />)
    expect(container.querySelector('.ad-slot-remove')).toBeNull()
  })
})
