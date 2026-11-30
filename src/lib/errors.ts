import { BaseError, ContractFunctionRevertedError, UserRejectedRequestError } from 'viem'

export type FailureKind = 'rejected' | 'already' | 'funds' | 'chain' | 'other'

export interface Failure {
  kind: FailureKind
  message: string
}

/** Turns a wallet, RPC or contract error into plain language. */
export function classifyError(error: unknown): Failure {
  const text = error instanceof Error ? error.message : String(error)

  if (error instanceof BaseError) {
    if (error.walk((e) => e instanceof UserRejectedRequestError)) {
      return { kind: 'rejected', message: 'Cancelled in your wallet. Nothing was sent.' }
    }
    const reverted = error.walk((e) => e instanceof ContractFunctionRevertedError)
    if (reverted instanceof ContractFunctionRevertedError) {
      const name = reverted.data?.errorName
      if (name === 'AlreadyNotarized') {
        return { kind: 'already', message: 'This fingerprint was registered by someone else first.' }
      }
      if (name === 'NoteTooLong') {
        return { kind: 'other', message: 'The note is longer than 140 bytes. Shorten it and try again.' }
      }
      if (name === 'ZeroHash') {
        return { kind: 'other', message: 'A fingerprint made only of zeros cannot be registered.' }
      }
    }
  }

  if (/user rejected|user denied|rejected the request|request rejected/i.test(text)) {
    return { kind: 'rejected', message: 'Cancelled in your wallet. Nothing was sent.' }
  }
  if (/AlreadyNotarized/i.test(text)) {
    return { kind: 'already', message: 'This fingerprint was registered by someone else first.' }
  }
  if (/insufficient funds|exceeds the balance|exceeds balance/i.test(text)) {
    return { kind: 'funds', message: 'Your wallet does not hold enough USDC to pay the network fee.' }
  }
  if (/chain mismatch|does not match the target chain|wrong chain/i.test(text)) {
    return { kind: 'chain', message: 'Your wallet is on a different network. Switch networks and try again.' }
  }
  if (/network|timeout|fetch failed|failed to fetch/i.test(text)) {
    return { kind: 'other', message: 'Could not reach the network. Check your connection and try again.' }
  }
  return { kind: 'other', message: 'The transaction did not go through. Check your wallet and try again.' }
}
