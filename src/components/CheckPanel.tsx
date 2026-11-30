import { SearchX } from 'lucide-react'
import { NotDeployed } from '@/components/Notices'
import { RecordCard } from '@/components/RecordCard'
import { NETWORK_NAME, NOTARY_ADDRESS } from '@/config'
import { useRecord, useShareBase } from '@/hooks/useNotary'
import type { Fingerprint } from '@/lib/types'

export function CheckPanel({ fingerprint }: { fingerprint: Fingerprint | null }) {
  const hash = fingerprint?.hash ?? null
  const query = useRecord(hash)
  const shareBase = useShareBase()

  if (!NOTARY_ADDRESS) return <NotDeployed />

  if (!hash) {
    return (
      <p className="rounded-md border border-dashed border-line px-4 py-6 text-center text-sm text-mist">
        Choose a file or paste a fingerprint to see whether it is on the record.
      </p>
    )
  }

  if (query.isLoading) {
    return (
      <div role="status" className="card space-y-3 p-5" aria-busy="true">
        <div className="h-4 w-40 animate-pulse rounded bg-line" />
        <div className="h-4 w-64 animate-pulse rounded bg-line" />
        <p className="text-sm text-mist">Looking up this fingerprint on {NETWORK_NAME}...</p>
      </div>
    )
  }

  if (query.isError) {
    return (
      <div role="alert" className="card p-5">
        <p className="text-sm font-semibold">The lookup did not finish</p>
        <p className="mt-1 text-sm text-mist">Could not read from {NETWORK_NAME}. Check your connection and try again.</p>
        <button type="button" className="btn-ghost mt-3" onClick={() => void query.refetch()}>
          Try again
        </button>
      </div>
    )
  }

  if (query.data) {
    return <RecordCard record={query.data} shareBase={shareBase} />
  }

  return (
    <div className="card p-5">
      <div className="flex items-start gap-3">
        <SearchX size={20} className="mt-0.5 shrink-0 text-mist" aria-hidden />
        <div>
          <p className="font-serif text-lg font-semibold">Not found on Arc</p>
          <p className="mt-1 text-sm text-mist">
            This exact fingerprint has not been registered on {NETWORK_NAME}. A file that changed by even one byte has a different
            fingerprint.
          </p>
        </div>
      </div>
    </div>
  )
}
