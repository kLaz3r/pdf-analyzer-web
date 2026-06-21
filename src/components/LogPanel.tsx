import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { LogEntry } from '../types'
import { cn } from '../lib/utils'

interface LogPanelProps {
  logs: LogEntry[]
}

const levelColors: Record<string, string> = {
  INFO: 'text-blue-400',
  WARN: 'text-yellow-400',
  ERROR: 'text-red-400',
  DEBUG: 'text-purple-400',
}

export function LogPanel({ logs }: LogPanelProps) {
  const { t } = useTranslation()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs.length])

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-900 p-4 text-gray-300 dark:border-gray-700">
      <h3 className="mb-2 text-sm font-semibold text-gray-400">{t('logPanel.title')}</h3>
      <div className="max-h-48 overflow-y-auto font-mono text-xs leading-relaxed">
        {logs.length === 0 ? (
          <div className="italic text-gray-500">{t('logPanel.empty')}</div>
        ) : (
          logs.map((entry, i) => (
            <div key={i} className="py-[1px]">
              <span className="text-gray-500">{entry.timestamp}</span>
              {' '}
              <span className={cn('font-semibold', levelColors[entry.level] ?? 'text-gray-400')}>
                [{entry.level}]
              </span>
              {' '}
              <span>{entry.message}</span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
