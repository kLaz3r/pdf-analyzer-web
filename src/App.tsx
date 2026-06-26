import { useState, useCallback, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { AnalysisResult, LogEntry } from './types'
import { getPageDimensions } from './pdf'
import { groupAndSortPages } from './categorize'
import { organizeCustomPagesByRoll } from './roll'
import { calculateSurfaceArea, convertToMetersSquared } from './pricing'
import { createLogger } from './logger'
import { FileInput } from './components/FileInput'
import { ResultsSummary } from './components/ResultsSummary'
import { LogPanel } from './components/LogPanel'
import { SheetTabs } from './components/SheetTabs'
import { DownloadButton } from './components/DownloadButton'
import { ThemeToggle } from './components/ui/theme-toggle'

export default function App() {
  const { t } = useTranslation()
  const [file, setFile] = useState<File | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [running, setRunning] = useState(false)
  const [activeTab, setActiveTab] = useState('sorted')
  const [printedPages, setPrintedPages] = useState<Set<number>>(new Set())
  const logsRef = useRef<LogEntry[]>([])

  const handleTogglePrinted = useCallback((pageNum: number) => {
    setPrintedPages(prev => {
      const next = new Set(prev)
      if (next.has(pageNum)) {
        next.delete(pageNum)
      } else {
        next.add(pageNum)
      }
      return next
    })
  }, [])

  const addLog = useCallback((entry: LogEntry) => {
    logsRef.current = [...logsRef.current, entry]
    setLogs([...logsRef.current])
  }, [])

  // eslint-disable-next-line react-hooks/refs
  const logger = useRef(createLogger(addLog)).current

  const handleFileSelect = useCallback((f: File) => {
    setFile(f)
    setFileName(f.name)
    setResult(null)
    setLogs([])
    setActiveTab('sorted')
    setPrintedPages(new Set())
    logsRef.current = []
  }, [])

  const handleRun = useCallback(async () => {
    if (!file || running) return
    setRunning(true)
    setResult(null)
    setLogs([])
    logsRef.current = []
    setActiveTab('sorted')
    setPrintedPages(new Set())

    try {
      logger.info(t('logs.startingAnalysis'))
      const dimensions = await getPageDimensions(file, logger)
      if (dimensions.length === 0) {
        logger.error(t('logs.noPagesFound'))
        setRunning(false)
        return
      }

      const { a4, a3, a2, a1, a0, custom } = groupAndSortPages(dimensions)
      logger.info(t('logs.foundPages', { a4: a4.length, a3: a3.length, a2: a2.length, a1: a1.length, a0: a0.length, custom: custom.length }))

      const { rollGroups, summaries } = organizeCustomPagesByRoll(custom)
      logger.info(t('logs.customPagesOrganized', { count: summaries.length }))

      const totalSurfaceAreaMm2 = calculateSurfaceArea(custom)
      const surfaceAreaM2 = convertToMetersSquared(totalSurfaceAreaMm2)
      const a2SurfaceAreaM2 = convertToMetersSquared(calculateSurfaceArea(a2))
      const a1SurfaceAreaM2 = convertToMetersSquared(calculateSurfaceArea(a1))
      const a0SurfaceAreaM2 = convertToMetersSquared(calculateSurfaceArea(a0))
      const customSurfaceAreaM2 = convertToMetersSquared(calculateSurfaceArea(custom))
      logger.info(t('logs.surfaceArea', { area: surfaceAreaM2.toFixed(4) }))

      const res: AnalysisResult = {
        dimensions,
        a4Pages: a4,
        a3Pages: a3,
        a2Pages: a2,
        a1Pages: a1,
        a0Pages: a0,
        customPages: custom,
        rollGroups,
        rollSummaries: summaries,
        totalSurfaceAreaMm2,
        surfaceAreaM2,
        a2SurfaceAreaM2,
        a1SurfaceAreaM2,
        a0SurfaceAreaM2,
        customSurfaceAreaM2,
      }

      setResult(res)
      logger.info(t('logs.analysisComplete'))
    } catch (err) {
      logger.error(t('logs.analysisFailed', { error: err instanceof Error ? err.message : String(err) }))
    } finally {
      setRunning(false)
    }
  }, [file, running, logger, t])

  return (
    <div className={`mx-auto flex max-w-6xl flex-col gap-4 p-4 ${!file ? 'min-h-screen justify-center' : ''}`}>
      <header className="text-center">
        <img src="/logotip.png" alt="Logo" className="mx-auto mb-2 h-20 w-auto object-contain" />
        <div className="flex items-center justify-center gap-3">
          <h1 className="text-2xl font-bold">
            {t('app.title')}
            <span className="ml-2 inline-flex items-center rounded-full border border-brand-orange bg-brand-orange/10 px-2 py-0.5 text-xs font-semibold text-brand-orange">Beta</span>
          </h1>
          <ThemeToggle />
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{t('app.subtitle')}</p>
      </header>

      <div className="flex flex-wrap items-start gap-3">
        <FileInput onFileSelect={handleFileSelect} disabled={running} />
        <div className="flex shrink-0 items-center gap-2">
          <button
            className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-purple px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-purple/85 disabled:pointer-events-none disabled:opacity-50"
            onClick={handleRun}
            disabled={!file || running}
          >
            {running ? t('app.processing') : t('app.runAnalysis')}
          </button>
          <DownloadButton result={result} fileName={fileName} />
        </div>
      </div>

      <ResultsSummary result={result} fileName={fileName} />

      {result && (
        <SheetTabs result={result} activeTab={activeTab} onTabChange={setActiveTab} printedPages={printedPages} onTogglePrinted={handleTogglePrinted} />
      )}

      <LogPanel logs={logs} />
    </div>
  )
}
