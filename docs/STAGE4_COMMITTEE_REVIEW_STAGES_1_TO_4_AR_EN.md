# AutoGate — Stage 4 implementation and Stage 1–4 committee review
Date: 2026-12-08 · Branch: `main` · Status: frontend review workflow implemented; actual order/shipping integrations NOT approved.

## Committee (virtual review roles, not hired people)
1. Enterprise Architecture / Governance chair — consistency with RedParts template, end-to-end customer journey and staged API release
2. Odoo Integration Lead — JSON-RPC schema, customer session, catalogue, part data, missing stock/address/shipment/order APIs
3. Customer Experience and Arabic/English UI Lead — user entry, mandatory address fields, shipping preferences, clear unconfirmed status, Arabic RTL + English
4. QA and Test Lead — build validation, add/update/delete, validation tests, browser acceptance and regression
5. Security and Saudi E-Commerce Compliance Lead — privacy of customer address, no fake stock or charges, session handling, HTTPS, tax and delivery disclosures

## Stage 1 — Register / login / Odoo customer session
- Existing real customer registration: `src/components/account/CustomerRegistration.tsx` -> `/api/customer/register`.
- Login via `/api/customer/login`; session via `/api/customer/session`; verification uses Odoo orders endpoint.
- Previously tested in customer screenshots. Production availability and stability must be rechecked. No passwords persist in checkout.
- Stage 4 may display the authenticated name but does not assume phone/email/address are available; requires the user's own entries.

## Stage 2 — Search and actual product details
- Search page Odoo results, product ID, code, price and known vehicle year/make/model fields.
- `/odoo-parts/[id]` loads matching item from Odoo catalogue API. Screenshot: SKU 0000212 price SAR 50 and Audi A8 2022–24 shown.
- BLOCKER: Odoo API still returns unfiltered total 11,259 when query is supplied. `ODOO_PARTS_FILTERS_ENABLED` remains off pending backend search.
- BLOCKER: genuine sellable `available_qty` missing, exact fitment for alternatives unverified.

## Stage 3 — Real Odoo part browser-only review basket
- `src/services/commerce/odooCart.ts`: localStorage, IDs and original Odoo prices; does not reserve stock.
- `/cart`: add, edit quantity, remove, clear empty state, price subtotal and header quantity.
- User verified 0000212 x1 = SAR 50.00, and reported successful add/remove in the actual browser.
- Automated test `scripts/test-odoo-cart.cjs` on GitHub Actions previously passed. Header avoids legacy 3.75 conversion.
- No Odoo order or charge; do not present the review basket as an actual reservation.

## Stage 4 — Checkout address/shipping/order review (this implementation)
- Preserve existing RedParts `/cart/checkout` route and structure. For the Odoo review basket only, route to `src/components/shop/OdooCheckoutReview.tsx`; legacy/demo route remains separate.
- Saudi address fields: recipient, Saudi mobile, city, district, street, building, 5-digit postal, optional additional 4-digit number, optional unit and delivery instructions.
- Address validation: Saudi mobile 05xxxxxxxx / +9665xxxxxxxx / 9665xxxxxxxx; 5-digit postal code; mandatory delivery fields.
- Shipping **preferences only**: standard, express, or branch collection (not quotes, guaranteed time slots or delivery commitment).
- Order review: Odoo actual SKU, price, number of units, preliminary item subtotal; shipping and tax final amounts shown as **pending**, never guessed.
- Session-only `sessionStorage` address review and clear-data control. Customer information is NOT sent to GitHub, Odoo, analytics, courier, email or server by this flow.
- Saving and marking as reviewed are LOCAL actions, **not** an order confirmation. Review is invalid when cart id/quantity/price changes.
- Checkout/order placement/payment buttons remain **disabled** until verified APIs and business rules exist.
- Arabic + English labels, locale-preserving navigation, Latin digits and SAR.
- Automated test `scripts/test-odoo-checkout.cjs` covers validation, save, remove, and basket fingerprint; run via `.github/workflows/odoo-cart-tests.yml`.

## Committee gate / verdict
| Stage | Gate | Outcome |
|---|---|---|
| 1 | Real customer registration, login and session | Previously exercised; regression check required |
| 2 | Actual product detail, price and vehicle data | UI tested; global search and stock not ready |
| 3 | Add/update/remove cart and consistent SAR amounts | User confirmed; automated tests available |
| 4 | Edit/validate Saudi address, choose delivery preference, review lines and amounts, session-only save | Implemented in frontend; automated and production browser verification required |
| 4 production order | Validated stock, freight, VAT, binding customer account, Odoo sale order, payment | **BLOCKED**: backend integration required |

## Acceptance test on website (NO real credentials/addresses in chat)
1. Register/login as an authorized test customer in `/ar/account/login`; verify signed-in name; don't use an actual private password in shared documentation.
2. Search `212` Audi A8 2023, open Odoo record `/ar/odoo-parts/24318?page=1`.
3. Add 0000212 quantity 1 to review basket, see SAR 50.00 in cart and header; change quantity to 2 and see SAR 100.00; delete and see 0.
4. Re-add quantity 1. From `/ar/cart` choose **التالي: مراجعة العنوان والشحن** -> `/ar/cart/checkout`.
5. Enter ONLY synthetic test address data supplied by authorized tester; validate blank/malformed mobile, postal and required address values.
6. Select standard or express and verify **no rates or promised time**. Confirm address review, reload and check draft persists in the tab; clear draft and verify it clears.
7. Change quantity in cart and return; previous approval must be invalidated. No order, payment, Odoo stock deduction, email or real shipment should be created.
8. Repeat in English `/cart/checkout` and Arabic RTL, including mobile widths; use English 0–9 digits.
9. Check Vercel build and GitHub Actions success for latest source SHA.

## Required from project sponsor
- Provide explicit business acceptance criteria: shipping or pickup operating model, supported Saudi cities, branches and delivery partners, whether express is offered.
- Confirm Odoo pricing is tax-inclusive or tax-exclusive (VAT 15% applicability and calculation policy), freight quotation policy and final total presentation.
- Provide only API contracts or sanitized Postman examples for real `available_qty`, customer address create/update/read, shipping quote/options, stock revalidation, cart/quote and sales order (and later payment status, shipment).
- Confirm warehouse selection and reserved-stock subtraction; stage-4 checkout should never create a real sale without explicit final approval and user action.
- Provide actual address/customer details directly in the authorized test website, NOT in ChatGPT conversation or repository.

## Gate condition
**Do not** enable actual checkout, order submission, courier calls, or payment while contracts and security/privacy/fulfillment responsibilities remain unverified.

## Approved fulfillment policy — 2026-12-08
The project owner approved nationwide Saudi coverage and **exactly two fulfillment modes** for this stage: (1) customer pickup from the nearest eligible stocked branch, (2) delivery operated directly by AutoGate. No third-party courier and no separate express option at this stage. The closest branch cannot be promised until the branch registry provides IDs, addresses, coordinates, service areas, opening hours, and branch-level sellable quantity. AutoGate fleet serviceability, fees and time estimates also require verified operating data. UI is preference-only, no fake assigned branch, no invented freight.

## Updated owner-approved delivery options — 2026-12-08
Final delivery options shown during Stage 4 review: (1) nearest eligible branch pickup, (2) AutoGate's own delivery fleet, or one of three intermediary couriers: (3) Saudi Post/SPL, (4) SMSA Express, (5) Aramex. Third-party courier names are selectable review preferences, not evidence of active commercial contracts, API integration, prices, availability or shipment bookings. Do not quote a fee or ETA without connected verified data. Exact branch selection requires real locations and stock.
