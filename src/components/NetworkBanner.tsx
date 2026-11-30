import { useAccount, useSwitchChain } from 'wagmi'
import { AlertTriangle } from 'lucide-react'
import { CHAIN_ID, NETWORK_NAME, SWITCH_LABEL } from '@/config'

/** Shown when a connected wallet is on a different chain than the selected Arc network. */
export function NetworkBanner() {
  const { isConnected, chainId } = useAccount()
  const { switchChain, isPending, error } = useSwitchChain()

  if (!isConnected || chainId === CHAIN_ID) return null

  return (
    <div role="alert" className="rounded-lg border border-l-4 border-line border-l-stamp bg-surface px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-start gap-2 text-sm">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-stamp" aria-hidden />
          <span>Your wallet is on a different network. This app uses {NETWORK_NAME}.</span>
        </p>
        <button type="button" className="btn-primary" disabled={isPending} onClick={() => switchChain({ chainId: CHAIN_ID })}>
          {isPending ? 'Switching...' : SWITCH_LABEL}
        </button>
      </div>
      {error ? (
        <p className="mt-2 text-sm text-error">The wallet did not switch networks. Open the wallet, approve the switch, and try again.</p>
      ) : null}
    </div>
  )
}
