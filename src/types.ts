export interface PageInfo {
  page: number
  widthMm: number
  heightMm: number
  category: 'A4' | 'A3' | 'A2' | 'A1' | 'A0' | 'Custom'
  optimalRollMm?: number | null
  needsRotation?: boolean
  wasteMm?: number
}

export interface RollGroupSummary {
  rollWidth: number
  pages: PageInfo[]
  totalWaste: number
  rotatedPages: number
  avgWaste: number
}

export interface AnalysisResult {
  dimensions: PageInfo[]
  a4Pages: PageInfo[]
  a3Pages: PageInfo[]
  a2Pages: PageInfo[]
  a1Pages: PageInfo[]
  a0Pages: PageInfo[]
  customPages: PageInfo[]
  rollGroups: Record<number, PageInfo[]>
  rollSummaries: RollGroupSummary[]
  totalSurfaceAreaMm2: number
  surfaceAreaM2: number
  a2SurfaceAreaM2: number
  a1SurfaceAreaM2: number
  a0SurfaceAreaM2: number
  customSurfaceAreaM2: number
}

export type PriceTier = [number, number, number]

export type CustomPriceKey = 'Lines' | 'Mixt' | 'Full Color' | 'Scan'

export interface LogEntry {
  timestamp: string
  level: string
  message: string
}

export interface SheetTab {
  id: string
  label: string
}

export interface ColumnDef<T = Record<string, unknown>> {
  key: string
  label: string
  render?: (row: T) => React.ReactNode
}
