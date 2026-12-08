# AutoGate — Odoo automatic customer recognition / التعرف التلقائي على العميل
Date: 2026-12-08

## Behavior
- On every initial storefront load, `OdooAuthProvider` requests `GET /api/customer/session` with same-origin credentials.
- The backend validates the HttpOnly Odoo session by calling Odoo `/api/v1/orders`. Only valid sessions result in a displayed customer name.
- Successful login returns an opaque session cookie and a separate signed, display-only identity cookie bound to that session. Both are HttpOnly, Secure, SameSite=Strict.
- After successful registration the storefront authenticates through `/api/customer/login`; creating a user alone does not grant authentication.
- On login/logout, the global header refreshes identity. On page revisit and visibility change, the session is checked again.
- Existing authenticated users without the signed identity cookie may see the generic customer label until their next login.
- No anonymous visitor is automatically created as a customer; the user must consent and register, or authenticate.
- The customer menu now uses the Odoo session rather than the legacy mock sign-in form.

## Acceptance checklist
1. New browser / incognito: show login/register, never show a fabricated name.
2. Register with operator-entered information: real Odoo create -> verified Odoo login -> show exact returned name in desktop header.
3. Navigate home, catalog, cart: name remains consistent without new login.
4. Reload page: verified name returns when session still valid.
5. Open second tab: verified name returns when session still valid.
6. Log out: name disappears, both cookies cleared, header returns to guest.
7. Expired Odoo session: API returns 401, identity hidden and cleared.
8. Odoo unavailable: no false authenticated state; surface backend issue, do not reveal credentials.
9. Arabic and English, desktop and mobile account entry points.
10. Check browser cookie flags, CSP, HTTPS and CSRF; no user identities in URLs or web storage.

## Security and future HTTPS
- HTTP from AutoGate server to Odoo is still temporary and transmits password/session material without TLS. **Not suitable for public launch.**
- Replace `ODOO_API_BASE_URL` with HTTPS, remove `ODOO_ALLOW_INSECURE_TEST_HTTP`, confirm certificate and disable fallback.
- For production, enable rate limiting on registration/login and consider OTP/email verification and explicit Remember me with controlled policy.
- Sessions expire after max 8 hours according to the current cookie; persistent remember-me across expiration would require a backend-supported refresh token, not an unverified local name.
- Validate a clean production build and real Odoo responses before declaring acceptance.
