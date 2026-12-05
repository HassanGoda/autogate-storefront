# AutoGate — Step 1 of 12: Customer Registration & Login
**Status:** demo frontend ready for review; real Odoo authentication **blocked until backend contract and staging access**.  
**Date:** 2026-12-05

## What was done / ما تم تنفيذه
- Existing Audi A8 2023 brake demo starts with a safe **Demo registration / Demo sign-in** selection.
- Testers may select **Individual (B2C) or Business (B2B)** and **Saudi Arabia (SA) or Egypt (EG)**.
- Demo only stores synthetic session state (registered flag, account type, country); **no name, email, phone, password, or Odoo customer ID** is requested/stored/transmitted.
- Progress to vehicle selection is allowed only after mock identity step; a demo identity is never represented as an authenticated Odoo account.
- Existing login/register page now has bilingual strong warning and a demo-journey link. Legacy fake account **submit buttons are disabled** to avoid false account enrollment and password collection.
- Do not change original template/menu/layout/route structure.

## Mandatory real API contract from Pakistani Odoo developer
The paths below are **proposals**, not verified existing services. Developer must return actual paths/methods, full JSON schemas, and supported Odoo version.

1. **Registration** `POST /api/v1/auth/register`
   - Request fields: customer name, email or verified mobile policy, password only via HTTPS secure Odoo-managed flow, market SA/EG, language ar/en, account type B2C/B2B; business tax/registration information only if needed and approved.
   - Return: opaque customer/user reference, Odoo partner/user IDs in authorized response, verification required, expiry and next action.
   - Errors: 400/422 validation, 409 duplicate email/phone, 429 rate limit, verification/email delivery failures.
2. **Login** `POST /api/v1/auth/login`
   - Secure session or portal authentication; recommend HttpOnly+Secure+SameSite cookie with appropriate CSRF approach and bounded TTL; document CORS, refresh behavior and session invalidation.
   - Errors: invalid credentials, locked/rate-limited account, verification pending, expired session. **No tokens/passwords in URLs or frontend storage.**
3. **Profile** `GET /api/v1/auth/me`
   - Only authenticated caller; return minimum allowed partner ID, user ID, name, market, language, buyer type and verified status; return 401 for absent/expired credentials.
4. **Logout** `POST /api/v1/auth/logout`
   - End server-side session; revoke refresh tokens if any. Defined response for logout success.
5. **Recovery / verification**
   - Reset password, email/phone OTP as dictated by business, abuse prevention, access revocation and activation policy. Never disclose whether an unverified email exists where it creates enumeration risks.

## Expected staging response samples (sanitized)
The developer should provide **their real schema**, not copy this illustrative shape:
```json
{
  "customer": {
    "partner_id": 1001,
    "user_id": 2001,
    "account_type": "b2c",
    "country": "SA",
    "language": "ar",
    "verified": false
  },
  "next_action": "verify_email"
}
```

## Acceptance and tests
- [ ] Register a real staging B2C customer and confirm Odoo res.partner / res.users mapping once only.
- [ ] Verify SA/EG selection and AR/EN correct mapping.
- [ ] Check duplicate accounts, weak password, invalid email, missing consent and rate-limit cases.
- [ ] Login success, wrong password, logout, session expiry, CSRF and unauthorized GET /me.
- [ ] Verify account type B2B has approval workflow/role restrictions; no unauthorized wholesale prices.
- [ ] Verify no personally identifying information or secrets are logged.
- [ ] Ensure demo customer does **not** appear in Odoo or production database.
- [ ] Check responsive desktop/mobile and both language directions.
- [ ] Verify legacy fake auth submit is disabled until real endpoint is ready.

## User hand-off: send only this question to developer now
Please send:
- Odoo edition/version, staging HTTPS base URL, confirmed register/login/me/logout endpoints.
- OpenAPI/Swagger or Postman collection and sanitized request/response/error examples.
- The chosen authentication model, cookie/CSRF/CORS/session-expiry details, email/SMS verification and B2B approval policy.
- Which endpoints are working now and which require development.
- Secure channel arrangements for staging test account. **Never post passwords or secret keys to GitHub or chat.**

**Next step:** After verifying real Step 1 APIs, replace the fake account implementation with a trusted Odoo auth adapter. Then proceed to Step 2 market/currency rules. No real payments, orders, shipment, or stock operations shall be enabled during Step 1.

## New customer registration demo journey — updated
- A **New Customer** button now displays the complete three-screen demo sequence: **Registration Details → OTP Verification → Demo Account Activated**.
- Fields shown on registration: fictional demo name and email; illustrative phone/password labels (read-only, not collected), B2C/B2B selection, Saudi/Egypt market selection, and explicit simulation consent.
- OTP step uses visibly disclosed **123456** as an illustrative hard-coded code, never sent through SMS/email and never suitable for real user verification. Incorrect code produces an error and blocks activation.
- B2B choice warns about real company approval before wholesale prices; no unauthorized B2B privileges granted.
- After the simulated activation, client presses Continue to advance to Audi A8 car selection. Existing Customer path remains separate and is explicitly fake/passwordless.
- Nothing is persisted besides the non-sensitive synthetic demo account type/market/registration flag. **Do not retrofit this demo OTP or sample email into production authentication.**
- Actual password input, phone collection, verification transmission, Odoo partner creation, secure session and password recovery remain BLOCKED pending developer's staging API contract.

### Step 1 QA additions
- [ ] Register flow renders all three stages and does not allow continuing without the demo consent acknowledgement.
- [ ] Incorrect OTP blocks progression; demonstration-only 123456 permits simulated activation.
- [ ] After activation, customer proceeds to Audi A8 vehicle selection (no actual account created).
- [ ] SA/EG market and B2C/B2B choice persists in demo session, but no PII or credential persists.
- [ ] Switch to Existing Customer shows distinct, clearly marked fictional-login path.
- [ ] Arabic/English responsive registration, accessibility, password non-collection and clear test notice.
