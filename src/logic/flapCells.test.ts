import { describe, expect, it } from 'vitest'
import { isDigitChar, splitFlapCells } from './flapCells'

describe('isDigitChar', () => {
  it('recognizes the ten digits', () => {
    for (const char of ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']) {
      expect(isDigitChar(char)).toBe(true)
    }
  })

  it('rejects separators and letters', () => {
    expect(isDigitChar(',')).toBe(false)
    expect(isDigitChar('.')).toBe(false)
    expect(isDigitChar(' ')).toBe(false)
    expect(isDigitChar('$')).toBe(false)
    expect(isDigitChar('a')).toBe(false)
  })
})

describe('splitFlapCells', () => {
  it('returns an empty list for an empty string', () => {
    expect(splitFlapCells('')).toEqual([])
  })

  it('marks every character of a plain integer as a digit', () => {
    const cells = splitFlapCells('100')
    expect(cells).toHaveLength(3)
    expect(cells.every((cell) => cell.kind === 'digit')).toBe(true)
    expect(cells.map((cell) => cell.digit)).toEqual([1, 0, 0])
    expect(cells.map((cell) => cell.char)).toEqual(['1', '0', '0'])
  })

  it('treats a zero as a single digit cell', () => {
    const cells = splitFlapCells('0')
    expect(cells).toHaveLength(1)
    expect(cells[0].kind).toBe('digit')
    expect(cells[0].digit).toBe(0)
  })

  it('marks a grouping comma as a static separator', () => {
    const cells = splitFlapCells('16,178')
    expect(cells).toHaveLength(6)
    const kinds = cells.map((cell) => cell.kind)
    expect(kinds).toEqual(['digit', 'digit', 'separator', 'digit', 'digit', 'digit'])
    const comma = cells[2]
    expect(comma.kind).toBe('separator')
    expect(comma.char).toBe(',')
    expect(comma.digit).toBeNull()
  })

  it('marks a decimal point as a separator and the fraction digits as digits', () => {
    const cells = splitFlapCells('1,234.50')
    const kinds = cells.map((cell) => cell.kind)
    expect(kinds).toEqual([
      'digit',
      'separator',
      'digit',
      'digit',
      'digit',
      'separator',
      'digit',
      'digit',
    ])
    expect(cells[5].char).toBe('.')
    expect(cells[5].digit).toBeNull()
    expect(cells[6].digit).toBe(5)
    expect(cells[7].digit).toBe(0)
  })

  it('numbers digit cells independently of separator cells', () => {
    const cells = splitFlapCells('1,2')
    const keys = cells.map((cell) => cell.key)
    expect(keys[0]).toBe('d0')
    expect(keys[1].startsWith('s0')).toBe(true)
    expect(keys[2]).toBe('d1')
  })

  it('keeps a leading symbol or space as a separator', () => {
    const cells = splitFlapCells('$ 5')
    expect(cells[0].kind).toBe('separator')
    expect(cells[0].char).toBe('$')
    expect(cells[1].kind).toBe('separator')
    expect(cells[1].char).toBe(' ')
    expect(cells[2].kind).toBe('digit')
    expect(cells[2].digit).toBe(5)
  })
})
