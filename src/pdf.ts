import * as pdfjsLib from 'pdfjs-dist'
import { Config } from './config'
import { categorizePageCategory } from './categorize'
import type { PageInfo } from './types'
import type { Logger } from './logger'

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'

export async function getPageDimensions(file: File, logger: Logger): Promise<PageInfo[]> {
  const arrayBuffer = await file.arrayBuffer()
  const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise

  logger.info(`Processing PDF with ${pdfDoc.numPages} pages`)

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
      logger.warn(`Error processing page ${i}`)
    }
  }

  logger.info(`Successfully processed ${pages.length} pages`)
  return pages
}
