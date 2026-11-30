import { parseAbi, zeroAddress } from 'viem'
import type { Address, Hex } from 'viem'
import { NOTARY_ADDRESS, publicClient } from '@/config'

export const notaryAbi = parseAbi([
  'struct Record { bytes32 hash; address notary; uint64 timestamp; uint64 blockNumber; string note; }',
  'function notarize(bytes32 hash, string note) returns (uint256 id)',
  'function getRecord(bytes32 hash) view returns (Record)',
  'function isNotarized(bytes32 hash) view returns (bool)',
  'function getTotal() view returns (uint256)',
  'function getLatest(uint256 offset, uint256 limit) view returns (Record[])',
  'event Notarized(bytes32 indexed hash, address indexed notary, uint64 timestamp, string note)',
  'error ZeroHash()',
  'error NoteTooLong(uint256 length, uint256 max)',
  'error AlreadyNotarized(bytes32 hash)',
])

export const MAX_NOTE_BYTES = 140
export const PAGE_SIZE = 10
const CHUNK = 50
/** How many of the newest registrations "My registrations" looks through. */
export const MINE_SCAN_LIMIT = 500

export interface NotaryRecord {
  hash: Hex
  notary: Address
  timestamp: bigint
  blockNumber: bigint
  note: string
}

export interface NumberedRecord {
  /** Human-facing record number, starting at 1 (contract id + 1). */
  number: number
  record: NotaryRecord
}

function contract(): Address {
  if (!NOTARY_ADDRESS) throw new Error('The contract is not deployed on this network.')
  return NOTARY_ADDRESS
}

function toRecord(r: {
  hash: Hex
  notary: Address
  timestamp: bigint
  blockNumber: bigint
  note: string
}): NotaryRecord {
  return { hash: r.hash, notary: r.notary, timestamp: r.timestamp, blockNumber: r.blockNumber, note: r.note }
}

/** Returns the record, or null when the fingerprint has not been registered. */
export async function readRecord(hash: Hex): Promise<NotaryRecord | null> {
  const r = await publicClient.readContract({
    address: contract(),
    abi: notaryAbi,
    functionName: 'getRecord',
    args: [hash],
  })
  return r.notary === zeroAddress ? null : toRecord(r)
}

export async function readIsNotarized(hash: Hex): Promise<boolean> {
  return publicClient.readContract({
    address: contract(),
    abi: notaryAbi,
    functionName: 'isNotarized',
    args: [hash],
  })
}

/** One page of the newest registrations, read at a single block so counts stay consistent. */
export async function readPage(page: number): Promise<{ total: number; rows: NumberedRecord[] }> {
  const address = contract()
  const blockNumber = await publicClient.getBlockNumber()
  const offset = page * PAGE_SIZE
  const [total, latest] = await Promise.all([
    publicClient.readContract({ address, abi: notaryAbi, functionName: 'getTotal', blockNumber }),
    publicClient.readContract({
      address,
      abi: notaryAbi,
      functionName: 'getLatest',
      args: [BigInt(offset), BigInt(PAGE_SIZE)],
      blockNumber,
    }),
  ])
  const totalNumber = Number(total)
  return {
    total: totalNumber,
    rows: latest.map((r, i) => ({ number: totalNumber - offset - i, record: toRecord(r) })),
  }
}

/** Looks through the newest registrations for ones made by `account`. Filtering happens in the browser. */
export async function readMine(
  account: Address,
): Promise<{ total: number; scanned: number; rows: NumberedRecord[] }> {
  const address = contract()
  const blockNumber = await publicClient.getBlockNumber()
  const total = Number(
    await publicClient.readContract({ address, abi: notaryAbi, functionName: 'getTotal', blockNumber }),
  )
  const target = Math.min(total, MINE_SCAN_LIMIT)
  const rows: NumberedRecord[] = []
  for (let offset = 0; offset < target; offset += CHUNK) {
    const batch = await publicClient.readContract({
      address,
      abi: notaryAbi,
      functionName: 'getLatest',
      args: [BigInt(offset), BigInt(Math.min(CHUNK, target - offset))],
      blockNumber,
    })
    batch.forEach((r, i) => {
      if (r.notary.toLowerCase() === account.toLowerCase()) {
        rows.push({ number: total - offset - i, record: toRecord(r) })
      }
    })
  }
  return { total, scanned: target, rows }
}
