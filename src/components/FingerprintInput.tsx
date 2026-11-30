import { useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { FileUp, ShieldCheck, X } from 'lucide-react'
import { CopyButton } from '@/components/CopyButton'
import { formatBytes } from '@/lib/format'
import { MAX_FILE_BYTES, parseHashInput, sha256File } from '@/lib/hash'
import type { Fingerprint } from '@/lib/types'

const SOURCE_LABEL: Record<Fingerprint['source'], string> = {
  file: 'File',
  paste: 'Pasted fingerprint',
  link: 'Fingerprint from a shared link',
  list: 'Fingerprint from the list',
}

interface Props {
  value: Fingerprint | null
  onChange: (next: Fingerprint | null) => void
}

export function FingerprintInput({ value, onChange }: Props) {
  const [dragging, setDragging] = useState(false)
  const [busyName, setBusyName] = useState<string | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [pasted, setPasted] = useState('')
  const [pasteError, setPasteError] = useState<string | null>(null)
  const latest = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File) => {
    const ticket = ++latest.current
    setFileError(null)
    setPasteError(null)
    setPasted('')
    if (file.size > MAX_FILE_BYTES) {
      onChange(null)
      setFileError(
        `This file is ${formatBytes(file.size)}. Files up to 100 MB are supported. For a larger file, compute its SHA-256 elsewhere and paste the result below.`,
      )
      return
    }
    setBusyName(file.name)
    sha256File(file)
      .then((hash) => {
        if (ticket !== latest.current) return
        onChange({ hash, source: 'file', name: file.name, size: file.size })
      })
      .catch((error: unknown) => {
        if (ticket !== latest.current) return
        onChange(null)
        setFileError(
          error instanceof Error && /browser/.test(error.message)
            ? error.message
            : 'This file could not be read. Pick it again, or paste its fingerprint below.',
        )
      })
      .finally(() => {
        if (ticket === latest.current) setBusyName(null)
      })
  }

  const onPick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) handleFile(file)
  }

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setDragging(false)
    const file = event.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const onPaste = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value
    setPasted(raw)
    setFileError(null)
    if (raw.trim() === '') {
      setPasteError(null)
      return
    }
    const parsed = parseHashInput(raw)
    if (parsed.ok) {
      latest.current += 1
      setBusyName(null)
      setPasteError(null)
      onChange({ hash: parsed.hash, source: 'paste' })
    } else if (raw.trim().length >= 64) {
      setPasteError(parsed.error)
    } else {
      setPasteError(null)
    }
  }

  const onPasteBlur = () => {
    if (pasted.trim() === '') return
    const parsed = parseHashInput(pasted)
    if (!parsed.ok) setPasteError(parsed.error)
  }

  const clear = () => {
    latest.current += 1
    setBusyName(null)
    setFileError(null)
    setPasteError(null)
    setPasted('')
    onChange(null)
  }

  return (
    <div className="space-y-4">
      <label
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors focus-within:border-stamp ${
          dragging ? 'border-stamp bg-paper' : 'border-mist bg-surface hover:border-ink'
        }`}
      >
        <FileUp size={22} className="text-mist" aria-hidden />
        <span className="text-sm font-semibold">Drop a file here, or click to choose one</span>
        <span className="text-xs text-mist">Up to 100 MB. The fingerprint is computed in this browser.</span>
        <input ref={inputRef} type="file" className="sr-only" onChange={onPick} aria-label="Choose a file" />
      </label>

      {fileError ? (
        <p role="alert" className="rounded-md border border-error bg-surface px-3 py-2 text-sm text-error">
          {fileError}
        </p>
      ) : null}

      <div>
        <label htmlFor="paste-hash" className="eyebrow">
          Or paste a fingerprint
        </label>
        <input
          id="paste-hash"
          type="text"
          inputMode="text"
          autoComplete="off"
          spellCheck={false}
          value={pasted}
          onChange={onPaste}
          onBlur={onPasteBlur}
          placeholder="64 hex characters, with or without 0x"
          aria-invalid={pasteError ? true : undefined}
          aria-describedby={pasteError ? 'paste-error' : undefined}
          className="field mt-1.5 font-mono text-[13px]"
        />
        {pasteError ? (
          <p id="paste-error" role="alert" className="mt-2 text-sm text-error">
            {pasteError}
          </p>
        ) : null}
      </div>

      {busyName ? (
        <p role="status" className="rounded-md border border-line bg-paper px-3 py-3 text-sm text-mist">
          Computing the fingerprint of <span className="font-medium text-ink">{busyName}</span>...
        </p>
      ) : null}

      {value && !busyName ? (
        <div className="rounded-lg border border-line bg-paper p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="eyebrow">{SOURCE_LABEL[value.source]}</p>
              {value.source === 'file' && value.name ? (
                <p className="mt-1 truncate text-sm font-medium" title={value.name}>
                  {value.name}
                  {typeof value.size === 'number' ? <span className="font-normal text-mist"> ({formatBytes(value.size)})</span> : null}
                </p>
              ) : null}
            </div>
            <button type="button" onClick={clear} className="btn-small shrink-0" aria-label="Clear fingerprint">
              <X size={14} aria-hidden />
              Clear
            </button>
          </div>
          <p className="eyebrow mt-4">SHA-256 fingerprint</p>
          <div className="mt-1.5 flex items-start gap-2">
            <p className="min-w-0 flex-1 break-all font-mono text-[13px] leading-5 tabular-nums" data-testid="fingerprint">
              {value.hash}
            </p>
            <CopyButton value={value.hash} label="Copy fingerprint" />
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-mist">
            <ShieldCheck size={14} aria-hidden />
            Your file never leaves this device.
          </p>
        </div>
      ) : null}
    </div>
  )
}
