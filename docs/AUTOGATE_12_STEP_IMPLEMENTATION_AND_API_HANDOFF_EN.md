# AutoGate: 12-Step Audi Brake Purchase Implementation Plan (AR/EN)
**Status:** staged execution and API hand-offs | **Date:** 2026-12-05

## Sequential workflow and required API
| Step | Customer journey | Frontend work | Required backend / external API |
|---|---|---|---|
| 1 | Register / sign in a customer | Account form and authenticated state | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/logout`, optional OTP/password reset |
| 2 | Select Saudi Arabia or Egypt | Market, SAR/EGP | Customer address / market eligibility; supported merchant entity |
| 3 | Choose Audi make/model/year/engine | Existing car finder | Makes/models/years/engines/compatibility endpoints |
| 4 | Search and verify brake part | Product results with real photo | Product/variant ID, `default_code`, verified fitment, manufacturer, price |
| 5 | Check stock and add quantity to cart | Existing cart | Stock by warehouse; cart validate/quote |
| 6 | Confirm customer address | Address form | Authorized address validation, delivery coverage |
| 7 | Calculate taxes/shipping/total | Checkout totals | Server quote + shipping carrier rates + tax by market |
| 8 | Select gateway and test payment | Geidea/Paymob/local methods sandbox | Merchant-enabled methods, payment session and signed webhook |
| 9 | Place or confirm Odoo sale order | Confirmation and reference | Idempotent sale order, payment state, no duplicates |
| 10 | Reserve inventory and pick/pack | Progress updates | Odoo reservation, picking, packaging and validation |
| 11 | Book and dispatch shipment | Tracking number and label | Carrier booking API + Odoo dispatch event |
| 12 | Track delivery, invoice and returns | Verified customer timeline | Secure order-status API, carrier webhook, invoice and return/refund APIs |

**A real customer session must never be simulated by a fake frontend login in production.**
**The current Audi demo** uses a fictional demo identity and session-only progress. It does not contact Odoo, receive a valid session token, reserve stock, charge payment, create an invoice or book a shipment.

## STEP 1: exact hand-off to Pakistani Odoo developer
Please implement and return working STAGING API endpoints for customer identity. Do not share credentials or tokens publicly.

**1A. Registration**
Proposed `POST /api/v1/auth/register`:
```json
{
  "name": "AutoGate Demo Customer",
  "email": "customer@example.test",
  "password": "<client-supplied-password>",
  "country": "SA",
  "preferred_language": "ar"
}
```
Response (illustrative):
```json
{
  "customer_id": 1001,
  "user_id": 1201,
  "email_verified": false,
  "verification_required": true,
  "status": "pending_verification"
}
```

**1B. Login**
`POST /api/v1/auth/login` using credentials submitted over HTTPS. Prefer secure httpOnly, Secure, SameSite cookies and CSRF safeguards; if JWT/OAuth is proposed, document token storage, lifetime, rotation and refresh design. Do not put access tokens in localStorage or logs.

**1C. Current session**
`GET /api/v1/auth/me`: `customer_id`, `user_id`, display name, verified status, country, language, authorized buyer segment and company association, without exposing unrelated PII.

**1D. Logout / recovery**
`POST /api/v1/auth/logout`; password-reset and optional email/phone verification endpoints with abuse protection. Clarify if guest checkout is allowed.

**1E. Developer must provide (no secrets in GitHub):**
1. Odoo version/edition and whether `res.partner` and portal `res.users` creation is supported for website customers.
2. Staging base URL (HTTPS), exact route/method/content type, auth/session/cookie model.
3. Working sanitized request/response for success, duplicate email, invalid input, unverified email, invalid credentials, expired session and rate limit.
4. The field mapping `customer_id ↔ res.partner`, `user_id ↔ res.users`, customer market SA/EG and verification policy.
5. OpenAPI/Swagger or Postman collection and sandbox accounts shared securely.
6. Security design: password hashing managed by Odoo auth, CSRF, rate limit, consent, email verification, account enumeration protection and role restrictions.
7. Whether identity is a dedicated API or Odoo portal integration; any CORS restrictions, authorization and cookie domain settings.

## Frontend acceptance gate for step 1
- [ ] Arabic/English registration/login forms work against staging API.
- [ ] No mock login is accepted as a real Odoo account.
- [ ] Successful auth returns an authenticated session and verified profile; duplicate email/errors are handled.
- [ ] Passwords never stored on client or in logs; secrets never committed.
- [ ] Registration remains disabled in production if API is missing or unavailable.
- [ ] Logout invalidates session and prevents viewing another customer's orders.
- [ ] Mobile accessibility and error states are tested.

## After step 1
Do not advance to a *real* cart checkout until authenticated Odoo customer identity is verified and step 2/3/4 product data contracts are available. Work on UI staging and simulation can continue without those APIs.

**Existing GitHub PR:** https://github.com/HassanGoda/autogate-storefront/pull/10
**Backend blockers:** https://github.com/HassanGoda/autogate-storefront/issues/11
