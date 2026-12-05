# AutoGate — 12-Step Customer Journey and Odoo API Requirements (English)
**Document version:** 1.0 | **Date:** 5 December 2026 | **Audience:** Odoo backend developer and AutoGate frontend delivery team
**Scope:** New customer registration to real Audi brake order and delivery, including SA/EG markets, with safe demo and staged activation.

## End-to-end map
| # | Stage | Primary technical gate |
|---|---|---|
| 1 | Customer registration and sign-in | POST /api/v1/auth/register |
| 2 | Choose country and currency | GET /api/v1/commerce/markets |
| 3 | Select Audi vehicle | GET /api/v1/vehicles/makes |
| 4 | Find and validate brake part | Existing POST /api/v1/products/parts (inspect schema) |
| 5 | Stock validation and shopping cart | GET /api/v1/inventory/availability?product_id=... |
| 6 | Customer delivery address | GET/POST /api/v1/customers/addresses |
| 7 | Final quote: prices, tax and shipping | POST /api/v1/commerce/checkout/quote |
| 8 | Sandbox payment | GET /api/v1/payments/methods |
| 9 | Create and confirm Odoo sales order | POST /api/v1/commerce/orders |
| 10 | Reserve stock and process warehouse | Odoo stock availability/reservation/picking/pack/delivery validation via server service or native Odoo workflow. |
| 11 | Book carrier shipment and dispatch | POST /api/v1/shipping/shipments |
| 12 | Track final delivery, invoice and after-sales | GET /api/v1/commerce/orders/{reference}/status |

## Step 1 — Customer registration and sign-in
**Customer action:** New buyer selects Create Account or Sign In, B2C/B2B and SA/EG, enters legal details in the genuine secured service, verifies email/mobile OTP, signs in.

**Frontend scope:** Existing account page is fake-backed and must stay disabled until real Odoo auth. Audi demo provides read-only fictional details and illustrative OTP 123456 (never for production). Show consent, validation, error, verified-session state and recovery.

**Required APIs (proposed):** POST /api/v1/auth/register; POST /api/v1/auth/verify; POST /api/v1/auth/resend; POST /api/v1/auth/login; GET /api/v1/auth/me; POST /api/v1/auth/logout; password reset flow.

**Request fields / input:** name, email, phone if agreed, password over HTTPS, country, language, B2C/B2B, consent, verification token.

**Response / output:** opaque session cookie; authorized Odoo res.partner and res.users identifiers; verified status; expiry; safe errors.

**What we need from Odoo developer:** Odoo edition/version, staging domain, exact endpoints, portal identity and B2B approval logic, CSRF/CORS/cookie/session, OTP provider, sanitized examples.

**Acceptance tests and exceptions:** Duplicate email, weak password, OTP expired/incorrect, 401, 429, cookie logout, no PII logged; no wholesale privileges before B2B approval.

**State:** API integration pending until verified with staging. Existing demos are never production transactions.

## Step 2 — Choose country and currency
**Customer action:** Customer selects Saudi Arabia (SAR) or Egypt (EGP); sees matching market without false currency conversion.

**Frontend scope:** Market selector persists preference, updates payment and delivery labels; invalid country or unavailable price must block final checkout.

**Required APIs (proposed):** GET /api/v1/commerce/markets; GET /api/v1/commerce/markets/{country}/capabilities (proposed).

**Request fields / input:** country SA/EG, account segment, delivery country.

**Response / output:** currency, merchant entity, fiscal position/pricelist, available payment and shipping capability flags.

**What we need from Odoo developer:** Who sells legally in Egypt? SA cross-border or Egyptian entity; approved pricelists, warehouse and tax map.

**Acceptance tests and exceptions:** SA/SAR and EG/EGP correct; no SAR price presented as EGP, unavailable market produces explicit reason.

**State:** API integration pending until verified with staging. Existing demos are never production transactions.

## Step 3 — Select Audi vehicle
**Customer action:** Pick make Audi, model A8, year 2023, engine and trim; optionally VIN.

