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
    <button
      className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-teal px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-teal-light disabled:pointer-events-none disabled:opacity-50"
      onClick={() => downloadExcel(result, suggestedName)}
    >
      {t('download.button')}
    </button>
  )
}
