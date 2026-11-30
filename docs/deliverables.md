# Arc Notary deliverables

Every file below is embedded by script from the working tree, so the text is exact.


## 1a. contracts/Notary.sol

sha256: `b69c76850524d46093410f6b62f7ff0484d30a79107efc05e66860373e9d322e` (4861 bytes). Unchanged since the testnet deploy.

````solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title Immutable fingerprint registry
/// @notice Records prove a fingerprint was registered by an address at a time,
/// NOT who created the file. Registration does not establish authorship or ownership.
/// @dev All entry points are not payable. Records cannot be changed or deleted.
contract Notary {
    /// @notice Maximum note length in bytes, including multibyte character encoding.
    uint256 public constant MAX_NOTE_BYTES = 140;

    /// @notice Maximum number of records returned by a single pagination request.
    uint256 public constant MAX_PAGE_SIZE = 50;

    /// @notice An immutable registration of a fingerprint.
    /// @param hash The registered fingerprint.
    /// @param notary The address that registered the fingerprint.
    /// @param timestamp The registration block's timestamp.
    /// @param blockNumber The registration block's number.
    /// @param note An optional note, limited by its encoded byte length.
    struct Record {
        bytes32 hash;
        address notary;
        uint64 timestamp;
        uint64 blockNumber;
        string note;
    }

    mapping(bytes32 => Record) private records;
    bytes32[] private hashes;

    /// @notice The zero fingerprint cannot be registered.
    error ZeroHash();

    /// @notice The note exceeds the maximum encoded byte length.
    /// @param length The supplied length in bytes.
    /// @param max The maximum permitted length in bytes.
    error NoteTooLong(uint256 length, uint256 max);

    /// @notice The fingerprint already has an immutable registration.
    /// @param hash The fingerprint already registered.
    error AlreadyNotarized(bytes32 hash);

    /// @notice Emitted when a fingerprint is first registered.
    /// @param hash The registered fingerprint.
    /// @param notary The registering address.
    /// @param timestamp The registration block's timestamp.
    /// @param note The associated optional note.
    event Notarized(bytes32 indexed hash, address indexed notary, uint64 timestamp, string note);

    /// @notice Register a fingerprint permanently; the first registration wins.
    /// @param hash A nonzero fingerprint that has not been registered before.
    /// @param note An optional note of at most MAX_NOTE_BYTES bytes.
    /// @return id The zero-based index of the registration in insertion order.
    function notarize(bytes32 hash, string calldata note) external returns (uint256 id) {
        if (hash == bytes32(0)) revert ZeroHash();
        uint256 length = bytes(note).length;
        if (length > MAX_NOTE_BYTES) revert NoteTooLong(length, MAX_NOTE_BYTES);
        if (records[hash].notary != address(0)) revert AlreadyNotarized(hash);

        uint64 timestamp = uint64(block.timestamp);
        records[hash] = Record({
            hash: hash,
            notary: msg.sender,
            timestamp: timestamp,
            blockNumber: uint64(block.number),
            note: note
        });
        id = hashes.length;
        hashes.push(hash);

        emit Notarized(hash, msg.sender, timestamp, note);
    }

    /// @notice Look up a fingerprint's registration.
    /// @param hash The fingerprint to look up.
    /// @return A zeroed record if the fingerprint is unknown, otherwise its registration.
    function getRecord(bytes32 hash) external view returns (Record memory) {
        return records[hash];
    }

    /// @notice Check whether a fingerprint has been registered.
    /// @param hash The fingerprint to look up.
    /// @return Whether the fingerprint has a nonzero registering address.
    function isNotarized(bytes32 hash) external view returns (bool) {
        return records[hash].notary != address(0);
    }

    /// @notice Get the number of registered fingerprints.
    /// @return The total registration count.
    function getTotal() external view returns (uint256) {
        return hashes.length;
    }

    /// @notice Get registrations newest first, with a maximum of MAX_PAGE_SIZE results.
    /// @param offset Number of newest registrations to skip; zero starts at the newest.
    /// @param limit Requested result count, clamped to MAX_PAGE_SIZE.
    /// @return page Registrations, or an empty array for zero limit or an out-of-range offset.
    function getLatest(uint256 offset, uint256 limit) external view returns (Record[] memory page) {
        uint256 total = hashes.length;
        if (offset >= total || limit == 0) return new Record[](0);

        uint256 count = limit > MAX_PAGE_SIZE ? MAX_PAGE_SIZE : limit;
        uint256 remaining = total - offset;
        if (count > remaining) count = remaining;

        page = new Record[](count);
        uint256 newestIndex = remaining - 1;
        for (uint256 i = 0; i < count; ++i) {
            page[i] = records[hashes[newestIndex - i]];
        }
    }
}
````