**Frontend scope:** Existing car finder with make logo and AR/EN names; keep theme hierarchy and show unknown engine/fitment states.

**Required APIs (proposed):** GET /api/v1/vehicles/makes; /models; /years; /engines; /trims; POST /api/v1/vehicles/vin/resolve (if licensed).

**Request fields / input:** make_id, model_id, year, engine_id, trim_id, optionally VIN.

**Response / output:** canonical vehicle ID, localized labels, engine/trim, source/confidence and compatibility coverage.

**What we need from Odoo developer:** Actual source for TecDoc or licensed compatibility; vehicle catalog coverage and Audi A8 2023 sample response.

**Acceptance tests and exceptions:** Chain filters correctly, invalid make/model rejected, VIN failure states safe, RTL/EN names consistent.

**State:** API integration pending until verified with staging. Existing demos are never production transactions.

## Step 4 — Find and validate brake part
**Customer action:** Search brake parts for the selected Audi A8; open actual item photo, fitment and OEM reference.

**Frontend scope:** Real product card uses Odoo ID, genuine image, availability indicator, verified match or clear 'unverified' disclaimer.

**Required APIs (proposed):** Existing POST /api/v1/products/parts (inspect schema); GET /api/v1/products/{product_id} and compatibility lookup (proposed).

**Request fields / input:** vehicle ID, selected filters, search text/part number, page/limit.

**Response / output:** product_id, variant_id, default_code, OEM, brand, bilingual names, image, fitment source, currency and priced value.

**What we need from Odoo developer:** Real Audi test product with Odoo product/variant ID, image, source-validated fitment. Do NOT assume sample 0000212 fits.

**Acceptance tests and exceptions:** No duplicate SKU used as primary ID; correct fitment; no placeholder image; pagination and no-result cases.

**State:** API integration pending until verified with staging. Existing demos are never production transactions.

## Step 5 — Stock validation and shopping cart
**Customer action:** Choose quantity of brake part and add it to basket; edit/remove before checkout.

**Frontend scope:** Use real Odoo item ID; cart state is local until validated. Show quantity and server availability but no fake order.

**Required APIs (proposed):** GET /api/v1/inventory/availability?product_id=...; POST /api/v1/commerce/cart/validate.

**Request fields / input:** product_id/variant_id, quantity, market, buyer segment and warehouse routing hints.

**Response / output:** sellable qty, reserved qty as permitted, price, quote reference, expiry, stock shortage/backorder rules.

**What we need from Odoo developer:** Stock source, warehouse locations and reservation policy; product ID plus qty in response.

**Acceptance tests and exceptions:** Insufficient stock, concurrent buyers, min/max qty, changed price, tampering and expired quote.

**State:** API integration pending until verified with staging. Existing demos are never production transactions.

## Step 6 — Customer delivery address
**Customer action:** Customer enters receiver details and selects delivery city/address, or an authorized saved address.

**Frontend scope:** Validated SA/EG address form; display country-required fields and eligible service areas; do not ask for unnecessary information.

**Required APIs (proposed):** GET/POST /api/v1/customers/addresses; POST /api/v1/shipping/validate-address.

**Request fields / input:** authenticated partner, recipient name/phone, country, city, street/district, postal and other required fields.

**Response / output:** address_id, normalized address, validation errors, coverage confirmation.

**What we need from Odoo developer:** Required address format, SA national address fields if applicable, Egypt coverage rules, guest checkout policy.

**Acceptance tests and exceptions:** Country swap invalidates old quote; unauthorized address retrieval blocked, missing fields and unsupported city handled.

**State:** API integration pending until verified with staging. Existing demos are never production transactions.

## Step 7 — Final quote: prices, tax and shipping
**Customer action:** Review item total, discount, tax, shipping service and final grand total in correct currency.

**Frontend scope:** Render only signed/approved server quote with expiry; show shipping time only if carrier provides a reliable estimate.

**Required APIs (proposed):** POST /api/v1/commerce/checkout/quote; GET /api/v1/shipping/rates.

