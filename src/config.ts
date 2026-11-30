/**
 * Network and address configuration. Every decision about which Arc network the
 * app talks to, and which contract it uses, lives in this file.
 *
 * VITE_NETWORK=testnet|mainnet (default: testnet)
 * VITE_NOTARY_ADDRESS_TESTNET / VITE_NOTARY_ADDRESS_MAINNET
 *
 * Chain IDs, RPC URLs and explorer URLs come from the generated onchain facts.
 */

import { createPublicClient, defineChain, getAddress, http, isAddress, zeroAddress } from 'viem'
import type { Address } from 'viem'
import { createConfig } from 'wagmi'
import { injected } from 'wagmi/connectors'
import {
  ONCHAIN_CHAINS,
  buildAddressExplorerUrl,
  buildTxExplorerUrl,
  type OnchainChain,
} from './onchain-facts'
import { registerChain } from './tracing'

export type NetworkKey = 'testnet' | 'mainnet'

export const APP_NAME = 'Arc Notary'

function readNetwork(raw: string | undefined): NetworkKey {
  return raw?.trim().toLowerCase() === 'mainnet' ? 'mainnet' : 'testnet'
}

function readAddress(raw: string | undefined): Address | undefined {
  const value = raw?.trim()
  if (!value || !isAddress(value, { strict: false })) return undefined
  const address = getAddress(value)
  return address === zeroAddress ? undefined : address
}

function findArcFacts(network: NetworkKey): OnchainChain {
  const wantTestnet = network === 'testnet'
  const found = ONCHAIN_CHAINS.find((c) => c.family === 'arc' && c.isTestnet === wantTestnet)
  if (!found) throw new Error('Arc ' + network + ' is missing from the onchain facts')
  return found
}

export const NETWORK: NetworkKey = readNetwork(import.meta.env.VITE_NETWORK)
export const IS_TESTNET = NETWORK === 'testnet'
export const IS_MAINNET = !IS_TESTNET

const facts = findArcFacts(NETWORK)

export const chain = defineChain({
  id: facts.chainId,
  name: facts.name,
  nativeCurrency: {
    name: facts.nativeCurrency.symbol,
    symbol: facts.nativeCurrency.symbol,
    decimals: facts.nativeCurrency.decimals,
  },
  rpcUrls: { default: { http: facts.rpcUrls } },
  blockExplorers: { default: { name: 'Arc Explorer', url: facts.explorerBase } },
  testnet: facts.isTestnet,
})

export const CHAIN_ID = chain.id
export const NETWORK_NAME = chain.name
export const SWITCH_LABEL = IS_TESTNET ? 'Switch to Arc Testnet' : 'Switch to Arc'
export const RPC_URL = facts.rpcUrls[0]
export const EXPLORER_BASE = facts.explorerBase

/** Contract address for the selected network, or undefined when not deployed. */
export const NOTARY_ADDRESS: Address | undefined = IS_MAINNET
  ? readAddress(import.meta.env.VITE_NOTARY_ADDRESS_MAINNET)
  : readAddress(import.meta.env.VITE_NOTARY_ADDRESS_TESTNET)

/** Arc drops transactions with maxFeePerGas below 20 Gwei. Never send less. */
export const MIN_FEE_PER_GAS = 20_000_000_000n

export const addressUrl = (address: string): string => buildAddressExplorerUrl(CHAIN_ID, address)
export const txUrl = (hash: string): string => buildTxExplorerUrl(CHAIN_ID, hash)

if (import.meta.env.DEV) registerChain(CHAIN_ID, RPC_URL)

export const publicClient = createPublicClient({ chain, transport: http(RPC_URL) })

export const config = createConfig({
  chains: [chain],
  connectors: [injected()],
  multiInjectedProviderDiscovery: false,
  transports: { [chain.id]: http(RPC_URL) },
})
