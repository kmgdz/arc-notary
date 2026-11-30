import { APP_NAME, CHAIN_ID, NETWORK_NAME, NOTARY_ADDRESS } from '@/config'
import { toIsoUtc } from '@/lib/format'
import type { NotaryRecord } from '@/lib/notary'

export function buildProof(record: NotaryRecord, transactionHash?: string): Record<string, unknown> {
  return {
    app: APP_NAME,
    network: NETWORK_NAME,
    chainId: CHAIN_ID,
    contract: NOTARY_ADDRESS,
    hash: record.hash,
    algorithm: 'SHA-256',
    notary: record.notary,
    timestamp: {
      unix: Number(record.timestamp),
      iso: toIsoUtc(record.timestamp),
    },
    blockNumber: Number(record.blockNumber),
    note: record.note,
    ...(transactionHash ? { transactionHash } : {}),
  }
}

/** The proof as the exact JSON text people download, copy or read. */
export function proofJson(record: NotaryRecord, transactionHash?: string): string {
  return JSON.stringify(buildProof(record, transactionHash), null, 2)
}

export function proofFileName(hash: string): string {
  return `arc-notary-proof-${hash.slice(2, 10)}.json`
}

/** Starts a file download. Returns false when the browser or frame throws. */
export function downloadProof(json: string, hash: string): boolean {
  try {
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = proofFileName(hash)
    link.rel = 'noopener'
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()
    link.remove()
    // Revoking straight away can cancel the download, so give the browser time to start it.
    window.setTimeout(() => URL.revokeObjectURL(url), 1500)
    return true
  } catch {
    return false
  }
}
