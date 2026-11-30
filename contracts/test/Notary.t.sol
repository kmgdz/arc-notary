// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {Notary} from "../Notary.sol";

contract NotaryTest is Test {
    Notary internal notary;
    address internal alice = makeAddr("alice");
    address internal bob = makeAddr("bob");

    bytes32 internal constant H1 = keccak256("file-1");
    bytes32 internal constant H2 = keccak256("file-2");

    function setUp() public {
        notary = new Notary();
    }

    // ---------- helpers ----------

    /// @dev Repeat `unit` `n` times into a string.
    function _repeat(bytes memory unit, uint256 n) internal pure returns (string memory) {
        bytes memory out = new bytes(unit.length * n);
        for (uint256 i = 0; i < n; ++i) {
            for (uint256 j = 0; j < unit.length; ++j) {
                out[i * unit.length + j] = unit[j];
            }
        }
        return string(out);
    }

    function _reg(address who, bytes32 h) internal returns (uint256) {
        vm.prank(who);
        return notary.notarize(h, "");
    }

    function _registerMany(uint256 n) internal {
        for (uint256 i = 0; i < n; ++i) {
            notary.notarize(keccak256(abi.encode("h", i)), "");
        }
    }

    // ---------- note / hash validation ----------

    function test_RevertWhen_ZeroHash() public {
        vm.expectRevert(Notary.ZeroHash.selector);
        notary.notarize(bytes32(0), "note");
    }

    function test_NoteOf140BytesOk() public {
        string memory note = _repeat("a", 140);
        assertEq(bytes(note).length, 140);
        notary.notarize(H1, note);
        assertEq(notary.getRecord(H1).note, note);
        assertTrue(notary.isNotarized(H1));
    }

    function test_RevertWhen_NoteIs141Bytes() public {
        string memory note = _repeat("a", 141);
        vm.expectRevert(abi.encodeWithSelector(Notary.NoteTooLong.selector, 141, 140));
        notary.notarize(H1, note);
        assertFalse(notary.isNotarized(H1));
    }

    function test_EmptyNoteOk() public {
        uint256 id = notary.notarize(H1, "");
        assertEq(id, 0);
        assertEq(notary.getRecord(H1).note, "");
        assertTrue(notary.isNotarized(H1));
    }

    function test_RevertWhen_MultibyteNoteOverByteLimit() public {
        // 71 x 2-byte chars = 142 bytes (only 71 characters) -> must revert
        string memory tooLong = _repeat(bytes(unicode"é"), 71);
        assertEq(bytes(tooLong).length, 142);
        vm.expectRevert(abi.encodeWithSelector(Notary.NoteTooLong.selector, 142, 140));
        notary.notarize(H1, tooLong);

        // 70 x 2-byte chars = exactly 140 bytes -> accepted
        string memory ok = _repeat(bytes(unicode"é"), 70);
        assertEq(bytes(ok).length, 140);
        notary.notarize(H1, ok);
        assertEq(notary.getRecord(H1).note, ok);
    }

    // ---------- registration ----------

    function test_FirstRegistrationStoresNotaryTimestampAndBlock() public {
        vm.warp(1_700_000_000);
        vm.roll(12345);

        vm.expectEmit(true, true, false, true, address(notary));
        emit Notary.Notarized(H1, alice, 1_700_000_000, "hello");
        vm.prank(alice);
        uint256 id = notary.notarize(H1, "hello");

        assertEq(id, 0);
        Notary.Record memory r = notary.getRecord(H1);
        assertEq(r.hash, H1);
        assertEq(r.notary, alice);
        assertEq(r.timestamp, 1_700_000_000);
        assertEq(r.blockNumber, 12345);
        assertEq(r.note, "hello");

        // second distinct registration gets id 1
        vm.warp(1_700_000_100);
        vm.roll(12400);
        vm.prank(bob);
        assertEq(notary.notarize(H2, "x"), 1);
        Notary.Record memory r2 = notary.getRecord(H2);
        assertEq(r2.notary, bob);
        assertEq(r2.timestamp, 1_700_000_100);
        assertEq(r2.blockNumber, 12400);
    }

    function test_RevertWhen_SecondRegistrationSameHashFromAnotherAddress() public {
        vm.warp(1000);
        vm.roll(10);
        vm.prank(alice);
        notary.notarize(H1, "first");

        vm.warp(2000);
        vm.roll(20);
        vm.expectRevert(abi.encodeWithSelector(Notary.AlreadyNotarized.selector, H1));
        vm.prank(bob);
        notary.notarize(H1, "second");

        _assertOriginal();
    }

    function test_RevertWhen_SecondRegistrationSameHashFromSameAddress() public {
        vm.warp(1000);
        vm.roll(10);
        vm.prank(alice);
        notary.notarize(H1, "first");

        vm.warp(2000);
        vm.roll(20);
        vm.expectRevert(abi.encodeWithSelector(Notary.AlreadyNotarized.selector, H1));
        vm.prank(alice);
        notary.notarize(H1, "second");

        _assertOriginal();
    }

    function _assertOriginal() internal view {
        Notary.Record memory r = notary.getRecord(H1);
        assertEq(r.hash, H1);
        assertEq(r.notary, alice);
        assertEq(r.timestamp, 1000);
        assertEq(r.blockNumber, 10);
        assertEq(r.note, "first");
        assertEq(notary.getTotal(), 1);
    }

    // ---------- views ----------

    function test_GetRecordUnknownHashIsZeroed() public view {
        Notary.Record memory r = notary.getRecord(H1);
        assertEq(r.hash, bytes32(0));
        assertEq(r.notary, address(0));
        assertEq(r.timestamp, 0);
        assertEq(r.blockNumber, 0);
        assertEq(bytes(r.note).length, 0);
    }

    function test_IsNotarizedTrueAndFalse() public {
        assertFalse(notary.isNotarized(H1));
        assertFalse(notary.isNotarized(bytes32(0)));
        _reg(alice, H1);
        assertTrue(notary.isNotarized(H1));
        assertFalse(notary.isNotarized(H2));
    }

    function test_GetTotalIncrements() public {
        assertEq(notary.getTotal(), 0);
        _reg(alice, H1);
        assertEq(notary.getTotal(), 1);
        _reg(bob, H2);
        assertEq(notary.getTotal(), 2);
        // failed registration does not increment
        vm.expectRevert(abi.encodeWithSelector(Notary.AlreadyNotarized.selector, H1));
        notary.notarize(H1, "");
        assertEq(notary.getTotal(), 2);
    }

    function test_Constants() public view {
        assertEq(notary.MAX_NOTE_BYTES(), 140);
        assertEq(notary.MAX_PAGE_SIZE(), 50);
    }

    // ---------- pagination ----------

    function test_GetLatestNewestFirst() public {
        bytes32 h3 = keccak256("file-3");
        _reg(alice, H1);
        _reg(alice, H2);
        _reg(bob, h3);

        Notary.Record[] memory page = notary.getLatest(0, 10);
        assertEq(page.length, 3);
        assertEq(page[0].hash, h3);
        assertEq(page[0].notary, bob);
        assertEq(page[1].hash, H2);
        assertEq(page[2].hash, H1);
    }

    function test_GetLatestOffset() public {
        bytes32[5] memory hs;
        for (uint256 i = 0; i < 5; ++i) {
            hs[i] = keccak256(abi.encode("o", i));
            notary.notarize(hs[i], "");
        }
        // newest first: hs[4], hs[3], hs[2], hs[1], hs[0]
        Notary.Record[] memory page = notary.getLatest(1, 2);
        assertEq(page.length, 2);
        assertEq(page[0].hash, hs[3]);
        assertEq(page[1].hash, hs[2]);

        // offset near the end: count truncated to what remains
        page = notary.getLatest(3, 10);
        assertEq(page.length, 2);
        assertEq(page[0].hash, hs[1]);
        assertEq(page[1].hash, hs[0]);

        // last element only
        page = notary.getLatest(4, 5);
        assertEq(page.length, 1);
        assertEq(page[0].hash, hs[0]);
    }

    function test_GetLatestLimitClampedTo50() public {
        _registerMany(60);
        Notary.Record[] memory page = notary.getLatest(0, 100);
        assertEq(page.length, 50);
        assertEq(page[0].hash, keccak256(abi.encode("h", uint256(59))));
        assertEq(page[49].hash, keccak256(abi.encode("h", uint256(10))));

        // second page picks up the remaining 10
        page = notary.getLatest(50, 100);
        assertEq(page.length, 10);
        assertEq(page[0].hash, keccak256(abi.encode("h", uint256(9))));
        assertEq(page[9].hash, keccak256(abi.encode("h", uint256(0))));
    }

    function test_GetLatestOffsetBeyondEndReturnsEmpty() public {
        _registerMany(3);
        assertEq(notary.getLatest(3, 10).length, 0); // offset == total
        assertEq(notary.getLatest(4, 10).length, 0); // offset > total
        assertEq(notary.getLatest(type(uint256).max, 10).length, 0);
    }

    function test_GetLatestOnEmptyRegistryReturnsEmpty() public view {
        assertEq(notary.getLatest(0, 10).length, 0);
    }

    function test_GetLatestLimitZeroReturnsEmpty() public {
        _registerMany(3);
        assertEq(notary.getLatest(0, 0).length, 0);
        assertEq(notary.getLatest(1, 0).length, 0);
    }

    // ---------- ETH rejection ----------

    function test_RevertWhen_PlainEthSent() public {
        vm.deal(address(this), 1 ether);
        (bool ok,) = address(notary).call{value: 1 wei}("");
        assertFalse(ok);
        assertEq(address(notary).balance, 0);
        assertEq(address(this).balance, 1 ether);
    }

    function test_RevertWhen_EthSentWithCall() public {
        vm.deal(address(this), 1 ether);
        (bool ok,) = address(notary).call{value: 1 wei}(abi.encodeCall(Notary.notarize, (H1, "n")));
        assertFalse(ok);
        assertEq(address(notary).balance, 0);
        assertFalse(notary.isNotarized(H1));
        assertEq(notary.getTotal(), 0);
    }

    // ---------- fuzz ----------

    function testFuzz_AnyNonZeroHashRegistersOnceAndReadsBackUnchanged(
        bytes32 h,
        bytes memory noteBytes,
        address caller
    ) public {
        vm.assume(h != bytes32(0));
        vm.assume(caller != address(0));
        if (noteBytes.length > 140) {
            assembly {
                mstore(noteBytes, 140)
            }
        }
        string memory note = string(noteBytes);

        uint256 totalBefore = notary.getTotal();
        vm.prank(caller);
        uint256 id = notary.notarize(h, note);
        assertEq(id, totalBefore);

        Notary.Record memory r = notary.getRecord(h);
        assertEq(r.hash, h);
        assertEq(r.notary, caller);
        assertEq(r.timestamp, uint64(block.timestamp));
        assertEq(r.blockNumber, uint64(block.number));
        assertEq(r.note, note);
        assertTrue(notary.isNotarized(h));
        assertEq(notary.getTotal(), totalBefore + 1);

        vm.expectRevert(abi.encodeWithSelector(Notary.AlreadyNotarized.selector, h));
        vm.prank(caller);
        notary.notarize(h, "other");

        Notary.Record memory r2 = notary.getRecord(h);
        assertEq(r2.notary, caller);
        assertEq(r2.note, note);
        assertEq(notary.getTotal(), totalBefore + 1);
    }

    // ---------- event arguments and ids ----------

    function test_NotarizeEmitsNotarizedWithRightArguments() public {
        vm.warp(1_700_000_123);
        string memory note = "signed copy";

        // Check both indexed topics (hash, notary), the data (timestamp, note) and the emitter.
        vm.expectEmit(true, true, false, true, address(notary));
        emit Notary.Notarized(H1, alice, uint64(1_700_000_123), note);

        vm.prank(alice);
        notary.notarize(H1, note);
    }

    function test_NotarizeReturnsIdsInOrder() public {
        vm.prank(alice);
        assertEq(notary.notarize(keccak256("id-a"), ""), 0);
        vm.prank(bob);
        assertEq(notary.notarize(keccak256("id-b"), "second"), 1);
        vm.prank(alice);
        assertEq(notary.notarize(keccak256("id-c"), ""), 2);
        assertEq(notary.getTotal(), 3);
    }
}