## 1b. Compiler settings

| Setting | Value |
| --- | --- |
| solc | 0.8.28 (v0.8.28+commit.7893614a), `auto_detect_solc = false` |
| optimizer | enabled, runs 200 |
| EVM version | cancun |
| viaIR | false (not set in foundry.toml) |
| metadata bytecodeHash | ipfs (Foundry default; CBOR metadata appended) |
| remappings | `forge-std/=lib/forge-std/src/` (only entry; the contract itself imports nothing) |
| Foundry | forge 1.7.1 |

foundry.toml (compiler part): `solc_version = "0.8.28"`, `evm_version = "cancun"`, `optimizer = true`, `optimizer_runs = 200`.

Standard JSON Input (also saved as `docs/notary-standard-input.json`). The source key is `contracts/Notary.sol`, matching the compiled metadata.

````json
{
  "language": "Solidity",
  "sources": {
    "contracts/Notary.sol": {
      "content": "// SPDX-License-Identifier: MIT\npragma solidity ^0.8.24;\n\n/// @title Immutable fingerprint registry\n/// @notice Records prove a fingerprint was registered by an address at a time,\n/// NOT who created the file. Registration does not establish authorship or ownership.\n/// @dev All entry points are not payable. Records cannot be changed or deleted.\ncontract Notary {\n    /// @notice Maximum note length in bytes, including multibyte character encoding.\n    uint256 public constant MAX_NOTE_BYTES = 140;\n\n    /// @notice Maximum number of records returned by a single pagination request.\n    uint256 public constant MAX_PAGE_SIZE = 50;\n\n    /// @notice An immutable registration of a fingerprint.\n    /// @param hash The registered fingerprint.\n    /// @param notary The address that registered the fingerprint.\n    /// @param timestamp The registration block's timestamp.\n    /// @param blockNumber The registration block's number.\n    /// @param note An optional note, limited by its encoded byte length.\n    struct Record {\n        bytes32 hash;\n        address notary;\n        uint64 timestamp;\n        uint64 blockNumber;\n        string note;\n    }\n\n    mapping(bytes32 => Record) private records;\n    bytes32[] private hashes;\n\n    /// @notice The zero fingerprint cannot be registered.\n    error ZeroHash();\n\n    /// @notice The note exceeds the maximum encoded byte length.\n    /// @param length The supplied length in bytes.\n    /// @param max The maximum permitted length in bytes.\n    error NoteTooLong(uint256 length, uint256 max);\n\n    /// @notice The fingerprint already has an immutable registration.\n    /// @param hash The fingerprint already registered.\n    error AlreadyNotarized(bytes32 hash);\n\n    /// @notice Emitted when a fingerprint is first registered.\n    /// @param hash The registered fingerprint.\n    /// @param notary The registering address.\n    /// @param timestamp The registration block's timestamp.\n    /// @param note The associated optional note.\n    event Notarized(bytes32 indexed hash, address indexed notary, uint64 timestamp, string note);\n\n    /// @notice Register a fingerprint permanently; the first registration wins.\n    /// @param hash A nonzero fingerprint that has not been registered before.\n    /// @param note An optional note of at most MAX_NOTE_BYTES bytes.\n    /// @return id The zero-based index of the registration in insertion order.\n    function notarize(bytes32 hash, string calldata note) external returns (uint256 id) {\n        if (hash == bytes32(0)) revert ZeroHash();\n        uint256 length = bytes(note).length;\n        if (length > MAX_NOTE_BYTES) revert NoteTooLong(length, MAX_NOTE_BYTES);\n        if (records[hash].notary != address(0)) revert AlreadyNotarized(hash);\n\n        uint64 timestamp = uint64(block.timestamp);\n        records[hash] = Record({\n            hash: hash,\n            notary: msg.sender,\n            timestamp: timestamp,\n            blockNumber: uint64(block.number),\n            note: note\n        });\n        id = hashes.length;\n        hashes.push(hash);\n\n        emit Notarized(hash, msg.sender, timestamp, note);\n    }\n\n    /// @notice Look up a fingerprint's registration.\n    /// @param hash The fingerprint to look up.\n    /// @return A zeroed record if the fingerprint is unknown, otherwise its registration.\n    function getRecord(bytes32 hash) external view returns (Record memory) {\n        return records[hash];\n    }\n\n    /// @notice Check whether a fingerprint has been registered.\n    /// @param hash The fingerprint to look up.\n    /// @return Whether the fingerprint has a nonzero registering address.\n    function isNotarized(bytes32 hash) external view returns (bool) {\n        return records[hash].notary != address(0);\n    }\n\n    /// @notice Get the number of registered fingerprints.\n    /// @return The total registration count.\n    function getTotal() external view returns (uint256) {\n        return hashes.length;\n    }\n\n    /// @notice Get registrations newest first, with a maximum of MAX_PAGE_SIZE results.\n    /// @param offset Number of newest registrations to skip; zero starts at the newest.\n    /// @param limit Requested result count, clamped to MAX_PAGE_SIZE.\n    /// @return page Registrations, or an empty array for zero limit or an out-of-range offset.\n    function getLatest(uint256 offset, uint256 limit) external view returns (Record[] memory page) {\n        uint256 total = hashes.length;\n        if (offset >= total || limit == 0) return new Record[](0);\n\n        uint256 count = limit > MAX_PAGE_SIZE ? MAX_PAGE_SIZE : limit;\n        uint256 remaining = total - offset;\n        if (count > remaining) count = remaining;\n\n        page = new Record[](count);\n        uint256 newestIndex = remaining - 1;\n        for (uint256 i = 0; i < count; ++i) {\n            page[i] = records[hashes[newestIndex - i]];\n        }\n    }\n}\n"
    }
  },
  "settings": {
    "remappings": [
      "forge-std/=lib/forge-std/src/"
    ],
    "optimizer": {
      "enabled": true,
      "runs": 200
    },
    "metadata": {
      "bytecodeHash": "ipfs"
    },
    "evmVersion": "cancun",
    "viaIR": false,
    "libraries": {},
    "outputSelection": {
      "*": {
        "*": [
          "abi",
          "evm.bytecode",
          "evm.deployedBytecode",
          "metadata"
        ]
      }
    }
  }
}
````


