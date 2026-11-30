import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { LogOut, Wallet } from 'lucide-react'
import { CHAIN_ID, IS_TESTNET, NETWORK_NAME } from '@/config'
import { shortAddress } from '@/lib/format'

const NAV = [
  { id: 'how', label: 'How it works' },
  { id: 'faq', label: 'FAQ' },
  { id: 'safety', label: 'Safety' },
]

export function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function Mark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden>
      <rect x="1.5" y="1.5" width="25" height="25" rx="4" stroke="#C8321E" strokeWidth="2" />
      <rect x="5" y="5" width="18" height="18" rx="2" stroke="#C8321E" strokeWidth="1" strokeDasharray="2 2" />
      <path d="M9 14.5l3.5 3.5L19 10.5" stroke="#C8321E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function WalletButton() {
  const { address, isConnected } = useAccount()
  const { connect, connectors, isPending } = useConnect()
  const { disconnect } = useDisconnect()
  const connector = connectors[0]

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-2">
        <span className="hidden font-mono text-xs tabular-nums sm:inline" title={address}>
          {shortAddress(address)}
        </span>
        <button type="button" className="btn-small" onClick={() => disconnect()} aria-label="Disconnect wallet">
          <LogOut size={14} aria-hidden />
          <span className="sm:hidden">{shortAddress(address)}</span>
          <span className="hidden sm:inline">Disconnect</span>
        </button>
      </div>
    )
  }

  return (
    <button
      type="button"
      className="btn-small"
      disabled={isPending || !connector}
      onClick={() => connector && connect({ connector, chainId: CHAIN_ID })}
    >
      <Wallet size={14} aria-hidden />
      {isPending ? 'Connecting...' : 'Connect wallet'}
    </button>
  )
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <a href="/" className="flex items-center gap-2.5" aria-label="Arc Notary home">
          <Mark />
          <span className="font-serif text-lg font-semibold tracking-tight">Arc Notary</span>
          <span
            className={`hidden rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] sm:inline ${
              IS_TESTNET ? 'border-line text-mist' : 'border-ink text-ink'
            }`}
          >
            {NETWORK_NAME}
          </span>
        </a>
        <div className="flex items-center gap-4">
          <nav aria-label="Sections" className="hidden items-center gap-4 md:flex">
            {NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  scrollToSection(item.id)
                }}
                className="text-sm font-medium text-mist hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <WalletButton />
        </div>
      </div>
      <nav aria-label="Sections" className="mx-auto flex max-w-3xl gap-4 overflow-x-auto px-4 pb-2 md:hidden">
        {NAV.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={(e) => {
              e.preventDefault()
              scrollToSection(item.id)
            }}
            className="whitespace-nowrap text-xs font-medium text-mist hover:text-ink"
          >
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  )
}
