import { Config } from './config'
import type { PageInfo, RollGroupSummary } from './types'

export function findOptimalRollWidth(
  pageWidthMm: number,
  pageHeightMm: number,
  errorMargin = Config.ERROR_MARGIN
): { rollWidth: number | null; needsRotation: boolean; waste: number } {
  type Orientation = { width: number; height: number; rotated: boolean }
  const orientations: Orientation[] = [
    { width: pageWidthMm, height: pageHeightMm, rotated: false },
    { width: pageHeightMm, height: pageWidthMm, rotated: true },
  ]

  let bestRoll: number | null = null
  let bestWaste = Infinity
  let bestOrientation = false

  for (const { width, rotated } of orientations) {
    for (const rollWidth of Config.ROLL_WIDTHS) {
      if (width <= rollWidth + errorMargin) {
        const waste = Math.max(0, rollWidth - width)
        if (waste < bestWaste) {
          bestWaste = waste
          bestRoll = rollWidth
          bestOrientation = rotated
        }
      }
    }
  }

  return { rollWidth: bestRoll, needsRotation: bestOrientation, waste: bestWaste === Infinity ? 0 : bestWaste }
}

export function organizeCustomPagesByRoll(
  customPages: PageInfo[],
  errorMargin = Config.ERROR_MARGIN
): { rollGroups: Record<number, PageInfo[]>; summaries: RollGroupSummary[] } {
  const rollGroups: Record<number, PageInfo[]> = {}

  for (const page of customPages) {
    const { rollWidth, needsRotation, waste } = findOptimalRollWidth(
      page.widthMm,
      page.heightMm,
      errorMargin
    )

    page.optimalRollMm = rollWidth
    page.needsRotation = needsRotation
    page.wasteMm = waste

    if (rollWidth === null) continue

    if (!rollGroups[rollWidth]) {
      rollGroups[rollWidth] = []
    }
    rollGroups[rollWidth].push(page)
  }

  // Sort pages within each roll group by height, then page number
  for (const pages of Object.values(rollGroups)) {
    pages.sort((a, b) =>
      a.heightMm !== b.heightMm ? a.heightMm - b.heightMm : a.page - b.page
    )
  }

  // Build roll summaries sorted by roll width
  const summaries: RollGroupSummary[] = Object.entries(rollGroups)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([rollWidth, pages]) => {
      const totalWaste = pages.reduce((sum, p) => sum + (p.wasteMm ?? 0), 0)
      const rotatedPages = pages.filter(p => p.needsRotation).length
      return {
        rollWidth: Number(rollWidth),
        pages,
        totalWaste,
        rotatedPages,
        avgWaste: pages.length > 0 ? Math.round((totalWaste / pages.length) * 10) / 10 : 0,
      }
    })

  return { rollGroups, summaries }
}