## 1c. Tests

`forge test`: **21 passed, 0 failed, 0 skipped (21 total)**. Fuzz test: 256 runs. Test file sha256: `26dd96faee49dbf079dc3b501ee54db613ea1da3c2ecc1f82d582cc339ac8c1d`.

1. test_RevertWhen_ZeroHash
2. test_NoteOf140BytesOk
3. test_RevertWhen_NoteIs141Bytes
4. test_EmptyNoteOk
5. test_RevertWhen_MultibyteNoteOverByteLimit
6. test_FirstRegistrationStoresNotaryTimestampAndBlock
7. test_RevertWhen_SecondRegistrationSameHashFromAnotherAddress
8. test_RevertWhen_SecondRegistrationSameHashFromSameAddress
9. test_GetRecordUnknownHashIsZeroed
10. test_IsNotarizedTrueAndFalse
11. test_GetTotalIncrements
12. test_Constants
13. test_GetLatestNewestFirst
14. test_GetLatestOffset
15. test_GetLatestLimitClampedTo50
16. test_GetLatestOffsetBeyondEndReturnsEmpty
17. test_GetLatestOnEmptyRegistryReturnsEmpty
18. test_GetLatestLimitZeroReturnsEmpty
19. test_RevertWhen_PlainEthSent
20. test_RevertWhen_EthSentWithCall
21. testFuzz_AnyNonZeroHashRegistersOnceAndReadsBackUnchanged


