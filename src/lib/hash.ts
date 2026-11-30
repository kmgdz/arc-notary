import { bytesToHex } from 'viem'
import type { Hex } from 'viem'

export const MAX_FILE_BYTES = 100 * 1024 * 1024
export const ZERO_HASH: Hex = `0x${'0'.repeat(64)}`

export type HashParse = { ok: true; hash: Hex } | { ok: false; error: string }

/** Accepts 64 hex characters with or without 0x, any case. Returns 0x + lowercase. */
export function parseHashInput(raw: string): HashParse {
  const trimmed = raw.trim()
  const body = /^0x/i.test(trimmed) ? trimmed.slice(2) : trimmed
  if (!/^[0-9a-fA-F]{64}$/.test(body)) {
    return {
      ok: false,
      error: 'A fingerprint is exactly 64 characters using 0-9 and a-f, with or without a 0x at the start.',
    }
  }
  const hash: Hex = `0x${body.toLowerCase()}`
  if (hash === ZERO_HASH) {
    return { ok: false, error: 'A fingerprint made only of zeros cannot be registered. Check the value and try again.' }
  }
  return { ok: true, hash }
}

/** Reads the file in this browser and returns its SHA-256 as 0x + 64 lowercase hex. */
export async function sha256File(file: File): Promise<Hex> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('This browser cannot compute fingerprints on this page. Open the app over https and try again.')
  }
  const data = await file.arrayBuffer()
  const digest = await globalThis.crypto.subtle.digest('SHA-256', data)
  return bytesToHex(new Uint8Array(digest))
}
