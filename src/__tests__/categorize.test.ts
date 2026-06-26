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

  it('a2 portrait exact', () => {
    expect(categorizePageCategory(420, 594)).toBe('A2')
  })

  it('a2 landscape exact', () => {
    expect(categorizePageCategory(594, 420)).toBe('A2')
  })

  it('a2 with tolerance', () => {
    expect(categorizePageCategory(418, 594)).toBe('A2')
    expect(categorizePageCategory(420, 592)).toBe('A2')
    expect(categorizePageCategory(422, 596)).toBe('A2')
  })

  it('a2 at boundaries', () => {
    expect(categorizePageCategory(415, 589)).toBe('A2')
    expect(categorizePageCategory(425, 599)).toBe('A2')
  })

  it('a2 just outside boundaries', () => {
    expect(categorizePageCategory(414, 594)).toBe('Custom')
    expect(categorizePageCategory(420, 588)).toBe('Custom')
  })

  it('a1 portrait exact', () => {
    expect(categorizePageCategory(594, 841)).toBe('A1')
  })

  it('a1 landscape exact', () => {
    expect(categorizePageCategory(841, 594)).toBe('A1')
  })

  it('a1 with tolerance', () => {
    expect(categorizePageCategory(592, 841)).toBe('A1')
    expect(categorizePageCategory(594, 839)).toBe('A1')
  })

  it('a1 at boundaries', () => {
    expect(categorizePageCategory(589, 836)).toBe('A1')
    expect(categorizePageCategory(599, 846)).toBe('A1')
  })

  it('a0 portrait exact', () => {
    expect(categorizePageCategory(841, 1189)).toBe('A0')
  })

  it('a0 landscape exact', () => {
    expect(categorizePageCategory(1189, 841)).toBe('A0')
  })

  it('a0 with tolerance', () => {
    expect(categorizePageCategory(839, 1189)).toBe('A0')
    expect(categorizePageCategory(841, 1187)).toBe('A0')
  })

  it('a0 at boundaries', () => {
    expect(categorizePageCategory(836, 1184)).toBe('A0')
    expect(categorizePageCategory(846, 1194)).toBe('A0')
  })

  it('a0 just outside boundaries', () => {
    expect(categorizePageCategory(835, 1189)).toBe('Custom')
    expect(categorizePageCategory(841, 1183)).toBe('Custom')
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
