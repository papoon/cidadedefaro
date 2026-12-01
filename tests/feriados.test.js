import { describe, it, expect } from 'vitest'
import { easterSunday, feriados, feriadoHoje } from '../src/utils/feriados.js'

describe('feriados', () => {
  it('calcula o domingo de Páscoa', () => {
    expect(easterSunday(2025)).toBe('04-20')
    expect(easterSunday(2026)).toBe('04-05')
    expect(easterSunday(2027)).toBe('03-28')
    expect(easterSunday(2038)).toBe('04-25') // a mais tardia possível coincide com o 25 de Abril
  })

  it('Sexta-feira Santa e Corpo de Deus dependem da Páscoa', () => {
    const f = Object.fromEntries(feriados(2026).map((x) => [x.key, x.date]))
    expect(f.good_friday).toBe('04-03')
    expect(f.corpus_christi).toBe('06-04') // Páscoa + 60 dias
    expect(Object.fromEntries(feriados(2027).map((x) => [x.key, x.date])).corpus_christi).toBe('05-27')
  })

  it('inclui o feriado municipal de Faro e não inclui o Carnaval', () => {
    const lista = feriados(2026)
    expect(lista).toContainEqual({ date: '09-07', key: 'faro_day', municipal: true })
    expect(lista.map((x) => x.date)).not.toContain('02-17') // Carnaval 2026
    expect(lista).toHaveLength(14)
  })

  it('feriadoHoje usa a hora de Lisboa', () => {
    expect(feriadoHoje(new Date('2026-12-01T12:00:00Z')).key).toBe('restoration')
    expect(feriadoHoje(new Date('2026-12-02T12:00:00Z'))).toBeNull()
    // 31 dez às 23:30 UTC = 31 dez em Lisboa (inverno, UTC+0); 1 jan 00:30 em Lisboa já é feriado
    expect(feriadoHoje(new Date('2026-12-31T23:30:00Z'))).toBeNull()
    expect(feriadoHoje(new Date('2027-01-01T00:30:00Z')).key).toBe('new_year')
    // Verão (UTC+1): 9 jun às 23:30 UTC já é 10 de junho em Lisboa
    expect(feriadoHoje(new Date('2026-06-09T23:30:00Z')).key).toBe('portugal_day')
  })
})
