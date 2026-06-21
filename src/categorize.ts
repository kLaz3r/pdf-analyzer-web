import { Config } from './config'
import type { PageInfo } from './types'

export function categorizePageCategory(widthMm: number, heightMm: number): 'A4' | 'A3' | 'Custom' {
  if (
    (Config.A4_WIDTH_MIN <= widthMm && widthMm <= Config.A4_WIDTH_MAX &&
     Config.A4_HEIGHT_MIN <= heightMm && heightMm <= Config.A4_HEIGHT_MAX) ||
    (Config.A4_WIDTH_MIN <= heightMm && heightMm <= Config.A4_WIDTH_MAX &&
     Config.A4_HEIGHT_MIN <= widthMm && widthMm <= Config.A4_HEIGHT_MAX)
  ) {
    return 'A4'
  }
  if (
    (Config.A3_WIDTH_MIN <= widthMm && widthMm <= Config.A3_WIDTH_MAX &&
     Config.A3_HEIGHT_MIN <= heightMm && heightMm <= Config.A3_HEIGHT_MAX) ||
    (Config.A3_WIDTH_MIN <= heightMm && heightMm <= Config.A3_WIDTH_MAX &&
     Config.A3_HEIGHT_MIN <= widthMm && widthMm <= Config.A3_HEIGHT_MAX)
  ) {
    return 'A3'
  }
  return 'Custom'
}

export function groupAndSortPages(dimensions: PageInfo[]): {
  a4: PageInfo[]
  a3: PageInfo[]
  custom: PageInfo[]
} {
  const a4: PageInfo[] = []
  const a3: PageInfo[] = []
  const custom: PageInfo[] = []

  for (const page of dimensions) {
    if (page.category === 'A4') a4.push(page)
    else if (page.category === 'A3') a3.push(page)
    else custom.push(page)
  }

  const sortFn = (a: PageInfo, b: PageInfo) =>
    a.heightMm !== b.heightMm ? a.heightMm - b.heightMm : a.page - b.page

  a4.sort(sortFn)
  a3.sort(sortFn)
  custom.sort(sortFn)

  return { a4, a3, custom }
}
