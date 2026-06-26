import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '../types'
import { cn } from '../lib/utils'

interface DataTableProps<T extends Record<string, unknown>> {
  columns: ColumnDef<T>[]
  data: T[]
  printedPages?: Set<number>
  onTogglePrinted?: (page: number) => void
}

export function DataTable<T extends Record<string, unknown>>({ columns, data, printedPages, onTogglePrinted }: DataTableProps<T>) {
  const { t } = useTranslation()
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortAsc, setSortAsc] = useState(true)

  const allColumns = useMemo<ColumnDef<T>[]>(() => {
    if (!printedPages || !onTogglePrinted) return columns
    return [
      {
        key: '__printed__',
        label: t('sheetTabs.printed'),
        render: (row) => (
          <input
            type="checkbox"
            checked={printedPages.has((row as unknown as { page: number }).page)}
            onChange={() => onTogglePrinted((row as unknown as { page: number }).page)}
            className="h-4 w-4 cursor-pointer rounded border-gray-300 text-brand-purple focus:ring-brand-purple"
          />
        ),
      } as ColumnDef<T>,
      ...columns,
    ]
  }, [columns, printedPages, onTogglePrinted, t])

  const sorted = useMemo(() => {
    if (!sortKey) return data
    return [...data].sort((a, b) => {
      const aVal = a[sortKey]
      const bVal = b[sortKey]
      if (aVal == null) return 1
      if (bVal == null) return -1
      const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0
      return sortAsc ? cmp : -cmp
    })
  }, [data, sortKey, sortAsc])

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc)
    } else {
      setSortKey(key)
      setSortAsc(true)
    }
  }

  if (data.length === 0) {
    return <div className="p-6 text-center text-sm text-gray-400 dark:text-gray-500">{t('dataTable.noData')}</div>
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-gray-200 bg-brand-purple/[0.04] text-xs font-medium uppercase text-brand-purple/70 dark:border-gray-700 dark:bg-white/[0.03] dark:text-gray-400">
          <tr>
            {allColumns.map(col => (
              <th
                key={col.key}
                onClick={() => toggleSort(col.key)}
                className={cn(
                  "sticky top-0 cursor-pointer select-none px-2.5 py-2",
                  sortKey === col.key && "bg-blue-50 text-brand-purple dark:bg-blue-900/20"
                )}
              >
                {col.label}
                {sortKey === col.key && (
                  <span className="text-[0.6875rem]">{sortAsc ? ' ▲' : ' ▼'}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {sorted.map((row, i) => (
            <tr key={i} className={cn("hover:bg-gray-50 dark:hover:bg-white/[0.03]", printedPages?.has((row as unknown as { page: number }).page) && "bg-brand-purple/[0.04] dark:bg-brand-purple/[0.07]")}>
              {allColumns.map(col => {
                const val = col.render
                  ? col.render(row as T)
                  : (row[col.key] as string | number)
                return <td key={col.key} className="whitespace-nowrap px-2.5 py-1.5 text-gray-700 dark:text-gray-300">{val ?? ''}</td>
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
