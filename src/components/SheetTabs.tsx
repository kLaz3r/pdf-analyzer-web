import { useTranslation } from 'react-i18next'
import type { AnalysisResult, ColumnDef } from '../types'
import { cn } from '../lib/utils'
import { DataTable } from './DataTable'

interface SheetTabsProps {
  result: AnalysisResult
  activeTab: string
  onTabChange: (tab: string) => void
}

interface GenericRow {
  [key: string]: string | number | null | undefined
}

function tierPrice(n: number, tiers: [number, number, number][]): number {
  for (const [min, max, p] of tiers) {
    if (min <= n && n <= max) return +(p * n).toFixed(2)
  }
  return 0
}

function costRows(result: AnalysisResult): GenericRow[] {
  const surface = result.surfaceAreaM2
  const a4Color = tierPrice(result.a4Pages.length, [[1, 10, 2], [11, 20, 1.8], [21, 50, 1.6], [51, 100, 1.4], [101, 400, 1.3], [401, 1000, 1.1], [1001, Infinity, 1]])
  const a3Color = tierPrice(result.a3Pages.length, [[1, 10, 4], [11, 20, 3.6], [21, 50, 3.2], [51, 100, 2.8], [101, 400, 2.6], [401, 1000, 2.2], [1001, Infinity, 2]])
  const a4Bw = tierPrice(result.a4Pages.length, [[1, 10, 1], [11, 30, 0.5], [31, 50, 0.4], [51, Infinity, 0.35]])
  const a3Bw = tierPrice(result.a3Pages.length, [[1, 10, 2], [11, 30, 1], [31, 50, 0.8], [51, Infinity, 0.7]])

  const euro = (v: number) => `${v.toFixed(2)} €`

  return [
    { Category: 'A4', Pages: result.a4Pages.length, 'Surface (m²)': '-', Color: euro(a4Color), 'B/W': euro(a4Bw), Lines: '-', Mixt: '-', 'Full Color': '-', Scan: '-' },
    { Category: 'A3', Pages: result.a3Pages.length, 'Surface (m²)': '-', Color: euro(a3Color), 'B/W': euro(a3Bw), Lines: '-', Mixt: '-', 'Full Color': '-', Scan: '-' },
    { Category: 'Atipice', Pages: result.customPages.length, 'Surface (m²)': surface.toFixed(4), Color: '-', 'B/W': '-', Lines: `${Math.round(surface * 34)} €`, Mixt: `${Math.round(surface * 40)} €`, 'Full Color': `${Math.round(surface * 60)} €`, Scan: `${Math.round(surface * 14)} €` },
  ]
}

