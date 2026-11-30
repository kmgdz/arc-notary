import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { Address, Hex } from 'viem'
import { CHAIN_ID, NOTARY_ADDRESS } from '@/config'
import { getShareBase } from '@/lib/share'
import { readIsNotarized, readMine, readPage, readRecord } from '@/lib/notary'

const base = ['notary', CHAIN_ID, NOTARY_ADDRESS] as const

export const notaryQueryKey = base

/** Looks up one fingerprint. Pass null to stay idle. */
export function useRecord(hash: Hex | null) {
  return useQuery({
    queryKey: [...base, 'record', hash],
    queryFn: () => readRecord(hash as Hex),
    enabled: Boolean(NOTARY_ADDRESS && hash),
    retry: 1,
    refetchOnWindowFocus: false,
  })
}

export function useIsNotarized(hash: Hex | null) {
  return useQuery({
    queryKey: [...base, 'is-notarized', hash],
    queryFn: () => readIsNotarized(hash as Hex),
    enabled: Boolean(NOTARY_ADDRESS && hash),
    retry: 1,
    refetchOnWindowFocus: false,
  })
}

export function useRecentPage(page: number, enabled: boolean) {
  return useQuery({
    queryKey: [...base, 'recent', page],
    queryFn: () => readPage(page),
    enabled: Boolean(NOTARY_ADDRESS) && enabled,
    retry: 1,
    refetchOnWindowFocus: false,
  })
}

export function useMyRecords(account: Address | undefined, enabled: boolean) {
  return useQuery({
    queryKey: [...base, 'mine', account],
    queryFn: () => readMine(account as Address),
    enabled: Boolean(NOTARY_ADDRESS && account) && enabled,
    retry: 1,
    refetchOnWindowFocus: false,
  })
}

/** Resolves the base for links people copy. Resolved once, so copy buttons stay synchronous. */
export function useShareBase(): string | null {
  const [shareBase, setShareBase] = useState<string | null>(null)
  useEffect(() => {
    let cancelled = false
    void getShareBase().then((value) => {
      if (!cancelled) setShareBase(value)
    })
    return () => {
      cancelled = true
    }
  }, [])
  return shareBase
}
