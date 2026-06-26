import { Config } from './config'
import type { PageInfo } from './types'

function matchesSize(w: number, h: number, wMin: number, wMax: number, hMin: number, hMax: number): boolean {
  return (
    (wMin <= w && w <= wMax && hMin <= h && h <= hMax) ||
    (wMin <= h && h <= wMax && hMin <= w && w <= hMax)
  )
}

export function categorizePageCategory(widthMm: number, heightMm: number): PageInfo['category'] {
  if (matchesSize(widthMm, heightMm, Config.A0_WIDTH_MIN, Config.A0_WIDTH_MAX, Config.A0_HEIGHT_MIN, Config.A0_HEIGHT_MAX)) return 'A0'
  if (matchesSize(widthMm, heightMm, Config.A1_WIDTH_MIN, Config.A1_WIDTH_MAX, Config.A1_HEIGHT_MIN, Config.A1_HEIGHT_MAX)) return 'A1'
  if (matchesSize(widthMm, heightMm, Config.A2_WIDTH_MIN, Config.A2_WIDTH_MAX, Config.A2_HEIGHT_MIN, Config.A2_HEIGHT_MAX)) return 'A2'
  if (matchesSize(widthMm, heightMm, Config.A3_WIDTH_MIN, Config.A3_WIDTH_MAX, Config.A3_HEIGHT_MIN, Config.A3_HEIGHT_MAX)) return 'A3'
  if (matchesSize(widthMm, heightMm, Config.A4_WIDTH_MIN, Config.A4_WIDTH_MAX, Config.A4_HEIGHT_MIN, Config.A4_HEIGHT_MAX)) return 'A4'
  return 'Custom'
}

export function groupAndSortPages(dimensions: PageInfo[]): {
  a4: PageInfo[]
  a3: PageInfo[]
  a2: PageInfo[]
  a1: PageInfo[]
  a0: PageInfo[]
  custom: PageInfo[]
} {
  const a4: PageInfo[] = []
  const a3: PageInfo[] = []
  const a2: PageInfo[] = []
  const a1: PageInfo[] = []
  const a0: PageInfo[] = []
  const custom: PageInfo[] = []

  for (const page of dimensions) {
    switch (page.category) {
      case 'A4': a4.push(page); break
      case 'A3': a3.push(page); break
      case 'A2': a2.push(page); break
      case 'A1': a1.push(page); break
      case 'A0': a0.push(page); break
      default: custom.push(page); break
    }
  }

  const sortFn = (a: PageInfo, b: PageInfo) =>
    a.heightMm !== b.heightMm ? a.heightMm - b.heightMm : a.page - b.page

  for (const arr of [a4, a3, a2, a1, a0, custom]) arr.sort(sortFn)

  return { a4, a3, a2, a1, a0, custom }
}
