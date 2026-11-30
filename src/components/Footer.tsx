import { IS_MAINNET, NOTARY_ADDRESS, addressUrl } from '@/config'
import { GITHUB_URL, verifiedSourceUrl } from '@/lib/links'

export function Footer() {
  return (
    <footer className="border-t border-line pb-24 pt-6">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="link">
          Code on GitHub
        </a>
        {NOTARY_ADDRESS ? (
          <a href={addressUrl(NOTARY_ADDRESS)} target="_blank" rel="noopener noreferrer" className="link">
            Contract on the explorer
          </a>
        ) : null}
        {IS_MAINNET && NOTARY_ADDRESS ? (
          <a href={verifiedSourceUrl(NOTARY_ADDRESS)} target="_blank" rel="noopener noreferrer" className="link">
            Verified source
          </a>
        ) : null}
      </div>
      <p className="mt-3 text-xs text-mist">Unaudited. Records are public and permanent.</p>
    </footer>
  )
}
