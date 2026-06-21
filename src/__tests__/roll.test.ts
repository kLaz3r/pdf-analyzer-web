import { describe, it, expect } from 'vitest'
import { findOptimalRollWidth, organizeCustomPagesByRoll } from '../roll'
import type { PageInfo } from '../types'

describe('findOptimalRollWidth', () => {
  it('should find best roll for standard A4', () => {
    const result = findOptimalRollWidth(210, 297)
    expect(result.rollWidth).toBe(297)
    expect(result.waste).toBe(0)
  })

  it('should pick smallest roll with least waste', () => {
    const result = findOptimalRollWidth(400, 250)
    expect(result.rollWidth).toBe(420)
    expect(result.waste).toBe(20)
  })

  it('should return null for oversized pages', () => {
    const result = findOptimalRollWidth(2000, 1000)
    expect(result.rollWidth).toBeNull()
  })

  it('should pick smallest roll that fits', () => {
    const result = findOptimalRollWidth(250, 300)
    expect(result.rollWidth).toBe(297)
  })
})

describe('organizeCustomPagesByRoll', () => {
  it('should group pages by roll width', () => {
    const pages: PageInfo[] = [
      { page: 1, widthMm: 210, heightMm: 300, category: 'Custom' },
      { page: 2, widthMm: 400, heightMm: 500, category: 'Custom' },
      { page: 3, widthMm: 215, heightMm: 310, category: 'Custom' },
    ]

    const { summaries } = organizeCustomPagesByRoll(pages)
    expect(summaries.length).toBeGreaterThan(0)
    expect(summaries.length).toBeGreaterThan(0)

    for (const page of pages) {
      expect(page.optimalRollMm).not.toBeUndefined()
      expect(page.wasteMm).not.toBeUndefined()
    }
  })

  it('should skip pages that exceed largest roll', () => {
    const pages: PageInfo[] = [
      { page: 1, widthMm: 210, heightMm: 300, category: 'Custom' },
      { page: 2, widthMm: 2000, heightMm: 1000, category: 'Custom' },
    ]

    organizeCustomPagesByRoll(pages)
    expect(pages[1].optimalRollMm).toBeNull()
  })
})
