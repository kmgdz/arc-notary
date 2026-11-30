import { ExternalLink } from 'lucide-react'
import { CopyButton } from '@/components/CopyButton'
import { ProofPanel } from '@/components/ProofPanel'
import { NETWORK_NAME, addressUrl } from '@/config'
import { formatLocal, formatUtc, shortAddress } from '@/lib/format'
import type { NotaryRecord } from '@/lib/notary'

interface Props {
  record: NotaryRecord
  shareBase: string | null
  /** Shown as a heading above the stamp, for example after a fresh registration. */
  heading?: string
  transactionHash?: string
  transactionUrl?: string
}

export function Stamp({ children }: { children: string }) {
  return (
    <span className="inline-block -rotate-2 rounded-sm border-2 border-verified px-3 py-1 font-mono text-xs font-medium uppercase tracking-[0.18em] text-verified outline outline-1 outline-offset-2 outline-verified/40">
      {children}
    </span>
  )
}

export function RecordCard({ record, shareBase, heading, transactionHash, transactionUrl }: Props) {
  const shareLink = shareBase ? `${shareBase}#v=${record.hash.slice(2)}` : ''

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {heading ? <p className="font-serif text-lg font-semibold">{heading}</p> : null}
          <p className="eyebrow">{NETWORK_NAME}</p>
        </div>
        <Stamp>Registered</Stamp>
      </div>

      <dl className="mt-3">
        <div className="ledger-row">
          <dt className="ledger-label">Registered by</dt>
          <dd className="flex min-w-0 flex-wrap items-center gap-2">
            <a
              href={addressUrl(record.notary)}
              target="_blank"
              rel="noopener noreferrer"
              className="link inline-flex items-center gap-1 break-all font-mono text-[13px]"
              title={record.notary}
            >
              {shortAddress(record.notary)}
              <ExternalLink size={12} aria-hidden />
            </a>
            <CopyButton value={record.notary} label="Copy address" />
          </dd>
        </div>
        <div className="ledger-row">
          <dt className="ledger-label">Date and time</dt>
          <dd className="text-sm tabular-nums">
            <span className="block">{formatLocal(record.timestamp)} (your local time)</span>
            <span className="block text-mist">{formatUtc(record.timestamp)}</span>
          </dd>
        </div>
        <div className="ledger-row">
          <dt className="ledger-label">Block</dt>
          <dd className="font-mono text-[13px] tabular-nums">{record.blockNumber.toString()}</dd>
        </div>
        <div className="ledger-row">
          <dt className="ledger-label">Note</dt>
          <dd className="min-w-0 break-words text-sm">
            {record.note ? record.note : <span className="text-mist">No note</span>}
          </dd>
        </div>
        {transactionHash && transactionUrl ? (
          <div className="ledger-row">
            <dt className="ledger-label">Transaction</dt>
            <dd>
              <a
                href={transactionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link inline-flex items-center gap-1 font-mono text-[13px]"
              >
                View on the explorer
                <ExternalLink size={12} aria-hidden />
              </a>
            </dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <CopyButton value={shareLink} label="Copy a link to this result" text="Share this result" disabled={!shareLink} />
        <ProofPanel record={record} transactionHash={transactionHash} />
      </div>
      {shareLink ? (
        <p className="mt-3 break-all font-mono text-[11px] text-mist" data-testid="share-link">
          {shareLink}
        </p>
      ) : null}
    </div>
  )
}
