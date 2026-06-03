# Security Specification (Phase 0 Challenge-Response Specs)

## 1. Data Invariants
- Each document (Budget, Rendezvous, Meal, Project, Outing) must be owned by an authenticated user and tagged with their `user_id`.
- The `user_id` must match the authenticated user's ID (`request.auth.uid`). No identity spoofing is allowed.
- Field types must be correct (e.g., status strings must belong to valid enums, amounts must be numbers, etc.).
- Resource IDs must conform to alphanumeric characters and be of limited length to prevent denial-of-wallet or resource poisoning.

## 2. The "Dirty Dozen" Malicious Payloads
Here are the 12 hostile payloads designed to compromise the database. All of these must be rejected with `PERMISSION_DENIED`.

1. **Spoofed Owner Payload (Budget)**: Creating a budget item where `user_id` belongs to another user.
2. **Ghost Field / Shadow Update (Budget)**: Inserting un-modeled system attributes such as `isAdmin: true` or `verified: true`.
3. **Empty Obligatory Attributes (Rendezvous)**: Attempting to create a rendezvous item with missing mandatory fields like `title` or `date`.
4. **Invalid Enumeration Option (Budget)**: Specifying an illegal value like `category: "vacation"` instead of the allowed values ("prelevement", "facture", "dette").
5. **ID Poisoning / Denial-of-Wallet (Meals)**: Saving a meal where the document ID or day is a oversized 1.5KB string.
6. **Immutable Field Violations (Budget)**: Attempting to change the `user_id` field on a pre-existing budget item.
7. **Type Coercion Infiltration (Outings)**: Specifying the `budget` as a boolean (`true`) instead of a valid numeric value.
8. **Malicious Regex Bypassing (Meals)**: Using a meal document ID containing illegal command symbols.
9. **Status State Stepping Shortcut (Rendezvous)**: Directly transitioning a rendezvous item status to an unsupported pseudo-state like `finished` instead of the enums defined.
10. **Unauthenticated / Anonymous Access (Projects)**: Creating projects without any authenticated session header.
11. **Malicious Overflow Array (Projects)**: Appending high-load task objects exceeding maximum boundary limits.
12. **PII Data Scraping Violation (Profiles)**: Attempting to read another user's documents or listing all items without filtering by owner ID.

## 3. Test Cases (TDD Blueprint)
We ensure through Firestore Security Rules that each of these tests will fail with a permission check.
Additionally, we verify that valid user payloads containing correctly bounded attributes are stored and updated securely.