## 1d. Files

### src/config.ts

````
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
/** Explorer page for the contract's source code. Used on mainnet only. */
export const sourceUrl = (address: string): string => buildAddressExplorerUrl(CHAIN_ID, address) + '?tab=contract'

if (import.meta.env.DEV) registerChain(CHAIN_ID, RPC_URL)

export const publicClient = createPublicClient({ chain, transport: http(RPC_URL) })

export const config = createConfig({
  chains: [chain],
  connectors: [injected()],
  multiInjectedProviderDiscovery: false,
  transports: { [chain.id]: http(RPC_URL) },
})
````

### package.json

````
{
  "name": "arc-notary",
  "private": true,
  "version": "1.0.0",
  "description": "Record a file's SHA-256 fingerprint on Arc with a timestamp. The file never leaves your device.",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "typecheck": "tsc --noEmit",
    "lint": "oxlint --type-aware src; s=$?; oxlint .; exit $((s>0?s:$?))",
    "check": "bash scripts/check.sh",
    "contracts:build": "forge build",
    "contracts:test": "forge test"
  },
  "dependencies": {
    "@fontsource/ibm-plex-mono": "^5.3.0",
    "@fontsource/ibm-plex-sans": "^5.3.0",
    "@fontsource/ibm-plex-serif": "^5.3.0",
    "@tanstack/react-query": "^5.62.7",
    "lucide-react": "^0.468.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "viem": "2.57.5",
    "wagmi": "^2.19.5"
  },
  "overrides": {
    "viem": "2.57.5"
  },
  "devDependencies": {
    "@types/node": "^24.0.0",
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.4",
    "autoprefixer": "^10.4.20",
    "oxlint": "1.91.0",
    "oxlint-tsgolint": "7.0.2005",
    "postcss": "^8.4.49",
    "tailwindcss": "^3.4.17",
    "typescript": "~7.0.2",
    "vite": "6.4.6"
  }
}
````

### .gitignore

````
# dependencies and build output
node_modules
dist
dist-*

# environment (keep the example file)
.env
.env.*
!.env.example

# Arc Studio debug captures
console.jsonl
traces.jsonl

# Foundry dependencies (leading slash: src/lib is NOT ignored)
/lib
contracts/out
contracts/cache
cache
broadcast

# deployment records
contract-metadata/

# keys and keystores
*.pem
*.key
*.keystore
*.p12
*.pfx
keystore
keystore.json
UTC--*
.circle/
recovery_file*

# editor and OS
.DS_Store
*.log
````

### .env.example

````
# Which Arc network the app uses: testnet (default when unset) or mainnet.
VITE_NETWORK=testnet

# Deployed Notary contract address for each network. Leave a value empty if the
# contract is not deployed there; the app then shows "not deployed" and sends nothing.
# These are public values. Never put a private key or API key in this file.
VITE_NOTARY_ADDRESS_TESTNET=
VITE_NOTARY_ADDRESS_MAINNET=
````


## 1e. Throwaway repo (git init, git add -A on a full copy that included .env, node_modules, lib/, contracts/contract-metadata)

57 files would be committed:

