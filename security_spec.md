# Security Specification — Wedding RSVP & Wishes

## 1. Data Invariants
1. Both `rsvps/{rsvpId}` and `rsvpContacts/{rsvpId}` are strictly readable (`get`, `list`) and deletable only by the verified admin (`email == 'hemanth123456782015@gmail.com'` and `email_verified == true`). Public guests can submit (`create`) only.
2. Every `rsvps` document must match strict allowed keys (`name`, `attendance`, `side`, `guests`, `event`, `wishes`, `hasPhone`, `createdAt`), valid enum values, bounded string lengths, `guests` integer in `[1, 30]`, and server timestamp `createdAt == request.time`.
3. Private `rsvpContacts/{rsvpId}` documents store optional guest phone numbers and can only be read or deleted by a verified host admin (`email == 'hemanth123456782015@gmail.com'` and `email_verified == true`).
4. Every `rsvpContacts/{rsvpId}` creation must match the path `rsvpId`, validate the phone format, use `createdAt == request.time`, and atomically reference an existing/co-written `rsvps/{rsvpId}` via `existsAfter()`.
5. All single-document operations validate document IDs with `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
6. Guest RSVPs are immutable after creation (`allow update: if false;`). Only the verified host admin can delete entries.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow field on `rsvps`**: Adding `isAdmin: true` or `phone: "9999999999"` → rejected by `hasOnly(...)`.
2. **Oversized ID poisoning**: `rsvpId` of length 200 or with spaces/slashes → rejected by `isValidId(rsvpId)`.
3. **Invalid attendance enum**: `attendance: "Maybe Later"` → rejected by allowlist check.
4. **Invalid guest count (zero/negative/huge)**: `guests: 0` or `guests: 500` or `guests: "2"` → rejected by `int` and `1..30` range check.
5. **Oversized wishes payload**: `wishes` > 500 chars → rejected by `.size() <= 500`.
6. **Spoofed client timestamp**: `createdAt: "2020-01-01T00:00:00Z"` → rejected by `createdAt == request.time`.
7. **Unauthorized update on `rsvps`**: Any update attempt by guest or attacker → rejected by `allow update: if false`.
8. **Unauthorized delete on `rsvps`**: Delete without verified host email → rejected by `isAdmin()`.
9. **Spoofed admin email (`email_verified: false`)**: Reading `rsvpContacts` with matching unverified email → rejected by `email_verified == true`.
10. **Non-admin read of `rsvpContacts`**: Listing or getting guest phone numbers as anonymous or regular signed-in user → rejected by `isAdmin()`.
11. **Orphaned contact record**: Creating `rsvpContacts/orphan1` without creating `rsvps/orphan1` in the same batch → rejected by `existsAfter(...)`.
12. **Invalid phone format / shadow key on `rsvpContacts`**: `phone: "<script>alert(1)</script>"` or extra field `role: "owner"` → rejected by regex and `hasOnly(...)`.
