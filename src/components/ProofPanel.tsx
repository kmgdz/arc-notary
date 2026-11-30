import { useState } from 'react'
import { Check, ClipboardCopy, Download } from 'lucide-react'
import { writeClipboard } from '@/lib/clipboard'
import type { NotaryRecord } from '@/lib/notary'
import { downloadProof, proofJson } from '@/lib/proof'

type Status = { kind: 'ok' | 'blocked' | 'copy-failed'; text: string } | null

interface Props {
  record: NotaryRecord
  transactionHash?: string
}

/** Download, copy and read the proof JSON. Every action reports what happened. */
export function ProofPanel({ record, transactionHash }: Props) {
  const json = proofJson(record, transactionHash)
  const [status, setStatus] = useState<Status>(null)
  const [copied, setCopied] = useState(false)

  const onDownload = () => {
    setStatus(
      downloadProof(json, record.hash)
        ? { kind: 'ok', text: 'Proof downloaded.' }
        : { kind: 'blocked', text: 'Download blocked here. Use Copy proof, or open the app in its own tab.' },
    )
  }

  const onCopy = () => {
    void writeClipboard(json).then((ok) => {
      if (ok) {
        setStatus(null)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1800)
      } else {
        setStatus({ kind: 'copy-failed', text: 'Copy blocked here. Open Show proof and select the text by hand.' })
      }
    })
  }

  return (
    <>
      <button type="button" className="btn-small" onClick={onDownload}>
        <Download size={14} aria-hidden />
        Download proof (JSON)
      </button>
      <button type="button" className="btn-small" onClick={onCopy}>
        {copied ? <Check size={14} aria-hidden /> : <ClipboardCopy size={14} aria-hidden />}
        {copied ? 'Copied' : 'Copy proof (JSON)'}
      </button>
      <div className="basis-full">
        <p role="status" aria-live="polite" className={`min-h-[1.25rem] text-xs ${status && status.kind !== 'ok' ? 'text-error' : 'text-mist'}`}>
          {status ? status.text : ''}
          {status?.kind === 'ok' ? ' If no file appears, use Copy proof.' : ''}
        </p>
        <details className="mt-2 rounded-md border border-line bg-paper">
          <summary className="flex min-h-[44px] cursor-pointer items-center px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink">
            Show proof
          </summary>
          <pre
            className="max-h-72 select-all overflow-auto border-t border-line px-3 py-3 font-mono text-[12px] leading-5"
            tabIndex={0}
            aria-label="Proof JSON"
          >
            {json}
          </pre>
        </details>
      </div>
    </>
  )
}
