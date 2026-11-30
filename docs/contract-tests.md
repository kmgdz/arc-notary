# Notary contract tests

`forge test` on `contracts/test/Notary.t.sol`: 23 passed, 0 failed, 0 skipped (23 total). The fuzz test ran 256 runs.

| Test | Result |
| --- | --- |
| test_RevertWhen_ZeroHash | pass |
| test_NoteOf140BytesOk | pass |
| test_RevertWhen_NoteIs141Bytes | pass |
| test_EmptyNoteOk | pass |
| test_RevertWhen_MultibyteNoteOverByteLimit | pass |
| test_FirstRegistrationStoresNotaryTimestampAndBlock | pass |
| test_RevertWhen_SecondRegistrationSameHashFromAnotherAddress | pass |
| test_RevertWhen_SecondRegistrationSameHashFromSameAddress | pass |
| test_GetRecordUnknownHashIsZeroed | pass |
| test_IsNotarizedTrueAndFalse | pass |
| test_GetTotalIncrements | pass |
| test_GetLatestNewestFirst | pass |
| test_GetLatestOffset | pass |
| test_GetLatestLimitClampedTo50 | pass |
| test_GetLatestOffsetBeyondEndReturnsEmpty | pass |
| test_GetLatestLimitZeroReturnsEmpty | pass |
| test_GetLatestOnEmptyRegistryReturnsEmpty | pass |
| test_Constants | pass |
| test_NotarizeEmitsNotarizedWithRightArguments | pass |
| test_NotarizeReturnsIdsInOrder | pass |
| test_RevertWhen_PlainEthSent | pass |
| test_RevertWhen_EthSentWithCall | pass |
| testFuzz_AnyNonZeroHashRegistersOnceAndReadsBackUnchanged | pass |

## Review

- Rule-based review: no material findings.
- Functional review: no material findings.
- Static analysis (Slither): two Low "timestamp" notes on the already-registered check. They compare an address to zero, not a time, so they are false positives.
