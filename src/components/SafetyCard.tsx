import { ExternalLink } from 'lucide-react'
import { CopyButton } from '@/components/CopyButton'
import { NETWORK_NAME, NOTARY_ADDRESS, addressUrl } from '@/config'

const POINTS = [
  'No owner, no admin, no upgrade path.',
  'No function accepts or sends USDC.',
  'The first registration of a fingerprint wins; records cannot change.',
  'Unaudited. Use at your own risk.',
]

export function SafetyCard() {
  return (
    <section id="safety" aria-labelledby="safety-title" className="space-y-4">
      <h2 id="safety-title" className="font-serif text-xl font-semibold">
        Contract and safety
      </h2>
      <div className="card p-5">
        <dl>
          <div className="ledger-row">
            <dt className="ledger-label">Network</dt>
            <dd className="text-sm">{NETWORK_NAME}</dd>
          </div>
          <div className="ledger-row">
            <dt className="ledger-label">Contract</dt>
            <dd className="flex min-w-0 flex-wrap items-center gap-2">
              {NOTARY_ADDRESS ? (
                <>
                  <a
                    href={addressUrl(NOTARY_ADDRESS)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link inline-flex items-center gap-1 break-all font-mono text-[13px]"
                  >
                    {NOTARY_ADDRESS}
                    <ExternalLink size={12} aria-hidden />
                  </a>
                  <CopyButton value={NOTARY_ADDRESS} label="Copy contract address" />
                </>
              ) : (
                <span className="text-sm text-mist">Not deployed</span>
              )}
            </dd>
          </div>
        </dl>
        <ul className="mt-3 space-y-2 border-t border-line pt-4 text-sm">
          {POINTS.map((point) => (
            <li key={point} className="flex gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" aria-hidden />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
