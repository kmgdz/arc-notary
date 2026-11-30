import type { Hex } from 'viem'

export type Mode = 'check' | 'register'

export interface Fingerprint {
  hash: Hex
  source: 'file' | 'paste' | 'link' | 'list'
  name?: string
  size?: number
}
