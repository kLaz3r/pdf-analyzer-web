import { Config } from './config'
import type { PriceTier } from './types'

export function calculatePriceByTiers(numPages: number, priceTiers: PriceTier[]): number {
  for (const [min, max, pricePerPage] of priceTiers) {
    if (min <= numPages && numPages <= max) {
      return pricePerPage * numPages
    }
  }
  return 0
}

export function calculateColorA4Price(numPages: number): number {
  return calculatePriceByTiers(numPages, Config.A4_COLOR_PRICES)
}

export function calculateColorA3Price(numPages: number): number {
  return calculatePriceByTiers(numPages, Config.A3_COLOR_PRICES)
}

export function calculateGrayscaleA4Price(numPages: number): number {
  return calculatePriceByTiers(numPages, Config.A4_GRAYSCALE_PRICES)
}

export function calculateGrayscaleA3Price(numPages: number): number {
  return calculatePriceByTiers(numPages, Config.A3_GRAYSCALE_PRICES)
}

export function calculateSurfaceArea(pages: { widthMm: number; heightMm: number }[]): number {
  return pages.reduce((sum, p) => sum + p.widthMm * p.heightMm, 0)
}

export function convertToMetersSquared(surfaceAreaMm2: number): number {
  return surfaceAreaMm2 / Config.MM_SQUARED_TO_M_SQUARED
}

export interface CostSummaryRow {
  category: string
  numPages: number
  surfaceAreaM2: number | null
  color: number | null
  bw: number | null
  lines: number | null
  mixt: number | null
  fullColor: number | null
  scan: number | null
}

export function buildCostSummary(
  a4Count: number,
  a3Count: number,
  customCount: number,
  surfaceAreaM2: number
): CostSummaryRow[] {
  return [
    {
      category: 'A4',
      numPages: a4Count,
      surfaceAreaM2: null,
      color: Math.round(calculateColorA4Price(a4Count) * 100) / 100,
      bw: Math.round(calculateGrayscaleA4Price(a4Count) * 100) / 100,
      lines: null,
      mixt: null,
      fullColor: null,
      scan: null,
    },
    {
      category: 'A3',
      numPages: a3Count,
      surfaceAreaM2: null,
      color: Math.round(calculateColorA3Price(a3Count) * 100) / 100,
      bw: Math.round(calculateGrayscaleA3Price(a3Count) * 100) / 100,
      lines: null,
      mixt: null,
      fullColor: null,
      scan: null,
    },
    {
      category: 'Custom',
      numPages: customCount,
      surfaceAreaM2: Math.round(surfaceAreaM2 * 10000) / 10000,
      color: null,
      bw: null,
      lines: Math.round(surfaceAreaM2 * Config.CUSTOM_PRICES['Lines']),
      mixt: Math.round(surfaceAreaM2 * Config.CUSTOM_PRICES['Mixt']),
      fullColor: Math.round(surfaceAreaM2 * Config.CUSTOM_PRICES['Full Color']),
      scan: Math.round(surfaceAreaM2 * Config.CUSTOM_PRICES['Scan']),
    },
  ]
}