**Request fields / input:** validated cart, delivery address ID, market, customer type, service selection.

**Response / output:** quote_id, currency, line prices, tax breakdown, discount, freight, grand_total, delivery methods, expiry.

**What we need from Odoo developer:** Approved price lists, taxes and carriers for SA/EG, B2B price policy, shipping tariff and quote TTL.

**Acceptance tests and exceptions:** No cart-authoritative prices, no client-side FX, expired quote forces refresh, tax and freight precision.

**State:** API integration pending until verified with staging. Existing demos are never production transactions.

## Step 8 — Sandbox payment
**Customer action:** Choose market-specific payment method and complete a gateway sandbox checkout with explicit TEST MODE.

**Frontend scope:** Geidea/Paymob candidates in both countries, Fawry and Egyptian local methods as enabled; no card details stored in frontend.

**Required APIs (proposed):** GET /api/v1/payments/methods; POST /api/v1/payments/sessions; POST /api/v1/payments/webhook; GET /api/v1/payments/{payment_id}/status.

**Request fields / input:** quote_id, amount and currency verified server-side, Odoo reference, chosen enabled gateway/method, idempotency key.

**Response / output:** opaque redirect/session reference, verified succeeded/pending/failed state, provider transaction ID.

**What we need from Odoo developer:** Contracted merchant account and test credentials via secret manager, webhook signatures, refund capability, eligible methods for each country.

**Acceptance tests and exceptions:** Success, failure, callback replay, amount/currency mismatch, no duplicate charge; live checkout disabled.

**State:** API integration pending until verified with staging. Existing demos are never production transactions.

## Step 9 — Create and confirm Odoo sales order
**Customer action:** Receive order confirmation and reference only when Odoo authoritatively confirms the agreed payment/collection policy.

**Frontend scope:** Display genuine order reference or pending status, never a fake paid order; direct to My Orders.

**Required APIs (proposed):** POST /api/v1/commerce/orders; GET /api/v1/commerce/orders/{reference}; order status events.

**Request fields / input:** authenticated customer, quote_id, approved delivery, verified payment reference/status, idempotency key.

**Response / output:** sale_order_id, order_reference, Odoo order state, line IDs, amounts, timestamps and errors.

**What we need from Odoo developer:** sale.order model, ordering/payment sequence, unique external reference and idempotency behavior.

**Acceptance tests and exceptions:** No duplicate sales on callback retries; unpaid order not shown paid; refund/cancel semantics.

**State:** API integration pending until verified with staging. Existing demos are never production transactions.

## Step 10 — Reserve stock and process warehouse
**Customer action:** See Preparing after backend starts legitimate picking; stock is reserved and packed.

**Frontend scope:** Track verified preparing events; do not update inventory from browser.

**Required APIs (proposed):** Odoo stock availability/reservation/picking/pack/delivery validation via server service or native Odoo workflow.

**Request fields / input:** sale_order_id, warehouse_id, picking_id, product IDs, picked/packed qty, package dimensions.

**Response / output:** reservation status, picking_id, selected warehouse, validated stock move, shortage/backorder events.

**What we need from Odoo developer:** Choose two-/three-step route, warehouse map, stock_move semantics, barcodes and partial fulfillment rules.

**Acceptance tests and exceptions:** Reservation vs deduction; concurrency, cancellation unreserve, partial pick, validate once, no double deduction.

**State:** API integration pending until verified with staging. Existing demos are never production transactions.

## Step 11 — Book carrier shipment and dispatch
**Customer action:** After packing, customer gets valid tracking number and carrier name once booking succeeds.

**Frontend scope:** Show shipped only after validated dispatch; show carrier tracking link if trusted.

**Required APIs (proposed):** POST /api/v1/shipping/shipments; POST /api/v1/shipping/webhook; shipment.dispatched internal event.

**Request fields / input:** order/picking IDs, shipper/recipient, packages, weight/dimensions, value/currency, service.

**Response / output:** shipment_id, tracking_number, label URL, carrier status, verified dispatch timestamp.

