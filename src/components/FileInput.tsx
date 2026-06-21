import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

interface FileInputProps {
  onFileSelect: (file: File) => void
  disabled: boolean
}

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
      className={`file-input ${dragOver ? 'drag-over' : ''} ${fileName ? 'has-file' : ''}`}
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
        <span className="file-name">{fileName}</span>
      ) : (
        <span className="file-placeholder">{t('fileInput.placeholder')}</span>
      )}
    </div>
  )
}
