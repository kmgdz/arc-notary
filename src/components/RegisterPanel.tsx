import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAccount, useConnect, useSwitchChain, useWriteContract } from 'wagmi'
import type { Hex } from 'viem'
import { Loader2 } from 'lucide-react'
import { MainnetNotice, NotDeployed } from '@/components/Notices'
import { RecordCard } from '@/components/RecordCard'
import {
  CHAIN_ID,
  IS_MAINNET,
  IS_TESTNET,
  NETWORK_NAME,
  NOTARY_ADDRESS,
  SWITCH_LABEL,
  publicClient,
  txUrl,
} from '@/config'
import { notaryQueryKey, useIsNotarized, useRecord, useShareBase } from '@/hooks/useNotary'
import { classifyError } from '@/lib/errors'
import type { Failure } from '@/lib/errors'
import { getSafeFees } from '@/lib/fees'
import { shortHash, utf8Length } from '@/lib/format'
import { FAUCET_URL } from '@/lib/links'
import { MAX_NOTE_BYTES, notaryAbi } from '@/lib/notary'
import type { Fingerprint } from '@/lib/types'

type Phase = 'idle' | 'wallet' | 'confirming'

export function RegisterPanel({ fingerprint }: { fingerprint: Fingerprint | null }) {
  const hash = fingerprint?.hash ?? null
  const { address, isConnected, chainId } = useAccount()
  const { connect, connectors, isPending: connecting, error: connectError } = useConnect()
  const { switchChain, isPending: switching, error: switchError } = useSwitchChain()
  const { writeContractAsync } = useWriteContract()
  const queryClient = useQueryClient()
  const shareBase = useShareBase()

  const [note, setNote] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [failure, setFailure] = useState<Failure | null>(null)
  const [done, setDone] = useState<{ hash: Hex; tx: Hex } | null>(null)

  const justDone = done !== null && done.hash === hash
  const notarized = useIsNotarized(hash)
  const record = useRecord(notarized.data === true || justDone ? hash : null)

  const noteBytes = utf8Length(note)
  const noteTooLong = noteBytes > MAX_NOTE_BYTES
  const wrongChain = isConnected && chainId !== CHAIN_ID

  if (!NOTARY_ADDRESS) return <NotDeployed />

  if (!hash) {
    return (
      <p className="rounded-md border border-dashed border-line px-4 py-6 text-center text-sm text-mist">
        Choose a file or paste a fingerprint to register it.
      </p>
    )
  }

  if (justDone) {
    return record.data ? (
      <RecordCard
        record={record.data}
        shareBase={shareBase}
        heading={`Registered on ${NETWORK_NAME}`}
        transactionHash={done.tx}
        transactionUrl={txUrl(done.tx)}
      />
    ) : (
      <div role="status" className="card p-5 text-sm text-mist">
        Confirmed. Reading the record from {NETWORK_NAME}...
      </div>
    )
  }

  if (notarized.isLoading) {
    return (
      <div role="status" className="card space-y-3 p-5" aria-busy="true">
        <div className="h-4 w-48 animate-pulse rounded bg-line" />
        <p className="text-sm text-mist">Checking whether this fingerprint is already registered...</p>
      </div>
    )
  }

  if (notarized.isError) {
    return (
      <div role="alert" className="card p-5">
        <p className="text-sm font-semibold">The check did not finish</p>
        <p className="mt-1 text-sm text-mist">Could not read from {NETWORK_NAME}. Check your connection and try again.</p>
        <button type="button" className="btn-ghost mt-3" onClick={() => void notarized.refetch()}>
          Try again
        </button>
      </div>
    )
  }

  if (notarized.data === true) {
    return (
      <div className="space-y-3">
        <p className="rounded-md border border-line bg-paper px-4 py-3 text-sm">
          This fingerprint is already registered. The first registration is the permanent record, so there is nothing to send.
        </p>
        {record.data ? (
          <RecordCard record={record.data} shareBase={shareBase} />
        ) : record.isError ? (
          <p role="alert" className="text-sm text-error">
            Could not load the existing record. Try again in a moment.
          </p>
        ) : (
          <div role="status" className="card p-5 text-sm text-mist">
            Reading the record...
          </div>
        )}
      </div>
    )
  }

  const onRegister = async () => {
    if (!NOTARY_ADDRESS || !address) return
    const target = hash
    setFailure(null)
    setPhase('wallet')
    try {
      await publicClient.simulateContract({
        address: NOTARY_ADDRESS,
        abi: notaryAbi,
        functionName: 'notarize',
        args: [target, note],
        account: address,
      })
      const fees = await getSafeFees()
      const tx = await writeContractAsync({
        address: NOTARY_ADDRESS,
        abi: notaryAbi,
        functionName: 'notarize',
        args: [target, note],
        chainId: CHAIN_ID,
        maxFeePerGas: fees.maxFeePerGas,
        maxPriorityFeePerGas: fees.maxPriorityFeePerGas,
      })
      setPhase('confirming')
      const receipt = await publicClient.waitForTransactionReceipt({ hash: tx, timeout: 180_000 })
      if (receipt.status !== 'success') throw new Error('The transaction reverted.')
      await queryClient.invalidateQueries({ queryKey: notaryQueryKey })
      setDone({ hash: target, tx })
    } catch (error) {
      const result = classifyError(error)
      setFailure(result)
      if (result.kind === 'already') await queryClient.invalidateQueries({ queryKey: notaryQueryKey })
    } finally {
      setPhase('idle')
    }
  }

  const busy = phase !== 'idle'
  const connector = connectors[0]

  let action
  if (!isConnected) {
    action = (
      <button
        type="button"
        className="btn-primary w-full sm:w-auto"
        disabled={connecting || !connector}
        onClick={() => connector && connect({ connector, chainId: CHAIN_ID })}
      >
        {connecting ? 'Connecting...' : 'Connect wallet to register'}
      </button>
    )
  } else if (wrongChain) {
    action = (
      <button
        type="button"
        className="btn-primary w-full sm:w-auto"
        disabled={switching}
        onClick={() => switchChain({ chainId: CHAIN_ID })}
      >
        {switching ? 'Switching...' : SWITCH_LABEL}
      </button>
    )
  } else {
    action = (
      <button
        type="button"
        className="btn-primary w-full sm:w-auto"
        disabled={busy || noteTooLong}
        onClick={() => void onRegister()}
      >
        {phase === 'wallet' ? (
          <>
            <Loader2 size={16} className="animate-spin" aria-hidden />
            Confirm in your wallet...
          </>
        ) : phase === 'confirming' ? (
          <>
            <Loader2 size={16} className="animate-spin" aria-hidden />
            Waiting for confirmation...
          </>
        ) : (
          'Register on Arc'
        )}
      </button>
    )
  }

  return (
    <div className="card space-y-5 p-5">
      <div>
        <label htmlFor="note" className="eyebrow">
          Note (optional)
        </label>
        <input
          id="note"
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          disabled={busy}
          autoComplete="off"
          placeholder="For example: contract v3, signed copy"
          aria-describedby="note-count"
          className="field mt-1.5"
        />
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <p className="text-mist">The note is public and permanent. Do not put private information in it.</p>
          <p
            id="note-count"
            className={`font-mono tabular-nums ${noteTooLong ? 'font-medium text-error' : 'text-mist'}`}
            aria-live="polite"
          >
            {noteBytes} / {MAX_NOTE_BYTES} bytes
          </p>
        </div>
        {noteTooLong ? (
          <p role="alert" className="mt-1 text-sm text-error">
            The note is {noteBytes - MAX_NOTE_BYTES} bytes over the limit. Shorten it to continue.
          </p>
        ) : null}
      </div>

      <div className="rounded-md border border-line bg-paper px-4 py-3 text-sm">
        <p>
          <span className="eyebrow mr-2">Review</span>
          <span className="break-all font-mono text-[13px]" title={hash}>
            {shortHash(hash)}
          </span>
        </p>
        <p className="mt-1.5 text-mist">You pay a small network fee in USDC</p>
      </div>

      {IS_MAINNET ? <MainnetNotice /> : null}

      <div className="flex flex-col gap-3">
        {action}
        {phase === 'confirming' ? (
          <p role="status" className="text-sm text-mist">
            Sent. Waiting for {NETWORK_NAME} to include it in a block.
          </p>
        ) : null}
      </div>

      {connectError ? (
        <p role="alert" className="text-sm text-error">
          {/provider|not found|no wallet/i.test(connectError.message)
            ? 'No browser wallet was found. Install a wallet such as MetaMask, then reload this page.'
            : 'The wallet did not connect. Try again.'}
        </p>
      ) : null}
      {switchError ? (
        <p role="alert" className="text-sm text-error">
          The wallet did not switch networks. Open the wallet, approve the switch, and try again.
        </p>
      ) : null}
      {failure && failure.kind !== 'rejected' ? (
        <p role="alert" className="text-sm text-error">
          {failure.message}
          {failure.kind === 'funds' && IS_TESTNET ? (
            <>
              {' '}
              <a href={FAUCET_URL} target="_blank" rel="noopener noreferrer" className="link">
                Get testnet USDC from the Circle faucet
              </a>
              .
            </>
          ) : null}
        </p>
      ) : null}
      {failure && failure.kind === 'rejected' ? <p className="text-sm text-mist">{failure.message}</p> : null}
    </div>
  )
}
