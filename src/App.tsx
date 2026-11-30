import { useEffect, useState } from 'react'
import type { Hex } from 'viem'
import { CheckPanel } from '@/components/CheckPanel'
import { Faq, BeforeYouStart, HowItWorks } from '@/components/InfoSections'
import { Footer } from '@/components/Footer'
import { FingerprintInput } from '@/components/FingerprintInput'
import { Header } from '@/components/Header'
import { ModeSwitch } from '@/components/ModeSwitch'
import { NetworkBanner } from '@/components/NetworkBanner'
import { RecentList } from '@/components/RecentList'
import { RegisterPanel } from '@/components/RegisterPanel'
import { SafetyCard } from '@/components/SafetyCard'
import type { Fingerprint, Mode } from '@/lib/types'

/** Reads a share link of the form #v=<64 hex>. Anything else is ignored. */
function readHashRoute(): Hex | null {
  const match = /^#v=(?:0x)?([0-9a-fA-F]{64})$/.exec(window.location.hash)
  if (!match) return null
  const hash: Hex = `0x${match[1].toLowerCase()}`
  return hash
}

function initialFingerprint(): Fingerprint | null {
  const hash = readHashRoute()
  return hash ? { hash, source: 'link' } : null
}

export default function App() {
  const [mode, setMode] = useState<Mode>('check')
  const [fingerprint, setFingerprint] = useState<Fingerprint | null>(initialFingerprint)
  const [inputKey, setInputKey] = useState(0)

  useEffect(() => {
    const onHashChange = () => {
      const hash = readHashRoute()
      if (!hash) return
      setMode('check')
      setFingerprint({ hash, source: 'link' })
      setInputKey((n) => n + 1)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const loadFromList = (hash: Hex) => {
    setMode('check')
    setFingerprint({ hash, source: 'list' })
    setInputKey((n) => n + 1)
    document.getElementById('notary')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="min-h-dvh">
      <Header />
      <main className="mx-auto max-w-3xl space-y-12 px-4 pb-8 pt-10">
        <section id="notary" aria-labelledby="hero-title" className="space-y-6">
          <div className="space-y-3">
            <p className="eyebrow">SHA-256 fingerprints on Arc</p>
            <h1 id="hero-title" className="text-balance font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Put a file's fingerprint on the record.
            </h1>
            <p className="max-w-[60ch] text-pretty text-base leading-7 text-mist">
              Compute a file's SHA-256 fingerprint in your browser and record it on Arc with a timestamp. Anyone can check a file or a
              fingerprint against the record later. The file itself never leaves your device.
            </p>
          </div>

          <NetworkBanner />

          <ModeSwitch mode={mode} onChange={setMode} />

          <div id="mode-panel" role="tabpanel" aria-labelledby={`tab-${mode}`} className="space-y-5">
            <FingerprintInput key={inputKey} value={fingerprint} onChange={setFingerprint} />
            {mode === 'check' ? <CheckPanel fingerprint={fingerprint} /> : <RegisterPanel fingerprint={fingerprint} />}
          </div>
        </section>

        <RecentList onCheck={loadFromList} />
        <HowItWorks />
        <BeforeYouStart />
        <Faq />
        <SafetyCard />
        <Footer />
      </main>
    </div>
  )
}
