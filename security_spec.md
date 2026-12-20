# Security Specification — Wagner Cartas Cloud Vault v2 & Online Rooms

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path not explicitly matched defaults to `allow read, write: if false;`.
2. **Zero-PII Unified Cloud Save (`/cloudVault/{userId}`)**: Stores only game settings (`soundEnabled`, `activeProfileId`) and a strict `slots` map (`slot-1`, `slot-2`, `slot-3`) with zero email/PII. Readable and writable exclusively by `request.auth.uid == userId && request.auth.token.email_verified == true`. `allow list: if false;` prevents enumeration.
3. **Legacy Read-Only Migration Path (`/users/{userId}`)**: Kept strictly read-only (`allow create, update, delete: if false;`) solely for one-time migration into `/cloudVault/{userId}`.
4. **Immutable Ownership & Temporal Integrity**: `uid` and `createdAt` cannot be altered after creation. `createdAt` (create) and `updatedAt` (create/update) must equal `request.time`.
5. **Bounded Volumetric Limits**: Every string length, ID regex (`^[a-zA-Z0-9_-]+$`), slot keys (`slot-1`, `slot-2`, `slot-3`), and slot arrays (`unlockedCardIds <= 1200`, `unlockedCoachIds <= 120`, `decks <= 15`, `towerClearedSeasonIds <= 120`, `matchHistory <= 30`, `chronicles <= 10`, `avatarPhotoId <= 64`) is strictly enforced.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: `get /cloudVault/abc` or `create /cloudVault/abc` when `request.auth == null`.
2. **Unverified Email Spoofing**: Authenticated user with `email_verified: false` attempts to write `/cloudVault/{uid}`.
3. **Cross-Tenant Read**: User B (`uidB`) tries `get /cloudVault/uidA` or `list /cloudVault`.
4. **Cross-Tenant Write / Identity Spoofing**: User B tries to create `/cloudVault/uidB` with `uid: "uidA"`.
5. **Ghost Field / Shadow Update**: Updating `/cloudVault/{uid}` with an unlisted top-level key like `isAdmin: true` or `role: "admin"`.
6. **Extra Slot Key Injection**: Writing `slots['slot-99']` or arbitrary keys inside `slots`.
7. **Slot ID Poisoning**: Storing `id: "slot-2"` inside `slots['slot-1']`.
8. **Array Exhaustion (Denial of Wallet)**: Writing `unlockedCardIds` with 1201 items or `matchHistory` with 31 items.
9. **String / Base64 Blob Injection**: Writing a 50KB base64 string into `name` or `avatarPhotoId`.
10. **Timestamp Forgery**: Sending a client-forged `createdAt` or `updatedAt` timestamp instead of `request.time`.
11. **Vault Scraping (`list /cloudVault`)**: Attempting a collection query on `/cloudVault`.
12. **Legacy Write Attempt**: Attempting `create`/`update`/`delete` on retired `/users/{uid}` or `/users/{uid}/profiles/{slotId}`.

## 3. Online Code Rooms (`/onlineRooms/{roomCode}` & `privateState/{uid}`)
1. **Verified Auth Required**: Only Google-authenticated users with `email_verified == true` may create, lookup (`get`), join, or play in `/onlineRooms/{roomCode}`.
2. **Secret Hand & Deck Isolation**: `/onlineRooms/{roomCode}/privateState/{uid}` holds `hand`, `deck`, and `deckIds`, and is accessible ONLY to `uid` (`isValidRoomCode(roomCode) && isValidId(uid) && isVerifiedOwner(uid)`). `allow list: if false;` on `privateState`.
3. **Code Format & No Open Room Scraping**: `roomCode` must match `^[A-Z0-9]{6}$`. `allow get` allows looking up a non-existent code (`resource == null` for collision-free generation and missing-room detection) or reading an existing room only if it is `'waiting'` with empty `guestUid`, or if the caller is `hostUid` or `guestUid`. `allow list` restricts collection queries solely to rooms where `hostUid == request.auth.uid || guestUid == request.auth.uid`.
4. **Action-Based Monotonic Updates & Terminal Locking**: Updates require `isValidOnlineRoom`, `seq == existing().seq + 1` (except scalar heartbeat/rematch flags), explicit `affectedKeys().hasOnly(...)` per action, and complete mutation lock on `'abandoned'` rooms.
5. **Adversarial Online Payloads (Expected: PERMISSION_DENIED)**:
   - Opponent reading/writing rival's `privateState/{otherUid}`
   - Unverified or unauthenticated client reading/creating `/onlineRooms/{roomCode}`
   - Third user joining a full room (`guestUid != ''`) or reading a private active room
   - Tampering `hostParticipant.golPoints` inside a `heartbeat` update
   - Acting on opponent's turn (`activeSide != callerSide`)
   - Modifying board state after `status == 'abandoned'` or altering `winner` during rematch vote
   - Invalid room code (e.g. lowercase or > 6 chars) or oversized `combatLog` (> 40) / `pitch` (> 7) / `hand` (> 10).
