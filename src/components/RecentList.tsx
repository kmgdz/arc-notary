import { useState } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react'
import { useAccount } from 'wagmi'
import type { Hex } from 'viem'
import { CopyButton } from '@/components/CopyButton'
import { NotDeployed } from '@/components/Notices'
import { NETWORK_NAME, NOTARY_ADDRESS, addressUrl } from '@/config'
import { useMyRecords, useRecentPage } from '@/hooks/useNotary'
import { formatLocal, shortAddress, shortHash } from '@/lib/format'
import { MINE_SCAN_LIMIT, PAGE_SIZE } from '@/lib/notary'
import type { NumberedRecord } from '@/lib/notary'

interface Props {
  onCheck: (hash: Hex) => void
}

function Row({ item, onCheck }: { item: NumberedRecord; onCheck: (hash: Hex) => void }) {
  const { record, number } = item
  return (
    <li className="grid gap-x-4 gap-y-2 border-b border-dashed border-line px-4 py-3 last:border-b-0 sm:grid-cols-[3.5rem_1fr_auto] sm:items-start">
      <p className="font-mono text-xs tabular-nums text-mist">No. {number}</p>
      <div className="min-w-0 space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[13px] tabular-nums" title={record.hash}>
            {shortHash(record.hash)}
          </span>
          <CopyButton value={record.hash} label="Copy fingerprint" />
        </div>
        <p className="break-words text-sm">{record.note ? record.note : <span className="text-mist">No note</span>}</p>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-mist">
          <a
            href={addressUrl(record.notary)}
            target="_blank"
            rel="noopener noreferrer"
            className="link inline-flex items-center gap-1 font-mono"
            title={record.notary}
          >
            {shortAddress(record.notary)}
            <ExternalLink size={11} aria-hidden />
          </a>
          <span className="tabular-nums">{formatLocal(record.timestamp)}</span>
        </p>
      </div>
      <button type="button" className="btn-small justify-self-start sm:justify-self-end" onClick={() => onCheck(record.hash)}>
        Check
      </button>
    </li>
  )
}

export function RecentList({ onCheck }: Props) {
  const { address, isConnected } = useAccount()
  const [page, setPage] = useState(0)
  const [mineOnly, setMineOnly] = useState(false)
  const [minePage, setMinePage] = useState(0)

  const recent = useRecentPage(page, !mineOnly)
  const mine = useMyRecords(address, mineOnly)

  if (!NOTARY_ADDRESS) {
    return (
      <section aria-labelledby="recent-title" className="space-y-3">
        <h2 id="recent-title" className="font-serif text-xl font-semibold">
          Recent registrations
        </h2>
        <NotDeployed />
      </section>
    )
  }

  const mineRows = mine.data?.rows ?? []
  const mineTotalPages = Math.max(1, Math.ceil(mineRows.length / PAGE_SIZE))
  const shownMine = mineRows.slice(minePage * PAGE_SIZE, minePage * PAGE_SIZE + PAGE_SIZE)
  const totalPages = Math.max(1, Math.ceil((recent.data?.total ?? 0) / PAGE_SIZE))

  const rows = mineOnly ? shownMine : (recent.data?.rows ?? [])
  const query = mineOnly ? mine : recent
  const currentPage = mineOnly ? minePage : page
  const pages = mineOnly ? mineTotalPages : totalPages
  const setCurrentPage = mineOnly ? setMinePage : setPage

  let body
  if (mineOnly && !isConnected) {
    body = <p className="px-4 py-8 text-center text-sm text-mist">Connect a wallet to see the registrations made from it.</p>
  } else if (query.isLoading) {
    body = (
      <div role="status" className="space-y-4 px-4 py-5" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-10 animate-pulse rounded bg-line/70" />
        ))}
        <p className="text-sm text-mist">Loading registrations from {NETWORK_NAME}...</p>
      </div>
    )
  } else if (query.isError) {
    body = (
      <div role="alert" className="px-4 py-6">
        <p className="text-sm font-semibold">The list did not load</p>
        <p className="mt-1 text-sm text-mist">Could not read from {NETWORK_NAME}. Check your connection and try again.</p>
        <button type="button" className="btn-ghost mt-3" onClick={() => void query.refetch()}>
          Try again
        </button>
      </div>
    )
  } else if (rows.length === 0) {
    body = (
      <p className="px-4 py-8 text-center text-sm text-mist">
        {mineOnly
          ? mine.data && mine.data.scanned < mine.data.total
            ? `None of the newest ${mine.data.scanned} registrations were made from this wallet.`
            : 'This wallet has not registered anything on this network yet.'
          : `Nothing has been registered on ${NETWORK_NAME} yet. The first record will appear here.`}
      </p>
    )
  } else {
    body = (
      <ul>
        {rows.map((item) => (
          <Row key={item.record.hash} item={item} onCheck={onCheck} />
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="recent-title" className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="recent-title" className="font-serif text-xl font-semibold">
            {mineOnly ? 'My registrations' : 'Recent registrations'}
          </h2>
          <p className="mt-0.5 text-sm text-mist">
            {mineOnly ? 'Showing registrations made from your connected wallet.' : 'Newest first.'}
          </p>
        </div>
        <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={mineOnly}
            onChange={(e) => {
              setMineOnly(e.target.checked)
              setMinePage(0)
            }}
            className="h-4 w-4 accent-[#C8321E]"
          />
          My registrations
        </label>
      </div>

      {mineOnly ? (
        <p className="text-xs text-mist">
          This filter only narrows the view in your browser. Every registration is public either way
          {mine.data && mine.data.total > MINE_SCAN_LIMIT ? `, and only the newest ${MINE_SCAN_LIMIT} are searched` : ''}.
        </p>
      ) : null}

      <div className="card overflow-hidden">{body}</div>

      {pages > 1 && !(mineOnly && !isConnected) ? (
        <nav aria-label="Pages" className="flex items-center justify-between">
          <button
            type="button"
            className="btn-small"
            onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
            disabled={currentPage === 0}
          >
            <ChevronLeft size={14} aria-hidden />
            Newer
          </button>
          <p className="text-xs tabular-nums text-mist">
            Page {currentPage + 1} of {pages}
          </p>
          <button
            type="button"
            className="btn-small"
            onClick={() => setCurrentPage(Math.min(pages - 1, currentPage + 1))}
            disabled={currentPage >= pages - 1}
          >
            Older
            <ChevronRight size={14} aria-hidden />
          </button>
        </nav>
      ) : null}
    </section>
  )
}
