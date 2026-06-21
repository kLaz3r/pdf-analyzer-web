import { useTranslation } from 'react-i18next'
import type { AnalysisResult } from '../types'
import { downloadExcel } from '../excel'

interface DownloadButtonProps {
  result: AnalysisResult | null
  fileName: string | null
}

export function DownloadButton({ result, fileName }: DownloadButtonProps) {
  const { t } = useTranslation()
  if (!result) return null

  const suggestedName = fileName
    ? fileName.replace(/\.pdf$/i, '_analysis.xlsx')
    : 'combined_page_dimensions.xlsx'

  return (
    <button className="btn btn-download" onClick={() => downloadExcel(result, suggestedName)}>
      {t('download.button')}
    </button>
  )
}
