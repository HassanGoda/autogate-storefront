# AutoGate — Hassan Goda Complete Twelve-Step Audi Brake Demo
**Type:** Browser-only UI simulation (NOT a real Odoo order, PSP transaction, warehouse move, carrier shipment or tax invoice).  
**Date:** 2026-12-05 | **Languages:** Arabic / English | **Entry:** `/ar/cart?demo=audi-brakes` or `/en/cart?demo=audi-brakes`.

## Overview / نظرة عامة
The demo uses project-owner supplied **Hassan Goda** display name and the specified display-only email. All additional customer information is synthetic; no password/phone/address/OTP message is collected, no account is created, and the email is **not** transmitted or stored in browser session. Because the repository is publicly viewable, do not reuse this sample as a production account.

The journey is **12 business stages**. The first stage is the registration/OTP demo gate and the following 11 are the `stages` of the React component:

| # | Customer stage | Local browser mock value | Real integration required later |
|---|---|---|---|
| 1 | Register or demo sign in | display name; email; fake OTP 123456 | Odoo customer auth/verification APIs |
| 2 | Country and currency | SA/SAR or EG/EGP | market/pricelist/merchant capabilities |
| 3 | Select vehicle | Audi A8 2023; illustrative V6 or V8 selection | vehicle catalog, VIN, licensed fitment |
| 4 | Select brake part | DEMO-BRAKE-A8-2023; reference 0000212 | verified Odoo product/variant ID, genuine image and OEM fitment |
| 5 | Cart and stock | qty 1–5, test stock=12 | stock availability and cart validation |
| 6 | Delivery address/service | selected test city, fictional Test Street, standard/express | address validation, carriers, coverage |
| 7 | Quote and payment selection | fictional SA 50 SAR / EG 350 EGP per unit; fictional tax/freight; market payment method | authoritative tax/pricelist/quote and PSP sandbox |
| 8 | Demo order confirmation | DEMO-AUDI-0000212, no charge | idempotent Odoo order and provider-verified payment |
| 9 | Demo warehouse processing | DEMO-WH-01, DEMO-PICK-001, virtual reservation | stock picking, reservations, packing, validated moves |
| 10 | Demo shipment | AutoGate Test Courier SA/EG; DEMO-TRACK-A8-0000212 | actual carrier booking/label/dispatch and tracking |
| 11 | Demo out for delivery | fictional courier heading to selected city | carrier signed status event |
| 12 | Demo delivered, invoice and return | DEMO-INV-A8-0000212; optional test return checkbox | proof of delivery, Odoo invoice, return/refund APIs |

## Mock quote rules / التسعير التجريبي
- Saudi price **50 SAR / unit**, Egyptian price **350 EGP / unit**, independent fictional fixtures, **NOT a live exchange rate**.
- Mock base shipping **20 SAR** or **55 EGP**, plus fictional express surcharge **15 SAR** or **25 EGP**.
- Mock tax calculation **15% SA** or **14% EG** solely for front-end arithmetic testing; tax rates and their applicability are not sourced from Odoo and must never be used as legal or real commercial quotations.
- Mock stock=12; adding 1–5 units cannot alter Odoo inventory.
- Demo address does not contain any real private contact details.
- All fake references begin with `DEMO-`. No real carrier tracking link exists.

## Workflow gates / ضوابط الانتقال
- Step 1: simulated identity registration requires test consent and entering publicly disclosed fake OTP, then demo activation; alternative existing-customer demo is explicit.
- Step 3: choose one illustrative engine; show **compatibility unverified**.
- Step 5: cart quantity within 1–5 (mock stock 12), no external stock mutation.
- Step 6: choose demo city; changing market clears incompatible city and payment.
- Step 7: choose market method, explicitly acknowledge no-charge scenario; no card fields, gateway sessions or PSP requests.
- Step 8: display only a fake order number. Navigate to existing `/track-order?demo=audi-brakes` after confirmation.
- Steps 9–12: manually advance through virtual warehouse, carrier and delivery; never pass as real events.
- Step 12: optionally toggle fictional return request; no Odoo RMA or refund generated.
- Back action allows review; reset clears demo session. All state stored in `sessionStorage` under versioned mock key; no personal details or secrets stored.

## Proposed later API swap map
| Frontend stage | Required secure backend |
|---|---|
| Registration/login | `/api/v1/auth/register`, `verify`, `login`, `me`, `logout` |
| Market | `/api/v1/commerce/markets`, country capabilities |
| Vehicle | make/model/year/engine + VIN/fitment |
| Part | existing `POST /api/v1/products/parts`, product details/variant ID |
| Cart | `POST /api/v1/commerce/cart/validate` |
| Address | customer address CRUD + delivery coverage |
| Quote | `POST /api/v1/commerce/checkout/quote` and shipping rates |
| Payment | sessions + signed provider webhooks, official sandbox |
| Sale | idempotent Odoo sale order create/status |
| Inventory | reservation, picking, validated stock movements |
| Carrier | shipping booking, tracking ID and verified callbacks |
| Delivery/invoice/return | order status history, PDF invoice/credit note, returns |

**Paths are proposals only**; developer must provide exact working staging contract and schemas. Do not reuse fake UI fields/identifiers in real Odoo records.

## Manual QA checklist
1. Open both AR and EN demo routes; registration starts with sample read-only identity, no real login.
2. Wrong OTP fails; `123456` permits demo registration, selecting B2C/B2B and SA/EG.
3. Country selection changes currency and clears incompatible city/payment selections.
4. Audi A8 2023 requires selecting illustrative engine, fitment remains clearly unverified.
5. Brake product shows fake reference and stock; subtotal updates for quantity.
6. SA vs EG show distinct fake prices; no SAR→EGP conversion.
7. Select a city and shipping service, view invented address without collecting actual personal details.
8. Select market payment method and consent; quote amounts update; no real card input or request.
9. Successful mock checkout shows only `DEMO-AUDI-0000212`, not a paid Odoo order.
10. Follow tracking: fictitious picking, reserved count, fake carrier tracking, out-for-delivery event, delivery.
11. Final simulated invoice reference, mock total, return test checkbox and reset work.
12. Verify no new Odoo order/payment/stock move, carrier booking, real email/SMS or invoice.
13. Manual mobile RTL/LTR/keyboard/screen reader and Vercel Preview regression checks before merge.

**Launch gate:** demo pass is not live checkout acceptance. Real API integration must be staged, security-reviewed and separately tested before any production enablement.
