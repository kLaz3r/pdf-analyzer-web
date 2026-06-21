import { describe, it, expect } from 'vitest'
import { calculatePriceByTiers, calculateColorA4Price, calculateGrayscaleA4Price } from '../pricing'

describe('calculatePriceByTiers', () => {
  it('should return correct price for first tier', () => {
    const result = calculatePriceByTiers(5, [[1, 10, 2.0]])
    expect(result).toBe(10.0)
  })

  it('should return 0 when no tier matches', () => {
    const result = calculatePriceByTiers(0, [[1, 10, 2.0]])
    expect(result).toBe(0)
  })
})

describe('calculateColorA4Price', () => {
  it('should compute A4 color price', () => {
    expect(calculateColorA4Price(5)).toBe(10)
    expect(calculateColorA4Price(15)).toBe(27)
  })
})

describe('calculateGrayscaleA4Price', () => {
  it('should compute A4 grayscale price', () => {
    expect(calculateGrayscaleA4Price(5)).toBe(5)
    expect(calculateGrayscaleA4Price(20)).toBe(10)
  })
})
