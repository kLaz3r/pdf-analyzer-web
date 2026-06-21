import type { LogEntry } from './types'

type LogCallback = (entry: LogEntry) => void

function pad(n: number): string {
  return n.toString().padStart(2, '0')
}

function timestamp(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export function createLogger(onEntry: LogCallback) {
  const log = (level: string, message: string) => {
    onEntry({ timestamp: timestamp(), level, message })
  }

  return {
    info: (msg: string) => log('INFO', msg),
    warn: (msg: string) => log('WARN', msg),
    error: (msg: string) => log('ERROR', msg),
    debug: (msg: string) => log('DEBUG', msg),
  }
}

export type Logger = ReturnType<typeof createLogger>
