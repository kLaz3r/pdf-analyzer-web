import { useTranslation } from 'react-i18next'
import type { AnalysisResult } from '../types'
import { buildCostSummary } from '../pricing'
interface ResultsSummaryProps {
  result: AnalysisResult | null
  fileName: string | null
}

export function ResultsSummary({ result, fileName }: ResultsSummaryProps) {
  const { t } = useTranslation()
  if (!result) return null

  const costs = buildCostSummary(
    result.a4Pages.length,
    result.a3Pages.length,
    result.a2Pages.length,
    result.a1Pages.length,
    result.a0Pages.length,
    result.customPages.length,
    result.a2SurfaceAreaM2,
    result.a1SurfaceAreaM2,
    result.a0SurfaceAreaM2,
    result.customSurfaceAreaM2,
  )

  return (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-[#1a1a24]">
      <div className="h-1 w-full rounded-t-lg bg-brand-purple" />
      <div className="p-4">
        <h3 className="mb-2 text-base font-semibold">{t('summary.title')}</h3>
        <table className="mb-2 w-full border-collapse text-sm last:mb-0">
          <tbody>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              <td className="whitespace-nowrap px-2 py-1 font-semibold">{t('summary.file')}</td>
              <td className="px-2 py-1">{fileName ?? '-'}</td>
            </tr>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              <td className="whitespace-nowrap px-2 py-1 font-semibold">{t('summary.totalPages')}</td>
              <td className="px-2 py-1">{result.dimensions.length}</td>
            </tr>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              <td className="whitespace-nowrap px-2 py-1 font-semibold">{t('summary.a4Pages')}</td>
              <td className="px-2 py-1">{result.a4Pages.length}</td>
            </tr>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              <td className="whitespace-nowrap px-2 py-1 font-semibold">{t('summary.a3Pages')}</td>
              <td className="px-2 py-1">{result.a3Pages.length}</td>
            </tr>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              <td className="whitespace-nowrap px-2 py-1 font-semibold">{t('summary.a2Pages')}</td>
              <td className="px-2 py-1">{result.a2Pages.length}</td>
            </tr>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              <td className="whitespace-nowrap px-2 py-1 font-semibold">{t('summary.a1Pages')}</td>
              <td className="px-2 py-1">{result.a1Pages.length}</td>
            </tr>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              <td className="whitespace-nowrap px-2 py-1 font-semibold">{t('summary.a0Pages')}</td>
              <td className="px-2 py-1">{result.a0Pages.length}</td>
            </tr>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              <td className="whitespace-nowrap px-2 py-1 font-semibold">{t('summary.customPages')}</td>
              <td className="px-2 py-1">{result.customPages.length}</td>
            </tr>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              <td className="whitespace-nowrap px-2 py-1 font-semibold">{t('summary.rollGroups')}</td>
              <td className="px-2 py-1">{result.rollSummaries.length}</td>
            </tr>
          </tbody>
        </table>
        <h3 className="mb-2 text-base font-semibold">{t('summary.costs')}</h3>
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-brand-purple/[0.04] text-xs font-medium uppercase text-brand-purple/70 dark:border-gray-700 dark:bg-white/[0.03] dark:text-gray-400">
              <tr>
                <th className="px-3 py-2">{t('summary.category')}</th>
                <th className="px-3 py-2">{t('summary.pages')}</th>
                <th className="px-3 py-2">{t('summary.surface')}</th>
                <th className="px-3 py-2">{t('summary.color')}</th>
                <th className="px-3 py-2">{t('summary.bw')}</th>
                <th className="px-3 py-2">{t('summary.lines')}</th>
                <th className="px-3 py-2">{t('summary.mixt')}</th>
                <th className="px-3 py-2">{t('summary.fullColor')}</th>
                <th className="px-3 py-2">{t('summary.scan')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {costs.map(row => (
                <tr key={row.category} className="hover:bg-gray-50 dark:hover:bg-white/[0.03]">
                  <td className="whitespace-nowrap px-3 py-2 font-semibold text-gray-700 dark:text-gray-300">{row.category}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{row.numPages}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{row.surfaceAreaM2?.toFixed(4) ?? '-'}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{row.color !== null ? `${row.color.toFixed(2)} Lei` : '-'}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{row.bw !== null ? `${row.bw.toFixed(2)} Lei` : '-'}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{row.lines !== null ? `${row.lines} Lei` : '-'}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{row.mixt !== null ? `${row.mixt} Lei` : '-'}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{row.fullColor !== null ? `${row.fullColor} Lei` : '-'}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{row.scan !== null ? `${row.scan} Lei` : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
