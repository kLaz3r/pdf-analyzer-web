import * as pdfjsLib from 'pdfjs-dist'
import { Config } from './config'
import { categorizePageCategory } from './categorize'
import type { PageInfo } from './types'
import type { Logger } from './logger'
import i18n from './i18n'

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'

export async function getPageDimensions(file: File, logger: Logger): Promise<PageInfo[]> {
  const arrayBuffer = await file.arrayBuffer()
  const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise

  logger.info(i18n.t('logs.processingPdf', { count: pdfDoc.numPages }))

  const pages: PageInfo[] = []

  for (let i = 1; i <= pdfDoc.numPages; i++) {
    try {
      const page = await pdfDoc.getPage(i)
      const viewport = page.getViewport({ scale: 1 })
      const widthPoints = viewport.width
      const heightPoints = viewport.height

      const widthMm = Math.round(widthPoints / Config.POINTS_TO_MM)
      const heightMm = Math.round(heightPoints / Config.POINTS_TO_MM)
      const category = categorizePageCategory(widthMm, heightMm)

      pages.push({
        page: i,
        widthMm,
        heightMm,
        category,
      })
    } catch {
      logger.warn(i18n.t('logs.errorProcessingPage', { page: i }))
    }
  }

  logger.info(i18n.t('logs.successfullyProcessed', { count: pages.length }))
  return pages
}
