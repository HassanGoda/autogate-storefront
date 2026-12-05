# AutoGate — Consolidated Odoo Backend Requirements
**Version:** 1.0 | **Date:** 5 December 2026 | **Audience:** Odoo backend development team | **Status:** Proposed specification for assessment and implementation

## Executive objective
Build the secure Odoo Enterprise backend and integration APIs for AutoGate, a B2C/B2B automotive spare-parts platform initially serving Saudi Arabia (SAR) and Egypt (EGP). The Next.js/React RedParts storefront remains structurally unchanged, bilingual Arabic/English. **Odoo is the system of record for products, compatibility, approved prices, inventory, customers, orders, accounting and fulfillment.** The carrier is the authoritative source for shipment milestones.

The complete customer journey is: **Vehicle/part search → Cart → Server quote → Delivery quote → PSP sandbox/approved payment → Odoo sale order → Inventory reservation → Picking → Packing → Dispatch validation → Carrier tracking → Delivered → Invoicing/returns.**

## 1. Current system and gap assessment
- Inspect Odoo version/edition, deployment, modules, company structure, warehouses, fiscal settings, security and existing API code.
- Existing read-only parts endpoint: `POST /api/v1/products/parts` (JSON-RPC page); may expose bilingual names, `default_code`, `list_price`, vehicle metadata and `image_url`. **Do not assume order, stock, payment or shipment APIs already exist.**
- Document current endpoint request/response samples, database models, authentication, rate limits and actual data quality.
- Produce current-state matrix: available / incomplete / missing / custom development / required approvals.

## 2. Product and vehicle catalog
Required product response: `product_id`, `variant_id`, `default_code`, OEM/reference/manufacturer part identifiers, `name_ar`, `name_en`, category, brand, image HTTPS URL, `sale_ok`, `active`, priced currency, tax policy, warehouse availability, reserved qty, source/timestamp and verified fitment. **SKU alone is not order identity.** Product images should match actual parts, not placeholders.
- Search by VIN (if licensed and validated), OEM/part number, bilingual name, make, model, year 2008–2027, engine and trim.
- Support major KSA/Egypt vehicle brands, including Chinese makes and engine variants; respect licensing for TecDoc or other catalog datasets.
- Server-side filtering, pagination, counts and clear unknown-fitment states. Never claim Audi A8 brake compatibility without evidence.

## 3. Country, currencies, tax and B2B/B2C
- SA = SAR; EG = EGP. Use verified server-side market/pricelists, fiscal positions, tax rates, shipping rules, merchant entity/account and permitted currencies.
- Do not invent FX conversions or display SAR as final EGP price.
- Retail vs wholesale price lists, customer authorization, volume tiers, credit limits, minimum quantities and trade payment terms.
- Saudi accounting/ZATCA and Egyptian electronic invoicing/receipt applicability must be reviewed by local finance/legal teams.

## 4. Cart and checkout APIs (proposed paths)
- `POST /api/v1/commerce/cart/validate`: product/variant IDs, qty, buyer segment, market; return stock decision, approved item prices, discount, tax, totals, currency, quote ID and expiry.
- `POST /api/v1/commerce/checkout/quote`: destination address/market + items; validate supported location and return available carriers, shipping cost, taxes, duties if applicable, ETA if sourced, final price and expiry.
- Customers: authorized guest/registered flow, consent, addresses, billing vs delivery, secure retrieval. Never trust frontend amounts or country alone.

## 5. Payments — SA and Egypt
**Gateway candidates for both markets:** Geidea and Paymob (merchant onboarding and contractual coverage must be verified independently for each entity/market).
- SA potential methods: mada, Visa, Mastercard, Apple Pay, STC Pay, Tabby, Tamara. Other gateway prospects: PayTabs, Tap, Moyasar, HyperPay.
- EG potential methods: Meeza, Visa, Mastercard, Vodafone Cash, Orange Cash, e& money, WE Pay, Fawry reference/outlets and valU. Other gateway prospects: FawryPay, Kashier.
- Distinguish a payment *processor/gateway* from a payment *method*. List only methods enabled in merchant-specific capabilities.
- Implement server-created payment session, signed webhook verification, exact approved amount/currency, retry/idempotency, authoritative paid/failed/pending states, refunds, reconciliation. Keep secrets server-side.
- **TEST MODE** notice on all test pages: “This payment section is currently under testing and is not available for final payment.” / “هذا القسم حاليًا تحت الاختبار وليس للدفع النهائي.”
- Two levels: safe browser-only interface simulation (no money, real order, or invoice); later real gateway SANDBOX using approved test credentials and isolated staging orders. Production charge must remain OFF until acceptance.

