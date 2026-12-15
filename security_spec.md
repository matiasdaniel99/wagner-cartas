# Security Specification — Wagner Cartas Cloud Accounts & Save

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path not explicitly matched defaults to `allow read, write: if false;`.
2. **PII Isolation**: `/users/{userId}` contains `email` and is readable (`get`) only by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`). `allow list: if false;` prevents user enumeration/scraping.
3. **Master Gate**: `/users/{userId}/profiles/{slotId}` documents cannot be created, updated, read, or deleted unless the parent `/users/{userId}` document exists and belongs to the same verified `request.auth.uid`.
4. **Immutable Ownership & Temporal Integrity**: `uid`, `id`, `slotNumber`, and `createdAt` cannot be altered after creation. `createdAt` (create) and `updatedAt` (create/update) must equal `request.time`.
5. **Bounded Volumetric Limits**: Every string length, ID regex (`^[a-zA-Z0-9_-]+$`), slot ID (`^slot-[123]$`), and array (`unlockedCardIds <= 700`, `unlockedCoachIds <= 60`, `decks <= 15`, `towerClearedSeasonIds <= 60`, `matchHistory <= 30`, `chronicles <= 10`) is strictly enforced.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: `get /users/abc` or `create /users/abc/profiles/slot-1` when `request.auth == null`.
2. **Unverified Email Spoofing**: Authenticated user with `email_verified: false` attempts to write `/users/{uid}`.
3. **Cross-Tenant Read**: User B (`uidB`) tries `get /users/uidA` or `list /users/uidA/profiles`.
4. **Cross-Tenant Write / Identity Spoofing**: User B tries to create `/users/uidB/profiles/slot-1` with `uid: "uidA"`.
5. **Email Spoofing in User Doc**: User tries to set `email: "other@example.com"` different from `request.auth.token.email`.
6. **Ghost Field / Shadow Update**: Updating `/users/{uid}` with an unlisted field like `isAdmin: true` or `role: "admin"`.
7. **Orphaned Subcollection Write**: Creating `/users/{uid}/profiles/slot-1` before parent `/users/{uid}` exists.
8. **ID Poisoning**: Creating `/users/{uid}/profiles/slot-99` or an oversized 1KB `slotId` string.
9. **Array Exhaustion (Denial of Wallet)**: Writing `unlockedCardIds` with 701 items or `matchHistory` with 31 items.
10. **String / Base64 Blob Injection**: Writing a 50KB base64 string into `name` or `avatarPhotoId`.
11. **Timestamp Forgery**: Sending a client-forged `createdAt` or `updatedAt` timestamp instead of `request.time`.
12. **User Scraping (`list /users`)**: Attempting a collection query on `/users`.

## 3. Online Code Rooms (`/onlineRooms/{roomCode}` & `privateState/{uid}`)
1. **Verified Auth Required**: Only Google-authenticated users with `email_verified == true` may create, lookup (`get`), join, or play in `/onlineRooms/{roomCode}`.
2. **Secret Hand & Deck Isolation**: `/onlineRooms/{roomCode}/privateState/{uid}` holds `hand`, `deck`, and `deckIds`, and is accessible ONLY to `uid` (`isVerifiedOwner(uid)` AND verified participant in parent room via `get`/`getAfter`). `allow list: if false;` on `privateState`.
3. **Code Format & No Open Room Scraping**: `roomCode` must match `^[A-Z0-9]{6}$`. `allow get` allows reading a room only if it is `'waiting'` with empty `guestUid`, or if the caller is `hostUid` or `guestUid`. `allow list` restricts collection queries solely to rooms where `hostUid == request.auth.uid || guestUid == request.auth.uid`.
4. **Action-Based Monotonic Updates & Terminal Locking**: Updates require `isValidOnlineRoom`, `seq == existing().seq + 1` (except scalar heartbeat/rematch flags), explicit `affectedKeys().hasOnly(...)` per action, and complete mutation lock on `'abandoned'` rooms.
5. **Adversarial Online Payloads (Expected: PERMISSION_DENIED)**:
   - Opponent reading/writing rival's `privateState/{otherUid}`
   - Unverified or unauthenticated client reading/creating `/onlineRooms/{roomCode}`
   - Third user joining a full room (`guestUid != ''`) or reading a private active room
   - Tampering `hostParticipant.golPoints` inside a `heartbeat` update
   - Creating `/onlineRooms/{roomCode}` without atomically creating `privateState/{hostUid}`
   - Acting on opponent's turn (`activeSide != callerSide`)
   - Modifying board state after `status == 'abandoned'` or altering `winner` during rematch vote
   - Invalid room code (e.g. lowercase or > 6 chars) or oversized `combatLog` (> 40) / `pitch` (> 7) / `hand` (> 10).
