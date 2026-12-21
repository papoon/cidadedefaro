import { describe, it, expect } from 'vitest'
import { badPhoneLinks, checkVerifiedDates } from '../scripts/check-content.mjs'

describe('badPhoneLinks', () => {
  it.each(['tel:112', 'tel:1400', 'tel:116111', 'tel:289870870', 'tel:+351289870870', 'tel:+442071234567',
    'sms:3838', 'sms:+351912345678?body=Ajuda'])('aceita %s', (link) => {
    expect(badPhoneLinks(`<a href="${link}">x</a>`)).toEqual([])
  })

  it.each(['tel:289 870 870', 'tel:289-870-870', 'tel:28987087', 'tel:2898708700', 'tel:+35128987087', 'tel:+289870870 ',
    'tel:00351289870870', 'tel:', 'tel:abc', 'sms:38 38', 'tel:112?body=x'])('recusa "%s"', (link) => {
    expect(badPhoneLinks(`<a href="${link}">x</a>`)).toEqual([link])
  })

  it('apanha aspas simples, sem aspas, maiúsculas e valores de JSON', () => {
    expect(badPhoneLinks("<a href='tel:28 9'>x</a>")).toEqual(['tel:28 9'])
    expect(badPhoneLinks('<a href=tel:28-9>x</a>')).toEqual(['tel:28-9'])
    expect(badPhoneLinks('<a href="TEL:28 9">x</a>')).toEqual(['TEL:28 9'])
    expect(badPhoneLinks('tel:289 870 870')).toEqual(['tel:289 870 870'])
  })

  it('ignora comentários HTML e texto que não é um link', () => {
    expect(badPhoneLinks('<!-- <a href="tel:1 2">x</a> --><p>tel: 289 870 870</p>')).toEqual([])
  })

  it('em JavaScript ignora números montados em execução, mas não os escritos', () => {
    expect(badPhoneLinks("a.href = `tel:${n}`; b = 'tel:' + n", { js: true })).toEqual([])
    expect(badPhoneLinks("a.href = 'tel:289 870 870'", { js: true })).toEqual(['tel:289 870 870'])
  })
})

describe('checkVerifiedDates', () => {
  const block = (date) => `<p class="verified" data-verified="${date}">x</p>`

  it('avisa só acima de 180 dias', () => {
    expect(checkVerifiedDates(block('2026-12-01'), '2027-05-30')).toEqual({ errors: [], warnings: [] }) // 180
    const { errors, warnings } = checkVerifiedDates(block('2026-12-01'), '2027-05-31') // 181
    expect(errors).toEqual([])
    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toContain('181 dias')
  })

  it('verifica todos os blocos da página', () => {
    expect(checkVerifiedDates(block('2026-01-01') + block('2026-12-01') + block('2026-02-01'), '2026-12-21').warnings).toHaveLength(2)
  })

  it('data inválida ou vazia é erro; no futuro é aviso', () => {
    expect(checkVerifiedDates(block('2026-02-30'), '2026-12-21').errors).toHaveLength(1)
    expect(checkVerifiedDates('<p data-verified>x</p>', '2026-12-21').errors).toHaveLength(1)
    expect(checkVerifiedDates(block('2062-12-01'), '2026-12-21').warnings[0]).toContain('futuro')
  })
})
