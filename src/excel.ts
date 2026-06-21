import * as XLSX from 'xlsx'
import type { AnalysisResult } from './types'
import i18n from './i18n'

export function generateWorkbook(result: AnalysisResult): XLSX.WorkBook {
  const { t } = i18n
  const book = XLSX.utils.book_new()

  // Sorted Dimensions
  const sorted = [...result.dimensions].sort((a, b) =>
    a.widthMm !== b.widthMm ? a.widthMm - b.widthMm : a.heightMm - b.heightMm
  )
  const sortedData = sorted.map(p => ({
    [t('excel.page')]: p.page,
    [t('excel.width')]: p.widthMm,
    [t('excel.height')]: p.heightMm,
    [t('excel.category')]: p.category,
  }))
  XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(sortedData), t('excel.sortedDimensions'))

  // A4 Pages
  XLSX.utils.book_append_sheet(
    book,
    XLSX.utils.json_to_sheet(result.a4Pages.map(p => ({
      [t('excel.page')]: p.page,
      [t('excel.width')]: p.widthMm,
      [t('excel.height')]: p.heightMm,
    }))),
    t('excel.a4Pages')
  )

  // A3 Pages
  XLSX.utils.book_append_sheet(
    book,
    XLSX.utils.json_to_sheet(result.a3Pages.map(p => ({
      [t('excel.page')]: p.page,
      [t('excel.width')]: p.widthMm,
      [t('excel.height')]: p.heightMm,
    }))),
    t('excel.a3Pages')
  )

  // Custom Pages
  XLSX.utils.book_append_sheet(
    book,
    XLSX.utils.json_to_sheet(result.customPages.map(p => ({
      [t('excel.page')]: p.page,
      [t('excel.width')]: p.widthMm,
      [t('excel.height')]: p.heightMm,
      [t('excel.optimalRoll')]: p.optimalRollMm ?? '',
      [t('excel.needsRotation')]: p.needsRotation ? t('excel.yes') : t('excel.no'),
      [t('excel.waste')]: p.wasteMm ?? 0,
    }))),
    t('excel.customPages')
  )

  // Roll sheets
  for (const summary of result.rollSummaries) {
    const data = summary.pages.map(p => ({
      [t('excel.page')]: p.page,
      [t('excel.width')]: p.widthMm,
      [t('excel.height')]: p.heightMm,
      [t('excel.needsRotation')]: p.needsRotation ? t('excel.yes') : t('excel.no'),
      [t('excel.waste')]: p.wasteMm ?? 0,
    }))
    XLSX.utils.book_append_sheet(
      book,
      XLSX.utils.json_to_sheet(data),
      t('excel.roll', { width: summary.rollWidth })
    )
  }

  // Cost Summary
  const costData = [
    { [t('excel.category')]: 'A4', [t('excel.numberOfPages')]: result.a4Pages.length, [t('excel.totalSurfaceArea')]: '', [t('excel.color')]: calculateColorA4Price(result.a4Pages.length), [t('excel.bw')]: calculateGrayscaleA4Price(result.a4Pages.length), [t('excel.lines')]: '', [t('excel.mixt')]: '', [t('excel.fullColor')]: '', [t('excel.scan')]: '' },
    { [t('excel.category')]: 'A3', [t('excel.numberOfPages')]: result.a3Pages.length, [t('excel.totalSurfaceArea')]: '', [t('excel.color')]: calculateColorA3Price(result.a3Pages.length), [t('excel.bw')]: calculateGrayscaleA3Price(result.a3Pages.length), [t('excel.lines')]: '', [t('excel.mixt')]: '', [t('excel.fullColor')]: '', [t('excel.scan')]: '' },
    { [t('excel.category')]: 'Personalizate', [t('excel.numberOfPages')]: result.customPages.length, [t('excel.totalSurfaceArea')]: result.surfaceAreaM2, [t('excel.color')]: '', [t('excel.bw')]: '', [t('excel.lines')]: Math.round(result.surfaceAreaM2 * 34), [t('excel.mixt')]: Math.round(result.surfaceAreaM2 * 40), [t('excel.fullColor')]: Math.round(result.surfaceAreaM2 * 60), [t('excel.scan')]: Math.round(result.surfaceAreaM2 * 14) },
  ]
  XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(costData), t('excel.costSummary'))

  // Roll Optimization
  const optData = result.rollSummaries.map(s => ({
    [t('excel.rollWidth')]: s.rollWidth,
    [t('excel.numberOfPages')]: s.pages.length,
    [t('excel.pagesNeedingRotation')]: s.rotatedPages,
    [t('excel.totalWaste')]: s.totalWaste,
    [t('excel.avgWastePerPage')]: s.avgWaste,
  }))
  XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(optData), t('excel.rollOptimization'))

  return book
}

export function downloadExcel(result: AnalysisResult, filename = 'combined_page_dimensions.xlsx') {
  const book = generateWorkbook(result)
  XLSX.writeFile(book, filename)
}

// Duplicated here to keep excel.ts self-contained for the download
function calculatePriceByTiers(numPages: number, tiers: [number, number, number][]): number {
  for (const [min, max, price] of tiers) {
    if (min <= numPages && numPages <= max) return +(price * numPages).toFixed(2)
  }
  return 0
}

function calculateColorA4Price(n: number) { return calculatePriceByTiers(n, [[1, 10, 2], [11, 20, 1.8], [21, 50, 1.6], [51, 100, 1.4], [101, 400, 1.3], [401, 1000, 1.1], [1001, Infinity, 1]]) }
function calculateColorA3Price(n: number) { return calculatePriceByTiers(n, [[1, 10, 4], [11, 20, 3.6], [21, 50, 3.2], [51, 100, 2.8], [101, 400, 2.6], [401, 1000, 2.2], [1001, Infinity, 2]]) }
function calculateGrayscaleA4Price(n: number) { return calculatePriceByTiers(n, [[1, 10, 1], [11, 30, 0.5], [31, 50, 0.4], [51, Infinity, 0.35]]) }
function calculateGrayscaleA3Price(n: number) { return calculatePriceByTiers(n, [[1, 10, 2], [11, 30, 1], [31, 50, 0.8], [51, Infinity, 0.7]]) }