````
.agents/skills/example/SKILL.md
.bun-version
.env.example
.foundry-version
.gitignore
.oxlintrc.json
AGENTS.md
README.md
bun.lock
contracts/Notary.sol
contracts/test-integration/.gitkeep
contracts/test/.gitkeep
contracts/test/Notary.t.sol
docs/contract-tests.md
docs/notary-standard-input.json
foundry.toml
index.html
package.json
postcss.config.js
remappings.txt
scripts/check.sh
src/App.tsx
src/components/CheckPanel.tsx
src/components/CopyButton.tsx
src/components/FingerprintInput.tsx
src/components/Footer.tsx
src/components/Header.tsx
src/components/InfoSections.tsx
src/components/ModeSwitch.tsx
src/components/NetworkBanner.tsx
src/components/Notices.tsx
src/components/RecentList.tsx
src/components/RecordCard.tsx
src/components/RegisterPanel.tsx
src/components/SafetyCard.tsx
src/config.ts
src/console-capture.ts
src/hooks/useNotary.ts
src/index.css
src/lib/errors.ts
src/lib/fees.ts
src/lib/format.ts
src/lib/hash.ts
src/lib/links.ts
src/lib/notary.ts
src/lib/proof.ts
src/lib/share.ts
src/lib/types.ts
src/main.tsx
src/onchain-facts.ts
src/onchain-money.ts
src/onchain-wait.ts
src/tracing.ts
src/vite-env.d.ts
tailwind.config.js
tsconfig.json
vite.config.ts
````

| Check | Result |
| --- | --- |
| `.env` committed | no (0) |
| `.env.example` committed | yes |
| `contracts/contract-metadata/` committed | no (0) |
| `node_modules/` committed | no (0) |
| root `lib/` (forge-std) committed | no (0) |
| `contracts/out`, `contracts/cache`, `console.jsonl`, `traces.jsonl`, `dist` committed | no (0) |
| `src/lib/` committed | yes, 9 files: errors, fees, format, hash, links, notary, proof, share, types |


## 1f. Secret scan (tracked files only)

| Scan | Result |
| --- | --- |
| Private key blocks (`BEGIN ... PRIVATE KEY`) | 0 |
| Provider tokens (Circle TEST/LIVE API keys, sk_live/sk_test, ghp_, AKIA, xox, AIza) | 0 |
| 32-byte hex literals (0x + 64 hex) outside bun.lock | 0 |
| Assignments like api_key/secret/password/mnemonic = "..." | 0 |
| Values from `.env` found inside tracked files (checked by value, names only) | `VITE_NOTARY_ADDRESS_TESTNET` in AGENTS.md (public contract address). `RPC_PROXY_BASE_URL` is `https://studio.arc.io`, a public URL that appears in the Studio watermark and share code. No tokens or keys. |
| gitleaks / trufflehog | not installed in this sandbox, so the scan used grep patterns |


## 2. Explorer verification (Arc Testnet)

Before: not verified. Submitted the Standard JSON above to the explorer's standard-input endpoint (compiler v0.8.28+commit.7893614a, license MIT).

After: `is_verified: true`, `is_fully_verified: true` (full match, not partial). Name Notary, optimizer on with 200 runs, EVM cancun, and the explorer's stored source is identical to `contracts/Notary.sol`. The on-chain runtime bytecode is also byte-identical to the local build artifact (5304 hex characters, including the metadata hash).

https://explorer.testnet.arc.io/address/0xBF2D1D20485B3AdaaF74183A28FfFA5341452E4D?tab=contract


## 3. Colors and contrast (WCAG 2.x, computed)

| Pair | Use | Ratio | Needs | Result |
| --- | --- | --- | --- | --- |
| ink on paper | body text on page | 16.37 | 4.5 | pass |
| ink on surface | text in cards | 17.89 | 4.5 | pass |
| mist on surface | secondary text in cards | 5.78 | 4.5 | pass |
| mist on paper | secondary text on page, eyebrows, inactive tab | 5.29 | 4.5 | pass |
| white on stamp | primary buttons, active tab | 5.34 | 4.5 | pass |
| verified on surface | Registered stamp | 5.32 | 4.5 | pass |
| verified on paper | Registered stamp (if on page) | 4.87 | 4.5 | pass |
| notice text on notice background | unaudited notice | 7.76 | 4.5 | pass |
| error on surface | error text | 6.57 | 4.5 | pass |
| error on paper | error text on page | 6.02 | 4.5 | pass |
| stamp on surface / paper | logo seal, left accent, checkbox | 5.34 / 4.89 | 3 | pass |
| mist on surface | input and drop zone borders | 5.78 | 3 | pass |
| line on surface | card borders and dividers | 1.40 | 3 | below 3:1 |

