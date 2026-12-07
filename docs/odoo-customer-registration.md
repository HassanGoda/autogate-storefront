# AutoGate — Saudi B2C customer registration (Odoo 17)

## Scope
Replaces only the legacy sign-up form inside the original `/ar/account/login` and `/en/account/login` pages. Preserves original login UI, navigation, theme and Hassan demo flow. No new storefront page.

## Postman contract
`POST /api/v1/user/create` with JSON-RPC 2.0:
```json
{
  "jsonrpc": "2.0",
  "params": {
    "name": "Hassan Goda",
    "login": "person@example.test",
    "password": "<customer-supplied-password>",
    "mobile": "+966501234567",
    "country_code": "SA",
    "lang": "ar_001"
  }
}
```
The frontend has additional confirm-password and terms checkboxes which **must not** be sent upstream. Saudi numbers are normalized into `+9665XXXXXXXX`. Email is used as the login.

## Required Vercel configuration
Set **server-only**, never NEXT_PUBLIC_:
`ODOO_API_BASE_URL=https://STAGING-ODOO-HOST/`
for the Preview environment first, then run controlled end-to-end QA. Never commit API credentials, sessions, passwords, or production customer data. Until configured, server returns HTTP 503 `unavailable`, and no Odoo customer is created.

## Supported outcomes
- Success (Odoo `result.status=success` with numeric `user_id` and `partner_id`) -> HTTP 201.
- Duplicate email/mobile -> HTTP 409; bilingual message.
- Unavailable host -> HTTP 503; bilingual message.
- Invalid data -> HTTP 400.
- Upstream transport/server error -> HTTP 502 without exposing internals.

## Not delivered by this API / rollout blockers
- SMS/OTP verification is not implemented (not present in Postman collection).
- Sign-in page is still the existing legacy login; Odoo login proxy integration is a **separate step**.
- No password reset or email verification API is documented.
- Abuse prevention: configure Vercel WAF rate limiting/CAPTCHA or equivalent before opening unrestricted registration.
- Replace wording for terms/privacy with links to the organization's actual published policies prior to public launch.
- Check actual Odoo `ar_001` and `en_US` language activation on staging.
- QA duplicate account, server unavailable, invalid phone/email, slow request, AR RTL and EN LTR.
- **Do not merge/deploy to production before staging acceptance and abuse controls.**

## Test URL (after preview deploy)
`/ar/account/login` — the right-hand registration card.
