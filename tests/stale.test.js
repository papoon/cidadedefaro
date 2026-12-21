import { describe, it, expect, vi, afterEach } from 'vitest'
import { isStale, daysSince } from '../src/utils/stale.js'

afterEach(() => vi.useRealTimers())

describe('isStale', () => {
  it.each([
    ['2026-10-03', false], // 89 dias
    ['2026-10-02', false], // 90 dias
    ['2026-10-01', true] // 91 dias
  ])('limite por omissão de 90 dias: %s -> %s', (verified, expected) => {
    expect(isStale(verified, '2026-12-31')).toBe(expected)
  })

  it('aceita outro limite', () => {
    expect(isStale('2026-10-01', '2026-12-31', 180)).toBe(false)
    expect(isStale('2026-10-01', '2026-12-31', 60)).toBe(true)
  })

  it('usa a data do sistema quando não se indica o dia', () => {
    vi.useFakeTimers({ now: new Date(2027, 0, 1, 12) })
    expect(isStale('2026-12-01')).toBe(false)
    vi.setSystemTime(new Date(2027, 5, 1, 12))
    expect(isStale('2026-12-01')).toBe(true)
  })

  it('conta dias inteiros, seja qual for a hora e a mudança da hora', () => {
    expect(daysSince('2026-03-28', new Date(2026, 2, 30, 0, 5))).toBe(2)
    expect(daysSince('2026-03-28', new Date(2026, 2, 30, 23, 55))).toBe(2)
  })

  it.each([undefined, null, '', '2026-02-30', '2026-13-01', '01/12/2026'])('data inválida (%s) conta como antiga', (date) => {
    expect(isStale(date, '2026-12-31')).toBe(true)
  })
})
