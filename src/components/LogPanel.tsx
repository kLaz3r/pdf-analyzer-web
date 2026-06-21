import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { LogEntry } from '../types'

interface LogPanelProps {
  logs: LogEntry[]
}

export function LogPanel({ logs }: LogPanelProps) {
  const { t } = useTranslation()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs.length])

  return (
    <div className="log-panel">
      <h3>{t('logPanel.title')}</h3>
      <div className="log-entries">
        {logs.length === 0 ? (
          <div className="log-empty">{t('logPanel.empty')}</div>
        ) : (
          logs.map((entry, i) => (
            <div key={i} className={`log-entry log-${entry.level.toLowerCase()}`}>
              <span className="log-time">{entry.timestamp}</span>
              {' '}
              <span className="log-level">[{entry.level}]</span>
              {' '}
              <span className="log-msg">{entry.message}</span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
