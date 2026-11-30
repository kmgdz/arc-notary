/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "testnet" (default when unset) or "mainnet". */
  readonly VITE_NETWORK?: string
  readonly VITE_NOTARY_ADDRESS_TESTNET?: string
  readonly VITE_NOTARY_ADDRESS_MAINNET?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
