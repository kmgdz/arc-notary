import { CHAIN_ID, EXPLORER_BASE, IS_MAINNET, IS_TESTNET, NETWORK_NAME, RPC_URL } from '@/config'
import { BRIDGE_URL, FAUCET_URL } from '@/lib/links'

const STEPS = [
  'Choose a file. The app computes its SHA-256 fingerprint on your device. The file is never uploaded.',
  'Check or register. Checking is free and needs no wallet. Registering needs a wallet and a small network fee in USDC.',
  'The record is public and permanent: the fingerprint, who registered it, and when (the time of the block that included it).',
  'Anyone can check a file later. If even one byte changed, the fingerprint is different and it will not be found.',
  'Share the result link or download the proof file.',
]

const FAQ: { q: string; a: string }[] = [
  {
    q: 'Does this prove I created the file?',
    a: 'No. It proves that this address registered this fingerprint at this block time. The first address to register a fingerprint holds the record, and anyone who has the file could register it. Someone who has the same file, or who sees your pending transaction, could register the same fingerprint first. The earliest registration is the one on record.',
  },
  {
    q: 'Is it legal proof?',
    a: 'Not by itself. Its weight depends on where you are and on context. Ask a legal professional if it matters.',
  },
  {
    q: 'Is my file stored?',
    a: 'No. Only its fingerprint, an optional note of up to 140 bytes, your address and the time are stored.',
  },
  {
    q: 'Can others see the note?',
    a: 'Yes, the note, address and time are public on the blockchain. Do not put private information in the note.',
  },
  { q: 'Can I delete or edit a record?', a: 'No. Records are permanent.' },
  {
    q: 'Why is my file "not found"?',
    a: 'The exact file has not been registered on this network, or the file differs by even one byte, or you are on the other network (testnet and mainnet are separate).',
  },
  {
    q: 'Is the fingerprint private?',
    a: 'A fingerprint does not reveal the content, but anyone who has the same file can compute the same fingerprint.',
  },
  {
    q: 'What does it cost?',
    a: 'The app and contract charge nothing. You pay only the normal network fee in USDC when you register; checking is free.',
  },
  {
    q: 'Is this safe to use?',
    a: 'The contract is small, has automated tests and, on mainnet, a public verified source, but it has not been independently audited. It has no owner and cannot be paused or changed. No function accepts or sends USDC.',
  },
]

export function HowItWorks() {
  return (
    <section id="how" aria-labelledby="how-title" className="space-y-4">
      <h2 id="how-title" className="font-serif text-xl font-semibold">
        How it works
      </h2>
      <ol className="card divide-y divide-dashed divide-line">
        {STEPS.map((step, i) => (
          <li key={step} className="flex gap-4 px-4 py-3.5">
            <span className="font-mono text-sm font-medium tabular-nums text-ink">{String(i + 1).padStart(2, '0')}</span>
            <p className="text-sm leading-6">{step}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function BeforeYouStart() {
  return (
    <section aria-labelledby="before-title" className="space-y-4">
      <h2 id="before-title" className="font-serif text-xl font-semibold">
        Before you start
      </h2>
      <ul className="card space-y-4 p-5 text-sm leading-6">
        <li>
          <p className="font-semibold">A wallet for registering</p>
          <p className="text-mist">Any EVM wallet such as MetaMask works. The app never sees your seed phrase.</p>
        </li>
        <li>
          <p className="font-semibold">The Arc network</p>
          <p className="text-mist">The app offers to add and switch for you. Details for {NETWORK_NAME}:</p>
          <dl className="mt-2 space-y-1 font-mono text-[13px]">
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-mist">RPC</dt>
              <dd className="break-all">{RPC_URL}</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-mist">Chain ID</dt>
              <dd className="tabular-nums">{CHAIN_ID}</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-mist">Currency</dt>
              <dd>USDC</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-mist">Explorer</dt>
              <dd className="break-all">{EXPLORER_BASE}</dd>
            </div>
          </dl>
        </li>
        <li>
          <p className="font-semibold">USDC on Arc for fees</p>
          {IS_MAINNET ? (
            <p className="text-mist">
              Bridge USDC at{' '}
              <a href={BRIDGE_URL} target="_blank" rel="noopener noreferrer" className="link">
                bridge.usdc.com
              </a>{' '}
              or use a provider that supports Arc.
            </p>
          ) : null}
          {IS_TESTNET ? (
            <p className="text-mist">
              Get testnet USDC from the{' '}
              <a href={FAUCET_URL} target="_blank" rel="noopener noreferrer" className="link">
                Circle faucet
              </a>
              . Testnet USDC has no value.
            </p>
          ) : null}
        </li>
      </ul>
    </section>
  )
}

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="space-y-4">
      <h2 id="faq-title" className="font-serif text-xl font-semibold">
        FAQ
      </h2>
      <div className="card divide-y divide-line">
        {FAQ.map((item) => (
          <details key={item.q} className="group px-4 py-1">
            <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink [&::-webkit-details-marker]:hidden">
              {item.q}
              <span className="font-mono text-mist transition-transform group-open:rotate-45" aria-hidden>
                +
              </span>
            </summary>
            <p className="pb-3 pr-6 text-sm leading-6 text-mist">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
