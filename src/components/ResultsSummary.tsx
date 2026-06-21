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
    result.customPages.length,
    result.surfaceAreaM2
  )

  return (
    <div className="results-summary">
      <h3>{t('summary.title')}</h3>
      <table>
        <tbody>
          <tr><td>{t('summary.file')}</td><td>{fileName ?? '-'}</td></tr>
          <tr><td>{t('summary.totalPages')}</td><td>{result.dimensions.length}</td></tr>
          <tr><td>{t('summary.a4Pages')}</td><td>{result.a4Pages.length}</td></tr>
          <tr><td>{t('summary.a3Pages')}</td><td>{result.a3Pages.length}</td></tr>
          <tr><td>{t('summary.customPages')}</td><td>{result.customPages.length}</td></tr>
          <tr><td>{t('summary.rollGroups')}</td><td>{result.rollSummaries.length}</td></tr>
        </tbody>
      </table>
      <h3>{t('summary.costs')}</h3>
      <table>
        <thead>
          <tr>
            <th>{t('summary.category')}</th>
            <th>{t('summary.pages')}</th>
            <th>{t('summary.surface')}</th>
            <th>{t('summary.color')}</th>
            <th>{t('summary.bw')}</th>
            <th>{t('summary.lines')}</th>
            <th>{t('summary.mixt')}</th>
            <th>{t('summary.fullColor')}</th>
            <th>{t('summary.scan')}</th>
          </tr>
        </thead>
        <tbody>
          {costs.map(row => (
            <tr key={row.category}>
              <td>{row.category}</td>
              <td>{row.numPages}</td>
              <td>{row.surfaceAreaM2?.toFixed(4) ?? '-'}</td>
              <td>{row.color !== null ? `${row.color.toFixed(2)} €` : '-'}</td>
              <td>{row.bw !== null ? `${row.bw.toFixed(2)} €` : '-'}</td>
              <td>{row.lines !== null ? `${row.lines} €` : '-'}</td>
              <td>{row.mixt !== null ? `${row.mixt} €` : '-'}</td>
              <td>{row.fullColor !== null ? `${row.fullColor} €` : '-'}</td>
              <td>{row.scan !== null ? `${row.scan} €` : '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
