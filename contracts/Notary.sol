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
