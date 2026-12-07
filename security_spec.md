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
