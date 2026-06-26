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

function surfaceRow(category: string, numPages: number, surfaceAreaM2: number | null): CostSummaryRow {
  const s = surfaceAreaM2 ?? 0
  return {
    category,
    numPages,
    surfaceAreaM2,
    color: null,
    bw: null,
    lines: surfaceAreaM2 !== null ? Math.round(s * Config.CUSTOM_PRICES['Lines']) : null,
    mixt: surfaceAreaM2 !== null ? Math.round(s * Config.CUSTOM_PRICES['Mixt']) : null,
    fullColor: surfaceAreaM2 !== null ? Math.round(s * Config.CUSTOM_PRICES['Full Color']) : null,
    scan: surfaceAreaM2 !== null ? Math.round(s * Config.CUSTOM_PRICES['Scan']) : null,
  }
}

export function buildCostSummary(
  a4Count: number,
  a3Count: number,
  a2Count: number,
  a1Count: number,
  a0Count: number,
  customCount: number,
  a2SurfaceAreaM2: number,
  a1SurfaceAreaM2: number,
  a0SurfaceAreaM2: number,
  customSurfaceAreaM2: number,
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
    surfaceRow('A2', a2Count, a2SurfaceAreaM2),
    surfaceRow('A1', a1Count, a1SurfaceAreaM2),
    surfaceRow('A0', a0Count, a0SurfaceAreaM2),
    surfaceRow('Atipice', customCount, customSurfaceAreaM2),
  ]
}