export function SheetTabs({ result, activeTab, onTabChange }: SheetTabsProps) {
  const { t } = useTranslation()

  const COST_COLUMNS: ColumnDef<GenericRow>[] = [
    { key: 'Category', label: t('summary.category') },
    { key: 'Pages', label: t('summary.pages') },
    { key: 'Surface (m²)', label: t('summary.surface') },
    { key: 'Color', label: t('summary.color') },
    { key: 'B/W', label: t('summary.bw') },
    { key: 'Lines', label: t('summary.lines') },
    { key: 'Mixt', label: t('summary.mixt') },
    { key: 'Full Color', label: t('summary.fullColor') },
    { key: 'Scan', label: t('summary.scan') },
  ]

  const tabs = [
    { id: 'sorted', label: `${t('sheetTabs.sorted')} (${result.dimensions.length})` },
    { id: 'a4', label: `A4 (${result.a4Pages.length})` },
    { id: 'a3', label: `A3 (${result.a3Pages.length})` },
    { id: 'custom', label: `${t('sheetTabs.custom')} (${result.customPages.length})` },
    ...result.rollSummaries.map(s => ({ id: `roll-${s.rollWidth}`, label: t('sheetTabs.roll', { width: s.rollWidth, count: s.pages.length }) })),
    { id: 'costs', label: t('sheetTabs.costSummary') },
    { id: 'optimization', label: t('sheetTabs.rollOptimization') },
  ]

  const renderTab = () => {
    switch (activeTab) {
      case 'sorted': {
        const sorted = [...result.dimensions].sort((a, b) => a.widthMm !== b.widthMm ? a.widthMm - b.widthMm : a.heightMm - b.heightMm)
        const cols: ColumnDef<GenericRow>[] = [
          { key: 'page', label: t('sheetTabs.page') },
          { key: 'widthMm', label: t('sheetTabs.width') },
          { key: 'heightMm', label: t('sheetTabs.height') },
          { key: 'category', label: t('sheetTabs.category') },
        ]
        return <DataTable columns={cols} data={sorted as unknown as GenericRow[]} />
      }
      case 'a4': {
        const cols: ColumnDef<GenericRow>[] = [
          { key: 'page', label: t('sheetTabs.page') },
          { key: 'widthMm', label: t('sheetTabs.width') },
          { key: 'heightMm', label: t('sheetTabs.height') },
        ]
        return <DataTable columns={cols} data={result.a4Pages as unknown as GenericRow[]} />
      }
      case 'a3': {
        const cols: ColumnDef<GenericRow>[] = [
          { key: 'page', label: t('sheetTabs.page') },
          { key: 'widthMm', label: t('sheetTabs.width') },
          { key: 'heightMm', label: t('sheetTabs.height') },
        ]
        return <DataTable columns={cols} data={result.a3Pages as unknown as GenericRow[]} />
      }
      case 'custom': {
        const cols: ColumnDef<GenericRow>[] = [
          { key: 'page', label: t('sheetTabs.page') },
          { key: 'widthMm', label: t('sheetTabs.width') },
          { key: 'heightMm', label: t('sheetTabs.height') },
          { key: 'optimalRollMm', label: t('sheetTabs.optimalRoll'), render: (r) => r.optimalRollMm ?? '-' },
          { key: 'needsRotation', label: t('sheetTabs.rotation'), render: (r) => r.needsRotation ? t('sheetTabs.yes') : t('sheetTabs.no') },
          { key: 'wasteMm', label: t('sheetTabs.waste'), render: (r) => r.wasteMm ?? 0 },
        ]
        return <DataTable columns={cols} data={result.customPages as unknown as GenericRow[]} />
      }
      case 'costs': {
        return <DataTable columns={COST_COLUMNS} data={costRows(result)} />
      }
      case 'optimization': {
        const cols: ColumnDef<GenericRow>[] = [
          { key: 'rollWidth', label: t('sheetTabs.rollWidth') },
          { key: 'numPages', label: t('summary.pages') },
          { key: 'rotatedPages', label: t('sheetTabs.rotated') },
          { key: 'totalWaste', label: t('sheetTabs.totalWaste') },
          { key: 'avgWaste', label: t('sheetTabs.avgWaste') },
        ]
        return <DataTable columns={cols} data={result.rollSummaries as unknown as GenericRow[]} />
      }
      default: {
        if (activeTab.startsWith('roll-')) {
          const rollWidth = Number(activeTab.replace('roll-', ''))
          const pages = result.rollGroups[rollWidth] ?? []
          const cols: ColumnDef<GenericRow>[] = [
            { key: 'page', label: t('sheetTabs.page') },
            { key: 'widthMm', label: t('sheetTabs.width') },
            { key: 'heightMm', label: t('sheetTabs.height') },
            { key: 'needsRotation', label: t('sheetTabs.rotation'), render: (r) => r.needsRotation ? t('sheetTabs.yes') : t('sheetTabs.no') },
            { key: 'wasteMm', label: t('sheetTabs.waste'), render: (r) => r.wasteMm ?? 0 },
          ]
          return <DataTable columns={cols} data={pages as unknown as GenericRow[]} />
        }
        return null
      }
    }
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-[#1a1a24]">
      <div className="flex overflow-x-auto border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-[#14141c]">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={cn(
              "whitespace-nowrap border-b-2 px-3.5 py-2 text-xs font-medium transition-all",
              activeTab === tab.id
                ? "border-brand-purple text-brand-purple"
                : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:text-gray-200"
            )}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto p-2">
        {renderTab()}
      </div>
    </div>
  )
}
