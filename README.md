# Arc Notary

Compute a file's SHA-256 fingerprint in your browser and record it on Arc with a timestamp. Anyone can later check a file or a fingerprint against the record. The file itself never leaves your device.

Built with [Arc Studio](https://studio.arc.io)

## Tech stack

- Vite, React, TypeScript, Tailwind CSS
- wagmi and viem, injected browser wallets only
- Solidity 0.8.28 and Foundry for the contract in `contracts/Notary.sol`

## Development

Prerequisites: Node.js 20 or newer. [Foundry](https://book.getfoundry.sh/) is only needed for the contract.

```bash
npm install
cp .env.example .env   # then fill in the values below
npm run dev
```

Other commands:

```bash
npm run build       # production build into dist/
npm run preview     # serve the production build
npm run typecheck
npm run lint
```

### Environment variables

| Name | Purpose |
| --- | --- |
| `VITE_NETWORK` | `testnet` or `mainnet`. Defaults to `testnet` when unset. |
| `VITE_NOTARY_ADDRESS_TESTNET` | Notary contract address on Arc Testnet. |
| `VITE_NOTARY_ADDRESS_MAINNET` | Notary contract address on Arc mainnet. |

If the selected network has no contract address, the app shows "not deployed" and sends nothing. All values are public. Never put a private key in these files.

### Contract

```bash
forge install foundry-rs/forge-std   # test dependency, not committed
npm run contracts:build
npm run contracts:test
```

The contract has no owner, no admin, no pause and no upgrade path. It is unaudited.

