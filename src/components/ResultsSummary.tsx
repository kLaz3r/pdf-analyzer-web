import type { AnalysisResult } from '../types'
import { buildCostSummary } from '../pricing'

interface ResultsSummaryProps {
  result: AnalysisResult | null
  fileName: string | null
}

export function ResultsSummary({ result, fileName }: ResultsSummaryProps) {
  if (!result) return null

  const costs = buildCostSummary(
    result.a4Pages.length,
    result.a3Pages.length,
    result.customPages.length,
    result.surfaceAreaM2
  )

  return (
    <div className="results-summary">
      <h3>Summary</h3>
      <table>
        <tbody>
          <tr><td>File:</td><td>{fileName ?? '-'}</td></tr>
          <tr><td>Total pages:</td><td>{result.dimensions.length}</td></tr>
          <tr><td>A4 pages:</td><td>{result.a4Pages.length}</td></tr>
          <tr><td>A3 pages:</td><td>{result.a3Pages.length}</td></tr>
          <tr><td>Custom pages:</td><td>{result.customPages.length}</td></tr>
          <tr><td>Roll groups:</td><td>{result.rollSummaries.length}</td></tr>
        </tbody>
      </table>
      <h3>Costs</h3>
      <table>
        <thead>
          <tr>
            <th>Category</th>
            <th>Pages</th>
            <th>Surface (m²)</th>
            <th>Color</th>
            <th>B/W</th>
            <th>Lines</th>
            <th>Mixt</th>
            <th>Full Color</th>
            <th>Scan</th>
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
