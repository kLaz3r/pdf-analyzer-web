import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/utils'

interface FileInputProps {
  onFileSelect: (file: File) => void
  disabled: boolean
}

const baseClasses = "flex-1 min-w-[300px] cursor-pointer rounded-md border-2 border-dashed border-gray-300 bg-white p-12 text-center text-sm transition-colors dark:border-gray-600 dark:bg-[#1a1a24] dark:text-gray-300"
const dragOverClasses = "border-brand-purple bg-brand-purple/5 dark:bg-brand-purple/10"
const hasFileClasses = "border-solid border-green-500 dark:border-green-400"

export function FileInput({ onFileSelect, disabled }: FileInputProps) {
  const { t } = useTranslation()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)

  const handleFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf')) return
    setFileName(file.name)
    onFileSelect(file)
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div
      className={cn(baseClasses, dragOver && dragOverClasses, fileName && hasFileClasses)}
      onDragOver={e => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click() }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf"
        onChange={onChange}
        disabled={disabled}
        hidden
      />
      {fileName ? (
        <span className="font-semibold text-gray-900 dark:text-gray-100">{fileName}</span>
      ) : (
        <span className="text-gray-400 dark:text-gray-500">{t('fileInput.placeholder')}</span>
      )}
    </div>
  )
}
