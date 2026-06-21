import { useState, useCallback, useRef } from 'react'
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
import './App.css'

export default function App() {
  const [file, setFile] = useState<File | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [running, setRunning] = useState(false)
  const [activeTab, setActiveTab] = useState('sorted')
  const [verbose, setVerbose] = useState(false)
  const logsRef = useRef<LogEntry[]>([])
  const verboseRef = useRef(verbose)

  verboseRef.current = verbose

  const addLog = useCallback((entry: LogEntry) => {
    if (entry.level === 'DEBUG' && !verboseRef.current) return
    logsRef.current = [...logsRef.current, entry]
    setLogs([...logsRef.current])
  }, [])

  const logger = useRef(createLogger(addLog)).current

  const handleFileSelect = useCallback((f: File) => {
    setFile(f)
    setFileName(f.name)
    setResult(null)
    setLogs([])
    setActiveTab('sorted')
    logsRef.current = []
  }, [])

  const handleRun = useCallback(async () => {
    if (!file || running) return
    setRunning(true)
    setResult(null)
    setLogs([])
    logsRef.current = []
    setActiveTab('sorted')

    try {
      logger.info('Starting analysis...')
      const dimensions = await getPageDimensions(file, logger)
      if (dimensions.length === 0) {
        logger.error('No pages found in PDF')
        setRunning(false)
        return
      }

      const { a4, a3, custom } = groupAndSortPages(dimensions)
      logger.info(`Found ${a4.length} A4, ${a3.length} A3, ${custom.length} Custom pages`)

      const { rollGroups, summaries } = organizeCustomPagesByRoll(custom)
      logger.info(`Custom pages organized into ${summaries.length} roll groups`)

      const totalSurfaceAreaMm2 = calculateSurfaceArea(custom)
      const surfaceAreaM2 = convertToMetersSquared(totalSurfaceAreaMm2)
      logger.info(`Custom pages surface area: ${surfaceAreaM2.toFixed(4)} m²`)

      const res: AnalysisResult = {
        dimensions,
        a4Pages: a4,
        a3Pages: a3,
        customPages: custom,
        rollGroups,
        rollSummaries: summaries,
        totalSurfaceAreaMm2,
        surfaceAreaM2,
      }

      setResult(res)
      logger.info('Analysis complete!')
    } catch (err) {
      logger.error(`Analysis failed: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setRunning(false)
    }
  }, [file, running, logger])

  return (
    <div className="app">
      <header className="app-header">
        <h1>PDF Analyzer</h1>
        <p className="subtitle">Page Dimensions &amp; Print Cost Calculator</p>
      </header>

      <div className="toolbar">
        <FileInput onFileSelect={handleFileSelect} disabled={running} />
        <div className="toolbar-actions">
          <label className="verbose-toggle">
            <input
              type="checkbox"
              checked={verbose}
              onChange={e => setVerbose(e.target.checked)}
            />
            Verbose
          </label>
          <button
            className="btn btn-run"
            onClick={handleRun}
            disabled={!file || running}
          >
            {running ? 'Processing…' : 'Run Analysis'}
          </button>
          <DownloadButton result={result} fileName={fileName} />
        </div>
      </div>

      <ResultsSummary result={result} fileName={fileName} />

      {result && (
        <SheetTabs result={result} activeTab={activeTab} onTabChange={setActiveTab} />
      )}

      <LogPanel logs={logs} />
    </div>
  )
}