## 6. Orders, inventory, warehouse operations
- `POST /api/v1/commerce/orders` (proposed): server-authenticated, idempotent; create/confirm real `sale.order` under the agreed payment policy with customer, destination, lines, `product_id`, `variant_id`, qty, approved prices, tax, shipping, currency, website reference, warehouse, payment reference/status.
- Stock reservation: reserve appropriately for confirmed order, prevent oversell and race conditions; do not change `qty_available` directly from frontend.
- Distinguish **reservation** from the Odoo stock movement validation that decreases on-hand stock in the source warehouse.
- Warehouse steps: assigned picking, location/bin/scan, checked qty, shortage/damage handling, lot/serial where relevant, packing with dimensions/weight, delivery picking validation and returns.
- Partial deliveries, multi-warehouse allocation, backorders, cancellations/unreserve and return-to-stock rules are required.
- Typical illustration: on hand=10, reserve=1, available-to-promise=9 (assuming no other movements); after validated dispatch, stock leaves the source location. Sequence must respect configured Odoo route (1/2/3 steps).

## 7. Shipping and dispatch APIs
- `POST /api/v1/shipping/shipments`: only after package is prepared and shipping choice confirmed. Submit sale order/picking refs, sender warehouse, consignee contact and address, packages/dimensions/weight, declared value and currency, service, collection type and instructions.
- Carrier returns **shipment_id, tracking_number, label, actual status and estimated date (if available)**. No tracking number at initial cart/sale-order creation.
- Dispatch event `shipment.dispatched`: unique `event_id`, timestamp, source, `sale_order_id`, `picking_id`, `warehouse_id`, item IDs, SKUs, ordered/dispatched qty, validated stock-move status, carrier and tracking ID. **Label generation alone does not equal dispatch or stock deduction.**
- Carrier webhook/polling adapter: signature/authentication, replay protection, idempotency, retries, dead-letter audit and reconciliation.

## 8. Order tracking and customer notifications
- `GET /api/v1/commerce/orders/{reference}/status`: authenticated or scoped signed-link authorization; include trusted order status history, payment state, warehouse events, shipments/tracking links and timestamp, ETA only where supported, delivered proof where available.
- Customer milestones: cart → checkout → order confirmed → preparing → shipped → out for delivery → delivered. Source for each milestone must be reliable. Display exceptions separately: failed payment, cancelled, backorder, failed attempt, partial, returned and refunded.
- Multiple packages have separate tracking IDs and status histories.
- Event-driven SMS, email and WhatsApp Business where legally/contractually allowed; opt-in, secure links, no excessive personal data.