**What we need from Odoo developer:** Contracted carrier(s) for SA/EG, sandbox API, package rules, idempotent webhook and label-vs-dispatch semantics.

**Acceptance tests and exceptions:** Tracking comes AFTER booking; label not equivalent to dispatch, retries and missing carrier callback safe.

**State:** API integration pending until verified with staging. Existing demos are never production transactions.

## Step 12 — Track final delivery, invoice and after-sales
**Customer action:** Customer watches Shipped → Out for Delivery → Delivered, downloads invoice, initiates authorized return/refund.

**Frontend scope:** Authenticated order-status timeline, event times, per-package tracking, accessible exceptions; optional email/SMS/WhatsApp alerts.

**Required APIs (proposed):** GET /api/v1/commerce/orders/{reference}/status; carrier webhook; GET /api/v1/invoices/{id}; returns/refunds APIs.

**Request fields / input:** authenticated order reference or scoped signed link, verified carrier event, delivery proof, approved RMA.

**Response / output:** status history, delivered_at and proof, invoice/credit note, return/refund state and notifications.

**What we need from Odoo developer:** Shipment tracking contract, fiscal invoicing (ZATCA/EG as applicable), notification provider and consent policy.

**Acceptance tests and exceptions:** No fake completion or estimated-time auto-transition; split shipment, unauthorized lookup, failed delivery, refund/return cases.

**State:** API integration pending until verified with staging. Existing demos are never production transactions.


## Cross-cutting integration rules
- Existing AutoGate RedParts structure, routes and AR/EN support must remain unchanged.
- All API names below are **proposed contracts**, NOT confirmed live endpoints. The Pakistani Odoo developer must return exact working HTTPS staging URLs, methods, JSON schemas, status/error codes and Swagger/Postman.
- Odoo is authoritative for customer/partner identity, pricing, tax, inventory, orders and accounting. Payment-provider signed webhooks determine paid status; carrier-verified events determine shipping status.
- Never use the existing browser-only Audi A8 2023 / sample brake ref `0000212` as verified real fitment, stock or selling price. The fictional `DEMO-AUDI-0000212` is not an Odoo order.
- Saudi Arabia SA/SAR and Egypt EG/EGP require separate approved price lists, taxes, legal/merchant entities, payment methods and carriers; do not synthesize Egypt prices from Saudi prices.
- Every write needs identity/authorization, server-side validation, idempotency, audit logging and staging tests. No production secrets in GitHub, frontend code or chat.
- Demo Mode is a safe UI simulation only. Official gateway/Odoo/carrier Sandbox transactions require verified test accounts; actual money, invoices, stock deduction, or shipping must remain disabled until signed acceptance.

## First hand-off: developer reply required for Step 1
Please supply the existing or proposed Odoo **register / verify OTP / login / me / logout / reset-password** API contract, Odoo version and edition, HTTPS staging URL, cookie/session/CSRF/CORS design, `res.partner` / `res.users` mapping, SA/EG and B2C/B2B policies, consent and account verification requirements, sanitized JSON examples of success and failure, Postman/OpenAPI documentation, and a secure route for test credentials. Indicate which are already running and which require development.

## Acceptance and governance
Each step is accepted only after (a) API schema agreement, (b) bilingual frontend integration without theme changes, (c) verified staging response, (d) negative/retry/security tests, and (e) documented evidence. Steps 8–12 must remain nonproduction until payment, warehouse and carrier integration checks pass. Confirm cancellation, split shipments, refunds and exceptions separately.

## Repository references
- https://github.com/HassanGoda/autogate-storefront/pull/10
- https://github.com/HassanGoda/autogate-storefront/issues/11
- https://github.com/HassanGoda/autogate-storefront/issues/12
- `docs/STEP1_CUSTOMER_REGISTRATION_AR_EN.md`
- `docs/CUSTOMER_JOURNEY_ORDER_TO_DELIVERY_AR_EN.md`
- `docs/PAYMENTS_SA_EG_AR_EN.md`
- `docs/AUDI_BRAKES_END_TO_END_DEMO_AR_EN.md`
