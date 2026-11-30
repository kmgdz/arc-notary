import { AlertTriangle, Info } from 'lucide-react'
import { NETWORK_NAME } from '@/config'

export function NotDeployed() {
  return (
    <div role="status" className="card flex items-start gap-3 p-4">
      <Info size={18} className="mt-0.5 shrink-0 text-mist" aria-hidden />
      <div>
        <p className="text-sm font-semibold">Not deployed</p>
        <p className="mt-1 text-sm text-mist">
          The Arc Notary contract has no address set for {NETWORK_NAME}, so lookups and registrations are turned off here.
        </p>
      </div>
    </div>
  )
}

export function MainnetNotice() {
  return (
    <div role="note" className="flex items-start gap-3 rounded-md border border-notice-ink/25 bg-notice px-4 py-3">
      <AlertTriangle size={16} className="mt-0.5 shrink-0 text-notice-ink" aria-hidden />
      <p className="text-sm text-notice-ink">
        This contract is unaudited. Records are permanent and public. It can't be changed or paused.
      </p>
    </div>
  )
}
