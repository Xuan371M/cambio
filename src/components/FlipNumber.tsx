import { useEffect, useState } from 'react'
import { splitFlapCells } from '../logic/flapCells'

type FlipNumberProps = {
  value: string
  className?: string
}

const REEL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

const STAGGER_MS = 26
const STAGGER_CAP_MS = 260

export default function FlipNumber({ value, className }: FlipNumberProps) {
  const text = typeof value === 'string' ? value : ''
  const cells = splitFlapCells(text)
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    const id = requestAnimationFrame(() => setArmed(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const base = className === undefined ? 'flap' : `flap ${className}`
  const classes = armed ? `${base} flap-armed` : base

  const staggerOf = cells.reduce<{ delays: number[]; order: number }>(
    (acc, cell) => {
      if (cell.kind !== 'digit') {
        return { delays: [...acc.delays, 0], order: acc.order }
      }
      const value = Math.min(acc.order * STAGGER_MS, STAGGER_CAP_MS)
      return { delays: [...acc.delays, value], order: acc.order + 1 }
    },
    { delays: [], order: 0 },
  ).delays

  return (
    <span className={classes}>
      <span className="flap-value">{text}</span>
      {cells.map((cell, index) => {
        if (cell.kind === 'separator') {
          return (
            <span key={cell.key} className="flap-sep" aria-hidden="true">
              {cell.char === ' ' ? ' ' : cell.char}
            </span>
          )
        }

        const delay = staggerOf[index]
        const offset = cell.digit ?? 0

        return (
          <span key={cell.key} className="flap-cell" aria-hidden="true">
            <span
              className="flap-reel"
              style={{
                transform: `translateY(-${offset * 10}%)`,
                transitionDelay: `${delay}ms`,
              }}
            >
              {REEL.map((n) => (
                <span key={n} className="flap-digit">
                  {n}
                </span>
              ))}
            </span>
          </span>
        )
      })}
    </span>
  )
}
