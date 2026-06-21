import * as XLSX from 'xlsx'
import type { AnalysisResult } from './types'

export function generateWorkbook(result: AnalysisResult): XLSX.WorkBook {
  const book = XLSX.utils.book_new()

  // Sorted Dimensions
  const sorted = [...result.dimensions].sort((a, b) =>
    a.widthMm !== b.widthMm ? a.widthMm - b.widthMm : a.heightMm - b.heightMm
  )
  const sortedData = sorted.map(p => ({
    Page: p.page,
    'Width (mm)': p.widthMm,
    'Height (mm)': p.heightMm,
    Category: p.category,
  }))
  XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(sortedData), 'Sorted Dimensions')

  // A4 Pages
  XLSX.utils.book_append_sheet(
    book,
    XLSX.utils.json_to_sheet(result.a4Pages.map(p => ({
      Page: p.page,
      'Width (mm)': p.widthMm,
      'Height (mm)': p.heightMm,
    }))),
    'A4 Pages'
  )

  // A3 Pages
  XLSX.utils.book_append_sheet(
    book,
    XLSX.utils.json_to_sheet(result.a3Pages.map(p => ({
      Page: p.page,
      'Width (mm)': p.widthMm,
      'Height (mm)': p.heightMm,
    }))),
    'A3 Pages'
  )

  // Custom Pages
  XLSX.utils.book_append_sheet(
    book,
    XLSX.utils.json_to_sheet(result.customPages.map(p => ({
      Page: p.page,
      'Width (mm)': p.widthMm,
      'Height (mm)': p.heightMm,
      'Optimal Roll (mm)': p.optimalRollMm ?? '',
      'Needs Rotation': p.needsRotation ? 'Yes' : 'No',
      'Waste (mm)': p.wasteMm ?? 0,
    }))),
    'Custom Pages'
  )

  // Roll sheets
  for (const summary of result.rollSummaries) {
    const data = summary.pages.map(p => ({
      Page: p.page,
      'Width (mm)': p.widthMm,
      'Height (mm)': p.heightMm,
      'Needs Rotation': p.needsRotation ? 'Yes' : 'No',
      'Waste (mm)': p.wasteMm ?? 0,
    }))
    XLSX.utils.book_append_sheet(
      book,
      XLSX.utils.json_to_sheet(data),
      `Roll ${summary.rollWidth}mm`
    )
  }

  // Cost Summary
  const costData = [
    { Category: 'A4', 'Number of Pages': result.a4Pages.length, 'Total Surface Area (m²)': '', Color: calculateColorA4Price(result.a4Pages.length), 'B/W': calculateGrayscaleA4Price(result.a4Pages.length), Lines: '', Mixt: '', 'Full Color': '', Scan: '' },
    { Category: 'A3', 'Number of Pages': result.a3Pages.length, 'Total Surface Area (m²)': '', Color: calculateColorA3Price(result.a3Pages.length), 'B/W': calculateGrayscaleA3Price(result.a3Pages.length), Lines: '', Mixt: '', 'Full Color': '', Scan: '' },
    { Category: 'Custom', 'Number of Pages': result.customPages.length, 'Total Surface Area (m²)': result.surfaceAreaM2, Color: '', 'B/W': '', Lines: Math.round(result.surfaceAreaM2 * 34), Mixt: Math.round(result.surfaceAreaM2 * 40), 'Full Color': Math.round(result.surfaceAreaM2 * 60), Scan: Math.round(result.surfaceAreaM2 * 14) },
  ]
  XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(costData), 'Cost Summary')

  // Roll Optimization
  const optData = result.rollSummaries.map(s => ({
    'Roll Width (mm)': s.rollWidth,
    'Number of Pages': s.pages.length,
    'Pages Needing Rotation': s.rotatedPages,
    'Total Waste (mm)': s.totalWaste,
    'Average Waste per Page (mm)': s.avgWaste,
  }))
  XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(optData), 'Roll Optimization')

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
