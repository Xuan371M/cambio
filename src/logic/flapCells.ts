export type FlapCellKind = 'digit' | 'separator'

export type FlapCell = {
  kind: FlapCellKind
  char: string
  digit: number | null
  key: string
}

const DIGITS = new Set(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'])

export function isDigitChar(char: string): boolean {
  return DIGITS.has(char)
}

export function splitFlapCells(value: string): FlapCell[] {
  const text = typeof value === 'string' ? value : ''
  const cells: FlapCell[] = []

  let digitIndex = 0
  let separatorIndex = 0

  for (const char of text) {
    if (isDigitChar(char)) {
      cells.push({
        kind: 'digit',
        char,
        digit: Number(char),
        key: `d${digitIndex}`,
      })
      digitIndex += 1
    } else {
      cells.push({
        kind: 'separator',
        char,
        digit: null,
        key: `s${separatorIndex}-${char}`,
      })
      separatorIndex += 1
    }
  }

  return cells
}
