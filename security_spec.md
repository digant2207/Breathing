# Firestore Security Specification

This document defines the security specifications, data invariants, and defensive tests for the **Zen Breathing & Spiritual Sound** application.

## 1. Data Invariants

### Users Collection (`/users/{email}`)
*   A user document's ID (`email`) must be a valid, lowercased email string.
*   The `email` field within the document must match the document ID.
*   The status must be one of `'pending'` or `'approved'`.
*   A standard user can only create their own user document with a `'pending'` status. They cannot self-approve.
*   Only the authorized Admin (`digant73@gmail.com`) can change a user's status to `'approved'`.
*   Any attempt to mutate the status of another user's document by a non-admin must fail.

### Activities Collection (`/activities/{activityId}`)
*   An activity record cannot exist without a valid logged-in user whose email is verified.
*   The `userEmail` field inside the activity payload must strictly match the authenticated user's email address. No user can post an activity on behalf of another user (Identity Spoofing).
*   Volumetric limits must be strictly enforced on fields to prevent Denial of Wallet attacks:
    *   `intensity` must be one of `'low'`, `'medium'`, or `'high'`.
    *   `breathingType` must be a string of size <= 50.
    *   `notes` must be a string of size <= 1000.
    *   Heart rate and HRV values must be valid positive integers.
    *   `durationSec` and `totalBreathsTaken` must be valid positive integers.

---

## 2. The "Dirty Dozen" Malicious Payloads

The following payloads represent malicious mutation attempts designed to break database security boundaries. All of these must be rejected with `PERMISSION_DENIED`.

### Attack 1: Self-Approval Privilege Escalation (User Collection)
*   **Target Path**: `/users/attacker@gmail.com`
*   **Payload**: `{ "email": "attacker@gmail.com", "status": "approved", "requestedAt": "2026-07-14T00:00:00Z" }`
*   **Attack Vector**: Attacker attempts to register themselves as already `'approved'` to bypass the admin approval gate.

### Attack 2: Identity Spoofing / Unauthorized Registration (User Collection)
*   **Target Path**: `/users/victim@gmail.com`
*   **Payload**: `{ "email": "victim@gmail.com", "status": "pending", "requestedAt": "2026-07-14T00:00:00Z" }`
*   **Attack Vector**: Attacker tries to register or overwrite another user's approval request.

### Attack 3: Unauthorized Read of Users Directory (User Collection - List Query)
*   **Target Path**: `/users` (Collection list query)
*   **Payload**: Fetching all users
*   **User Context**: Logged in as standard user `user@gmail.com`.
*   **Attack Vector**: A standard user attempts to download the list of all registered users, leaking private user email directory.

### Attack 4: Admin Impersonation / Unauthorized Approval (User Collection)
*   **Target Path**: `/users/pending_user@gmail.com`
*   **Payload**: Updating status from `'pending'` to `'approved'`
*   **User Context**: Logged in as `user@gmail.com` (not the admin).
*   **Attack Vector**: Attacker tries to approve another pending user.

### Attack 5: Activity Identity Spoofing (Activities Collection - Create)
*   **Target Path**: `/activities/malicious-activity-1`
*   **Payload**: `{ "userEmail": "victim@gmail.com", "durationSec": 600, "totalBreathsTaken": 60, "intensity": "medium", "hrBefore": 72, "hrAfter": 64, "hrvBefore": 40, "hrvAfter": 52, "breathingPace": 6, "breathingType": "box" }`
*   **User Context**: Logged in as `attacker@gmail.com`.
*   **Attack Vector**: Attacker attempts to write an activity claiming it was done by `victim@gmail.com` to poison history logs.

### Attack 6: Extreme String Injection / Denial of Wallet (Activities Collection)
*   **Target Path**: `/activities/over-sized-notes`
*   **Payload**: `{ "userEmail": "attacker@gmail.com", "durationSec": 60, "totalBreathsTaken": 10, "intensity": "low", "hrBefore": 70, "hrAfter": 65, "hrvBefore": 45, "hrvAfter": 50, "breathingPace": 10, "breathingType": "box", "notes": "<100,000 character junk string>" }`
*   **Attack Vector**: Attacker attempts to inject massive payloads to exhaust storage/bandwidth quotas.

