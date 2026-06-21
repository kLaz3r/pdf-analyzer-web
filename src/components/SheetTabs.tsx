import type { AnalysisResult, ColumnDef } from '../types'
import { DataTable } from './DataTable'

interface SheetTabsProps {
  result: AnalysisResult
  activeTab: string
  onTabChange: (tab: string) => void
}

interface GenericRow {
  [key: string]: string | number | null | undefined
}

const COST_COLUMNS: ColumnDef<GenericRow>[] = [
  { key: 'Category', label: 'Category' },
  { key: 'Pages', label: 'Pages' },
  { key: 'Surface (m²)', label: 'Surface (m²)' },
  { key: 'Color', label: 'Color' },
  { key: 'B/W', label: 'B/W' },
  { key: 'Lines', label: 'Lines' },
  { key: 'Mixt', label: 'Mixt' },
  { key: 'Full Color', label: 'Full Color' },
  { key: 'Scan', label: 'Scan' },
]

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
    { Category: 'Custom', Pages: result.customPages.length, 'Surface (m²)': surface.toFixed(4), Color: '-', 'B/W': '-', Lines: `${Math.round(surface * 34)} €`, Mixt: `${Math.round(surface * 40)} €`, 'Full Color': `${Math.round(surface * 60)} €`, Scan: `${Math.round(surface * 14)} €` },
  ]
}

export function SheetTabs({ result, activeTab, onTabChange }: SheetTabsProps) {
  const tabs = [
    { id: 'sorted', label: `Sorted (${result.dimensions.length})` },
    { id: 'a4', label: `A4 (${result.a4Pages.length})` },
    { id: 'a3', label: `A3 (${result.a3Pages.length})` },
    { id: 'custom', label: `Custom (${result.customPages.length})` },
    ...result.rollSummaries.map(s => ({ id: `roll-${s.rollWidth}`, label: `Roll ${s.rollWidth}mm (${s.pages.length})` })),
    { id: 'costs', label: 'Cost Summary' },
    { id: 'optimization', label: 'Roll Optimization' },
  ]

  const renderTab = () => {
    switch (activeTab) {
      case 'sorted': {
        const sorted = [...result.dimensions].sort((a, b) => a.widthMm !== b.widthMm ? a.widthMm - b.widthMm : a.heightMm - b.heightMm)
        const cols: ColumnDef<GenericRow>[] = [
          { key: 'page', label: 'Page' },
          { key: 'widthMm', label: 'Width (mm)' },
          { key: 'heightMm', label: 'Height (mm)' },
          { key: 'category', label: 'Category' },
        ]
        return <DataTable columns={cols} data={sorted as unknown as GenericRow[]} />
      }
      case 'a4': {
        const cols: ColumnDef<GenericRow>[] = [
          { key: 'page', label: 'Page' },
          { key: 'widthMm', label: 'Width (mm)' },
          { key: 'heightMm', label: 'Height (mm)' },
        ]
        return <DataTable columns={cols} data={result.a4Pages as unknown as GenericRow[]} />
      }
      case 'a3': {
        const cols: ColumnDef<GenericRow>[] = [
          { key: 'page', label: 'Page' },
          { key: 'widthMm', label: 'Width (mm)' },
          { key: 'heightMm', label: 'Height (mm)' },
        ]
        return <DataTable columns={cols} data={result.a3Pages as unknown as GenericRow[]} />
      }
      case 'custom': {
        const cols: ColumnDef<GenericRow>[] = [
          { key: 'page', label: 'Page' },
          { key: 'widthMm', label: 'Width (mm)' },
          { key: 'heightMm', label: 'Height (mm)' },
          { key: 'optimalRollMm', label: 'Optimal Roll (mm)', render: (r) => r.optimalRollMm ?? '-' },
          { key: 'needsRotation', label: 'Rotation', render: (r) => r.needsRotation ? 'Yes' : 'No' },
          { key: 'wasteMm', label: 'Waste (mm)', render: (r) => r.wasteMm ?? 0 },
        ]
        return <DataTable columns={cols} data={result.customPages as unknown as GenericRow[]} />
      }
      case 'costs': {
        return <DataTable columns={COST_COLUMNS} data={costRows(result)} />
      }
      case 'optimization': {
        const cols: ColumnDef<GenericRow>[] = [
          { key: 'rollWidth', label: 'Roll Width (mm)' },
          { key: 'numPages', label: 'Pages' },
          { key: 'rotatedPages', label: 'Rotated' },
          { key: 'totalWaste', label: 'Total Waste (mm)' },
          { key: 'avgWaste', label: 'Avg Waste (mm)' },
        ]
        return <DataTable columns={cols} data={result.rollSummaries as unknown as GenericRow[]} />
      }
      default: {
        if (activeTab.startsWith('roll-')) {
          const rollWidth = Number(activeTab.replace('roll-', ''))
          const pages = result.rollGroups[rollWidth] ?? []
          const cols: ColumnDef<GenericRow>[] = [
            { key: 'page', label: 'Page' },
            { key: 'widthMm', label: 'Width (mm)' },
            { key: 'heightMm', label: 'Height (mm)' },
            { key: 'needsRotation', label: 'Rotation', render: (r) => r.needsRotation ? 'Yes' : 'No' },
            { key: 'wasteMm', label: 'Waste (mm)', render: (r) => r.wasteMm ?? 0 },
          ]
          return <DataTable columns={cols} data={pages as unknown as GenericRow[]} />
        }
        return null
      }
    }
  }

  return (
    <div className="sheet-tabs">
      <div className="tab-bar">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="tab-content">
        {renderTab()}
      </div>
    </div>
  )
}