## 9. Invoicing, returns and supplier operations
- Odoo customer invoices and credit notes according to market regulations, tax reconciliation, payment settlement, finance reports and refund accounting.
- Cancellations, return merchandise authorization, item inspection, restocking/stock write-off, payment refunds and status/history.
- Multi-supplier procurement (Alkhudr Group as Supplier #1), purchase price/lead time/PO/receipt/vendor bill/replenishment and supplier KPIs.

## 10. Security and non-functional requirements
TLS; RBAC/least privilege; secure secrets; server validation; rate limiting; audit trail; structured non-PII logs; timeouts and retry policies; signed carrier/PSP webhooks; idempotent writes; backups/rollback; staging vs production isolation; monitoring; OpenAPI/Swagger and Postman collection. No PAN/CVV in platform storage. No frontend direct calls to private Odoo stock mutation endpoints.

## 11. API deliverables / proposed contracts
| Domain | Required API capability |
|---|---|
| Products | Search, fitment, details, inventory, pricing |
| Vehicles | Makes/models/years/engines/VIN verification where licensed |
| Customer | Authorized registration, profile, billing/shipping addresses |
| Cart | Validate, price, stock, quote expiry |
| Checkout | Delivery quote, tax, amount, buyer identity |
| Orders | Idempotent create, state, cancellation, history |
| Payments | Sessions, signed callbacks, status, refunds |
| Inventory | Reservation, picking, package, stock delivery validation |
| Shipping | Rates, create label/booking, status, carrier callback |
| Invoice | Invoice, credit note, tax receipt |
| Notification | Event rules, consent, retries |
| B2B / procurement | Price lists, terms, supplier receipts and POs |
| Reporting | Sales, stock, fulfillment, payment reconciliation KPIs |

All paths are **proposed**; the developer should confirm the final architecture against the deployed Odoo installation.

## 12. Audi A8 brake end-to-end acceptance scenario
Use **Audi A8 2023, example reference `0000212`**, only after Odoo verifies the exact compatible SKU/product ID; otherwise mark fitment as unverified.
1. Search vehicle/part, load actual bilingual product and authoritative stock.
2. Add qty 1, validate cart + market price (SA SAR / EG EGP).
3. Quote selected city/address, taxes, shipping and exact total.
4. Start provider SANDBOX checkout, verify signed result/webhook.
5. Create/confirm exactly one staging sale order, reserve stock once.
6. Pick, verify part/barcode and quantities, pack, create sandbox shipment.
7. Receive carrier tracking, validate appropriate Odoo delivery movement, update stock once.
8. Show shipped → out for delivery → delivered from actual test events and secure tracking API.
9. Verify invoice, payment reconciliation and bilingual UX.
10. Also test declined payment, price change, stock shortage, double callback, partial shipment, cancellation, refund and missing carrier event.
**Do not confuse the existing browser-only Audi demo with a PSP/Odoo sandbox transaction.**

## 13. Mandatory deliverables and proposed sequencing
**Phase 1:** Current-state assessment, gap matrix, authoritative catalog IDs/availability/fitment/search.
**Phase 2:** Server pricing, cart/checkout quote, order API, inventory reservation.
**Phase 3:** Merchant account onboarding and SA/EG sandbox PSP, webhooks/reconciliation.
**Phase 4:** Odoo warehouse picking/packing/dispatch and carrier booking/tracking.
**Phase 5:** Customer status and notifications, accounting and returns.
**Phase 6:** E2E QA, exception scenarios, security, operating runbook and production rollout gates.

Provide: architecture diagram; installed Odoo module inventory; exact API schemas + errors; source changes; migration scripts; staging setup; Postman/OpenAPI; test data; test reports; roles/permissions; monitoring; handover/training; deployment & rollback; estimated effort/dependencies.

## 14. Developer response required
Please reply with (1) Odoo version/edition/hosting, modules and company/warehouse structure; (2) reusable APIs and missing components; (3) solution architecture and data models; (4) prioritized milestones and effort estimates; (5) sandbox Odoo and PSP access needed via secure channel; (6) planned SA/EG tax and shipping configuration; (7) first verified Audi brake sample with real product/variant identifiers and stock; (8) open questions/risks; and (9) an end-to-end testing schedule.

**Non-negotiable:** Keep RedParts frontend structure unchanged; AR/EN only; do not claim live payments, orders, stock deductions or shipment events without verified backend processing. No secrets in GitHub issues.

## References
- Repository: https://github.com/HassanGoda/autogate-storefront
- Work in progress: https://github.com/HassanGoda/autogate-storefront/pull/10
- Backend blockers: https://github.com/HassanGoda/autogate-storefront/issues/11
- Customer journey: docs/CUSTOMER_JOURNEY_ORDER_TO_DELIVERY_AR_EN.md
- Markets/payment: docs/PAYMENTS_SA_EG_AR_EN.md
- Audi demo: docs/AUDI_BRAKES_END_TO_END_DEMO_AR_EN.md