`line` is below 3:1 against white. It is only used for card outlines and dividers, where the content is readable without the border. Inputs and the drop zone use `mist` borders instead so their edges stay visible. Placeholder text uses full `mist`. Focus outlines are `ink`. Links are `ink` with a stamp underline.


## 5. Changed lines (current state of each changed line)

The project is not a git repository, so there is no diff; these are the changed lines as they now stand.

````
tailwind.config.js:12:        stamp: '#C8321E',
tailwind.config.js:13:        verified: '#1F7A4D',
tailwind.config.js:14:        notice: '#FFF4DB',
tailwind.config.js:15:        'notice-ink': '#6B4500',
tailwind.config.js:16:        error: '#B42318',
src/lib/links.ts:2:export const GITHUB_URL = 'https://github.com/kmgdz/arc-notary'
src/index.css:57:    @apply btn bg-stamp text-white hover:brightness-90;
src/index.css:69:    @apply font-medium text-ink underline decoration-stamp/60 underline-offset-2 hover:decoration-stamp focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink;
src/index.css:81:    @apply w-full rounded-md border border-mist bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-mist focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/20;
src/components/Header.tsx:19:      <rect x="1.5" y="1.5" width="25" height="25" rx="4" stroke="#C8321E" strokeWidth="2" />
src/components/Header.tsx:20:      <rect x="5" y="5" width="18" height="18" rx="2" stroke="#C8321E" strokeWidth="1" strokeDasharray="2 2" />
src/components/Header.tsx:21:      <path d="M9 14.5l3.5 3.5L19 10.5" stroke="#C8321E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
src/components/Header.tsx:85:                className="text-sm font-medium text-mist hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
src/components/ModeSwitch.tsx:23:              active ? 'bg-stamp text-white' : 'text-mist hover:text-ink'
src/components/RecordCard.tsx:19:    <span className="inline-block -rotate-2 rounded-sm border-2 border-verified px-3 py-1 font-mono text-xs font-medium uppercase tracking-[0.18em] text-verified outline outline-1 outline-offset-2 outline-verified/40">
src/components/Notices.tsx:20:    <div role="note" className="flex items-start gap-3 rounded-md border border-notice-ink/25 bg-notice px-4 py-3">
src/components/Notices.tsx:21:      <AlertTriangle size={16} className="mt-0.5 shrink-0 text-notice-ink" aria-hidden />
src/components/Notices.tsx:22:      <p className="text-sm text-notice-ink">
src/components/NetworkBanner.tsx:13:    <div role="alert" className="rounded-lg border border-l-4 border-line border-l-stamp bg-surface px-4 py-3">
src/components/NetworkBanner.tsx:16:          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-stamp" aria-hidden />
src/components/NetworkBanner.tsx:24:        <p className="mt-2 text-sm text-error">The wallet did not switch networks. Open the wallet, approve the switch, and try again.</p>
src/components/FingerprintInput.tsx:120:        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors focus-within:border-stamp ${
src/components/FingerprintInput.tsx:121:          dragging ? 'border-stamp bg-paper' : 'border-mist bg-surface hover:border-ink'
src/components/FingerprintInput.tsx:131:        <p role="alert" className="rounded-md border border-error bg-surface px-3 py-2 text-sm text-error">
src/components/FingerprintInput.tsx:155:          <p id="paste-error" role="alert" className="mt-2 text-sm text-error">
src/components/RecentList.tsx:143:            className="h-4 w-4 accent-[#C8321E]"
14:      href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 28' fill='none'%3E%3Crect x=
````
