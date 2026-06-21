import { describe, it, expect } from 'vitest'
import { categorizePageCategory } from '../categorize'

describe('categorizePageCategory', () => {
  it('a4 portrait exact', () => {
    expect(categorizePageCategory(210, 297)).toBe('A4')
  })

  it('a4 portrait with tolerance', () => {
    expect(categorizePageCategory(210, 298)).toBe('A4')
    expect(categorizePageCategory(210, 295)).toBe('A4')
    expect(categorizePageCategory(212, 297)).toBe('A4')
    expect(categorizePageCategory(208, 297)).toBe('A4')
  })

  it('a4 portrait at boundaries', () => {
    expect(categorizePageCategory(205, 292)).toBe('A4')
    expect(categorizePageCategory(215, 305)).toBe('A4')
  })

  it('a4 landscape exact', () => {
    expect(categorizePageCategory(297, 210)).toBe('A4')
  })

  it('a4 landscape with tolerance', () => {
    expect(categorizePageCategory(298, 212)).toBe('A4')
    expect(categorizePageCategory(295, 208)).toBe('A4')
  })

  it('a3 portrait exact', () => {
    expect(categorizePageCategory(297, 420)).toBe('A3')
  })

  it('a3 portrait with tolerance', () => {
    expect(categorizePageCategory(297, 422)).toBe('A3')
    expect(categorizePageCategory(297, 418)).toBe('A3')
    expect(categorizePageCategory(300, 420)).toBe('A3')
    expect(categorizePageCategory(295, 420)).toBe('A3')
  })

  it('a3 portrait at boundaries', () => {
    expect(categorizePageCategory(292, 415)).toBe('A3')
    expect(categorizePageCategory(305, 430)).toBe('A3')
  })

  it('a3 landscape exact', () => {
    expect(categorizePageCategory(420, 297)).toBe('A3')
  })

  it('a3 landscape with tolerance', () => {
    expect(categorizePageCategory(422, 300)).toBe('A3')
    expect(categorizePageCategory(418, 295)).toBe('A3')
  })

  it('a3 landscape at boundaries', () => {
    expect(categorizePageCategory(415, 292)).toBe('A3')
    expect(categorizePageCategory(430, 305)).toBe('A3')
  })

  it('custom too small', () => {
    expect(categorizePageCategory(100, 150)).toBe('Custom')
    expect(categorizePageCategory(150, 100)).toBe('Custom')
  })

  it('custom too large', () => {
    expect(categorizePageCategory(500, 700)).toBe('Custom')
    expect(categorizePageCategory(700, 500)).toBe('Custom')
  })

  it('custom between a4 and a3', () => {
    expect(categorizePageCategory(250, 350)).toBe('Custom')
    expect(categorizePageCategory(350, 250)).toBe('Custom')
  })

  it('custom wide narrow', () => {
    expect(categorizePageCategory(800, 200)).toBe('Custom')
    expect(categorizePageCategory(200, 800)).toBe('Custom')
  })

  it('scanner variations', () => {
    expect(categorizePageCategory(209, 296)).toBe('A4')
    expect(categorizePageCategory(296, 209)).toBe('A4')
    expect(categorizePageCategory(296, 419)).toBe('A3')
    expect(categorizePageCategory(419, 296)).toBe('A3')
  })

  it('a4 just below boundary width', () => {
    expect(categorizePageCategory(204, 297)).toBe('Custom')
    expect(categorizePageCategory(297, 204)).toBe('Custom')
  })

  it('a4 just above boundary width', () => {
    expect(categorizePageCategory(216, 297)).toBe('Custom')
    expect(categorizePageCategory(297, 216)).toBe('Custom')
  })

  it('a4 just below boundary height', () => {
    expect(categorizePageCategory(210, 291)).toBe('Custom')
    expect(categorizePageCategory(291, 210)).toBe('Custom')
  })

  it('a4 just above boundary height', () => {
    expect(categorizePageCategory(210, 306)).toBe('Custom')
    expect(categorizePageCategory(306, 210)).toBe('Custom')
  })

  it('a3 just below boundary width', () => {
    expect(categorizePageCategory(291, 420)).toBe('Custom')
    expect(categorizePageCategory(420, 291)).toBe('Custom')
  })

  it('a3 just above boundary width', () => {
    expect(categorizePageCategory(306, 420)).toBe('Custom')
    expect(categorizePageCategory(420, 306)).toBe('Custom')
  })

  it('a3 just below boundary height', () => {
    expect(categorizePageCategory(297, 414)).toBe('Custom')
    expect(categorizePageCategory(414, 297)).toBe('Custom')
  })

  it('a3 just above boundary height', () => {
    expect(categorizePageCategory(297, 431)).toBe('Custom')
    expect(categorizePageCategory(431, 297)).toBe('Custom')
  })
})