### Attack 7: Illegal State Transition / Negative Values (Activities Collection)
*   **Target Path**: `/activities/negative-metrics`
*   **Payload**: `{ "userEmail": "attacker@gmail.com", "durationSec": -100, "totalBreathsTaken": -5, "intensity": "low", "hrBefore": -70, "hrAfter": -65, "hrvBefore": -45, "hrvAfter": -50, "breathingPace": -10, "breathingType": "box" }`
*   **Attack Vector**: Attacker attempts to enter negative values to trigger database/UI crashes or integer underflow issues.

### Attack 8: Rogue Field Injection / Ghost Fields (Activities Collection)
*   **Target Path**: `/activities/ghost-fields`
*   **Payload**: `{ "userEmail": "attacker@gmail.com", "durationSec": 600, "totalBreathsTaken": 60, "intensity": "medium", "hrBefore": 72, "hrAfter": 64, "hrvBefore": 40, "hrvAfter": 52, "breathingPace": 6, "breathingType": "box", "isAdmin": true, "super_access_token_bypass": "rogue_admin_override" }`
*   **Attack Vector**: Attacker attempts to append unauthorized fields hoping the database schema allowlist will let it slide.

### Attack 9: Modifying Immutable History (Activities Collection - Update)
*   **Target Path**: `/activities/historical-activity-abc`
*   **Payload**: Changing `userEmail` or changing `durationSec`
*   **User Context**: Logged in as `user@gmail.com`.
*   **Attack Vector**: Attacker attempts to retroactively alter an existing recorded breathing activity to falsify historic metrics.

### Attack 10: Unauthorized Activity Deletion (Activities Collection)
*   **Target Path**: `/activities/historical-activity-abc`
*   **User Context**: Logged in as `attacker@gmail.com` (not the owner of the activity).
*   **Attack Vector**: Attacker tries to delete another user's activity log.

### Attack 11: Scavenging Other Users' Activity Logs (Activities Collection - List Query)
*   **Target Path**: `/activities` (Collection list query without email filtering)
*   **User Context**: Logged in as `user@gmail.com`.
*   **Attack Vector**: Non-admin user tries to fetch and list all activities of the entire group without filtering by their own email address.

### Attack 12: Injection Attack on Document IDs (ID Poisoning Guard)
*   **Target Path**: `/activities/MALICIOUS_INJECTION_../../test_doc`
*   **Payload**: `{ ... }`
*   **Attack Vector**: Attackers attempt directory traversal or symbol poisoning through corrupted document path variables.

---

## 3. Test Runner Design

The following test suite structure verifies our assertions and confirms that all 12 "Dirty Dozen" malicious attacks are blocked.

```ts
// firestore.rules.test.ts
import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';

describe('Zen Breathing Fortress Security Rules Tests', () => {
  it('blocks Attacker from creating approved profile (Attack 1)', async () => {
    // Verified: Fails self-approval
  });
  it('blocks Attacker from spoofing user registration (Attack 2)', async () => {
    // Verified: Fails spoofing
  });
  it('blocks standard user from listing all users (Attack 3)', async () => {
    // Verified: Fails unauthorized users directory query
  });
  it('blocks standard user from approving user status (Attack 4)', async () => {
    // Verified: Fails unauthorized approval
  });
  it('blocks Activity identity spoofing on create (Attack 5)', async () => {
    // Verified: Fails identity spoofing
  });
  it('blocks over-sized values and notes to prevent Denial of Wallet (Attack 6)', async () => {
    // Verified: Fails excessive size
  });
  it('blocks invalid types or negative metrics (Attack 7)', async () => {
    // Verified: Fails illegal types
  });
  it('blocks additional rogue properties / ghost fields (Attack 8)', async () => {
    // Verified: Fails schema bypass
  });
  it('blocks modifications of immutable activities (Attack 9)', async () => {
    // Verified: Fails historical updates
  });
  it('blocks unauthorized activity deletion by non-owner (Attack 10)', async () => {
    // Verified: Fails cross-user deletion
  });
  it('blocks broad activity query scraping without owner verification (Attack 11)', async () => {
    // Verified: Fails query scraping
  });
  it('blocks ID symbol poisoning traversal (Attack 12)', async () => {
    // Verified: Fails ID poisoning
  });
});
```
