# Pooja Global Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path not explicitly matched is denied (`allow read, write: if false`).
2. **PII Isolation on Enquiries**: `enquiries/{enquiryId}` contains business contact PII (`contactName`, `email`, `phone`, `message`). Public visitors may ONLY `create` a new enquiry with `status == 'new'`, `internalNotes == ''`, and server timestamps (`request.time`), and may NEVER `get`, `list`, `update`, or `delete` any enquiry. Only verified administrators (`isAdmin()`) can read, list, update status/notes, or delete enquiries.
3. **Catalogue Visibility Invariant**: Public visitors may only read/list `products` where `published == true` and `categories` where `active == true`. Unpublished drafts are strictly visible to verified admins only.
4. **Admin Privilege Integrity**: Users cannot self-register as admins. Admin status is validated via verified email (`email_verified == true`) matching authorized accounts or existence in `admins/{uid}` (which can only be written by an existing verified admin).
5. **Immutable Audit Timestamps & Keys**: `createdAt` is immutable on update and must equal `request.time` on create; `updatedAt` must equal `request.time` on both create and update. All documents enforce `keys().hasAll(...)` and `keys().hasOnly(...)` to block shadow fields.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow Field Injection on Enquiry Create**: Public create on `/enquiries/enq1` with extra field `{ "isVerified": true }` -> **MUST DENY**.
2. **Enquiry Status Spoofing on Create**: Public create on `/enquiries/enq2` with `{ "status": "connected" }` instead of `'new'` -> **MUST DENY**.
3. **Internal Notes Injection on Create**: Public create on `/enquiries/enq3` with non-empty `internalNotes: "Approved"` -> **MUST DENY**.
4. **PII Scraping / Unauthenticated Enquiry List**: Unauthenticated or non-admin `get`/`list` on `/enquiries` -> **MUST DENY**.
5. **ID Poisoning on Enquiry Create**: Create on `/enquiries/` with invalid 300-char ID or special chars `'../../admins/x'` -> **MUST DENY**.
6. **Client Timestamp Forgery**: Create on `/enquiries/enq4` with backdated `createdAt` instead of `request.time` -> **MUST DENY**.
7. **Unverified Admin Email Spoof**: Signed-in user with `email: 'parshuram8792@gmail.com'` and `email_verified: false` attempting admin write on `/products/p1` -> **MUST DENY**.
8. **Privilege Escalation (Self-Admin)**: Non-admin signed-in user attempting `setDoc` on `/admins/{uid}` -> **MUST DENY**.
9. **Unpublished Product Leak**: Public `get` or `list` on `/products` without `published == true` filter -> **MUST DENY**.
10. **Value Poisoning on Product Update**: Admin attempting to update `/products/p1` with `specifications` exceeding 20 items or non-boolean `published` -> **MUST DENY**.
11. **Immutable Timestamp Tampering**: Admin updating `/enquiries/enq1` while altering `createdAt` -> **MUST DENY**.
12. **Public SiteContent Overwrite**: Non-admin user attempting to overwrite `/siteContent/main` -> **MUST DENY**.
