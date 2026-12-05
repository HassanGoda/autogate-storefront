# AutoGate Commerce Phase 1 — Safety-First Implementation / المرحلة الأولى للتجارة الإلكترونية

## Scope verified in this branch / المنفذ
- Odoo-backed search results include a bilingual **Add to review list** action when a nonempty `default_code` is present and price is numeric. **This is not a purchase, reservation, quote, or stock confirmation.**
- The existing `/cart` route presents the selected Odoo parts in a session-only review list with editable quantities (1–20), remove action, indicative subtotal and explicit warnings. No new storefront page, menu, or red-parts structural layout is introduced.
- The list is **separate from Redux's fake/demo cart**. There is no API write, customer PII collection, stock reservation, or charge. Client-side prices are never authoritative.
- `FakeShopApi.checkout` now rejects all demo order requests and the checkout submit button is disabled. This deliberately prevents false order-confirmation screens.
- Cart review is limited to 30 lines, has simple input validation, and is stored in sessionStorage. It can be cleared when the browser session ends.

## Technical risks / المخاطر المتبقية
1. **NO ODOO PRODUCT ID**: the current `/api/v1/products/parts` response exposes `default_code` (sometimes false), names, list_price, part_model and image_url, but not a unique `product_id`. `default_code` alone cannot safely identify a saleable variant. Review list deduplication by part number is **temporary** and must not feed a commercial order.
2. **NO LIVE STOCK/SALE STATUS**: there is no validated `qty_available`, `free_qty`, `sale_ok`, pricing policy, tax, warehouse or lead time in the API.
3. **NO BACKEND CHECKOUT**: order creation, payment session/webhook, shipping quote, invoice and tracking APIs have not been supplied. The storefront cannot and must not fake success.
4. Search is still limited to each loaded Odoo product page; full inventory search needs server-side filters and matching totals.
5. The original template cart and card components still exist for demo categories and must be migrated/retired before production.
6. Odoo makes/model fitment, especially engine and VIN, remains unverified where the backend lacks detail.

## Required Odoo contracts — proposals, NOT existing endpoints / الواجهات المطلوبة
### GET product details
`GET /api/v1/commerce/products/{product_id}`
Response: `{product_id, variant_id, default_code, name:{name_ar,name_en}, price:{unit_amount,currency,tax_included}, availability:{sale_ok,free_qty,warehouse_id}, fitment:{status,source}, images:[]}`.

### POST cart revalidation / إعادة تسعير السلة
`POST /api/v1/commerce/cart/validate`
Request: `{items:[{product_id,variant_id,quantity}], buyer_type:"b2c", currency:"SAR"}`
Response: authoritative line unit pricing, discounts, taxes, stock availability, errors, `quote_id`, quote expiry, total.

### POST checkout quote
`POST /api/v1/commerce/checkout/quote`
Request: `{quote_id, shipping_address, shipping_method}`; response: verified shipping, taxes, grand total, expiry.

### POST order
`POST /api/v1/commerce/orders`, authenticated and Idempotency-Key header. Create draft `sale.order` and reserve/verify stock using Odoo-side logic; returns opaque order reference, status and payment eligibility. Never take a browser-computed amount as the final amount.

### POST payment session and backend webhook
Server-only provider keys, provider-side session or token; verify webhook signature, amount, currency and order mapping. Handle retries exactly once. Separate payment and fulfilment state.

### GET status
`GET /api/v1/commerce/orders/{reference}` with strict access controls; carrier and invoice details only for owner/authorized user.

## E2E acceptance gates / معايير القبول
| Gate | Check | Expected |
|---|---|---|
| 1 | Audi A8 2023 -> product 0000212 | Real Odoo item shown if still returned on page 1 |
| 2 | Add part -> /cart | Review list item present; no fake checkout |
| 3 | Quantity 2, remove | Consistent indicative subtotal and list |
| 4 | Part without `default_code` | Cannot add to review |
| 5 | Reload /cart same tab | Review retained for current session |
| 6 | Open checkout URL with demo items | Submission disabled and mock API rejects checkout |
| 7 | Network error Odoo | No fabricated product/order confirmation |
| 8 | Arabic / English mobile | Correct labels, direction, accessible controls |
| 9 | Commercial launch | BLOCKED until product IDs, availability, quote/order/payment APIs, security QA and end-to-end sandbox tests pass |

## Specialist committee / لجنة المراجعة
- Customer journey & UX: clear review/checkout states; no false confidence.
- Odoo functional: product/variant ID, pricing, tax, warehouses, sale.order, delivery and invoice.
- Solution architecture: consistent cart contracts, API gateway, error handling.
- Payment & finance: provider certification, webhook validation, refund/reconciliation.
- Cybersecurity: authorization, anti-tamper, anti-replay, least privilege, no secrets in browser.
- QA & operations: E2E test matrix in staging and rollback / monitoring.

## GitHub/Vercel operating rules / قواعد النشر
- PR review + TypeScript/Vercel preview build before merge.
- Test preview in AR and EN, desktop and mobile; do not use production payments for testing.
- Merge to `main` only after checks are green and product owner accepts that this is **review-only, not live commerce**.
- No commercial checkout is enabled by this branch.
