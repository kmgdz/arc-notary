/** Outside links. */
export const GITHUB_URL = 'https://github.com/kmgdz/arc-notary'
export const FAUCET_URL = 'https://faucet.circle.com'
export const BRIDGE_URL = 'https://bridge.usdc.com'

/** Verified source page for the mainnet contract. Shown on mainnet only. */
export const verifiedSourceUrl = (address: string): string =>
  `https://arc.etherscan.io/address/${address.toLowerCase()}#code`
