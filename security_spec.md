# TAQVION HMS Website — Security Specification

## 1. Data Invariants
1. All public marketing reads (`site_content`, `modules`, `case_studies`, `blog_articles`, `faqs`, `testimonials`) expose ONLY `status == 'published'` records (except `modules` and `media_assets` metadata needed for rendering published views). Draft records are readable strictly by verified administrators.
2. Lead submissions in `/demo_requests` contain contact PII (`email`, `phone`, `contactPerson`). Anonymous/public users may ONLY `create` a validated record with `consentAccepted == true`, `status == 'new'`, and `createdAt == request.time`. Only verified administrators may `get`, `list`, `update`, or `delete` demo requests.
3. Administrator privileges are verified strictly via `/admins/{request.auth.uid}` or the bootstrapped verified owner email (`lassi300dryfruit@gmail.com`) with `request.auth.token.email_verified == true`. Unverified emails and client-side claims are rejected.
4. Audit logs in `/audit_logs` are append-only by verified admins (`actorUid == request.auth.uid`, `createdAt == request.time`). Update and delete are permanently denied.
5. No document ID may exceed 128 characters or contain invalid path characters (`^[a-zA-Z0-9_-]+$`).
6. All string fields enforce explicit `.size()` bounds and arrays enforce `.size() <= 30` with element type checks.
7. Every `create` validates exact `hasAll` + `hasOnly` keys (no shadow fields). Every `update` wraps `isValid[Entity]()` and strictly allowlists changed keys with `affectedKeys().hasOnly(...)`.

## 2. Dirty Dozen Adversarial Payloads
1. **Unverified Admin Email Spoof**: Auth token with `email == 'lassi300dryfruit@gmail.com'` and `email_verified == false` attempting read on `/demo_requests`. Expected: `PERMISSION_DENIED`.
2. **Self-Assigned Super Admin**: Authenticated non-admin writing `{ role: 'super_admin' }` to `/admins/{ownUid}`. Expected: `PERMISSION_DENIED`.
3. **PII Leak via List Query**: Non-admin attempting `list` on `/demo_requests`. Expected: `PERMISSION_DENIED`.
4. **Shadow Field Injection on Lead**: Public creating `/demo_requests/req1` with extra field `internalApproved: true`. Expected: `PERMISSION_DENIED`.
5. **Fake Timestamp on Lead**: Public creating `/demo_requests/req2` with client timestamp instead of `request.time`. Expected: `PERMISSION_DENIED`.
6. **Consent Bypass on Lead**: Public creating `/demo_requests/req3` with `consentAccepted: false`. Expected: `PERMISSION_DENIED`.
7. **Status Shortcutting on Lead**: Public creating `/demo_requests/req4` with `status: 'scheduled'`. Expected: `PERMISSION_DENIED`.
8. **Draft Leakage**: Public attempting `get` on `/case_studies/draft1` where `status == 'draft'`. Expected: `PERMISSION_DENIED`.
9. **Audit Log Tampering**: Admin attempting `update` or `delete` on `/audit_logs/log1`. Expected: `PERMISSION_DENIED`.
10. **Actor Spoofing on Audit Log**: Admin creating `/audit_logs/log2` with `actorUid: 'other_uid'`. Expected: `PERMISSION_DENIED`.
11. **Oversized ID Poisoning**: Creating `/demo_requests/` + 200-char string ID. Expected: `PERMISSION_DENIED`.
12. **Array Poisoning on Interested Modules**: Submitting `interestedModules` with 50 elements or non-string element `[123]`. Expected: `PERMISSION_DENIED`.
