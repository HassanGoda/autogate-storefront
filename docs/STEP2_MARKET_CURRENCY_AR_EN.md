# AutoGate — Step 2/12: Customer Market and Currency / المرحلة الثانية: اختيار السوق والعملة
**Status:** Safe frontend demonstration implemented, actual Odoo market and approved price-list API pending. **Date:** 2026-12-05.

## Step 1 demo customer / عميل الاختبار
- Display-only test identity supplied by project owner: **Hassan Goda** and specified email (kept as fixed UI example); no real account created, no real email sent, no password or phone stored.
- Fictional fields: no actual mobile number, no real postal address, no verified Odoo customer ID, no real OTP. OTP `123456` is public and simulation-only.
- Demo state is stored in browser session without personal details. Full Odoo customer login is still blocked by Issue #12.

## Step 2 customer experience / تجربة العميل
1. After completing the test registration/login, show **Select Country and Currency** before Audi vehicle selection.
2. Choose **Saudi Arabia → SAR** or **Egypt → EGP**, with bilingual AR/EN selection.
3. Show market-specific explanation that price lists, taxes, shipping and merchant-enabled payment methods will be fetched from Odoo.
4. Changing country invalidates previously selected shipping city, payment and quote decisions in the demo.
5. For Egypt, **never display the illustrative 50 SAR brake part price as EGP**; display **Odoo EGP quote required** at cart subtotal.
6. Advancing proceeds to Audi A8 2023 vehicle choice; current checkout and shipment remain safe browser-only simulation.

## Proposed Odoo endpoints (not live)
- `GET /api/v1/commerce/markets`
- `GET /api/v1/commerce/markets/{country}/capabilities`
- Later: `POST /api/v1/commerce/checkout/quote`

### Request fields
`market: 'SA' | 'EG'`, `customer_type: 'B2C' | 'B2B'`, `customer_id` (once authenticated), delivery destination/country.

### Required response
```json
{
  "market": "EG",
  "currency": "EGP",
  "active": true,
  "price_list_id": "<server-authorized-id>",
  "merchant_entity_id": "<approved-merchant>",
  "tax_policy": "<approved-tax-policy>",
  "warehouse_ids": [],
  "enabled_payment_methods": [],
  "shipping_service_regions": [],
  "quote_required": true
}
```
All placeholders in this sample are **illustrative**, not retrieved from Odoo.

## What to request from Pakistani Odoo developer
1. Is AutoGate operating in Egypt under an Egyptian legal entity, or under a Saudi entity with approved cross-border sales?
2. Do SA and EG have separate Odoo companies, pricelists, fiscal positions, warehouses and currencies? Provide their approved IDs/relations (nonsecret).
3. Can the API return market capabilities including valid payment method list, shipping coverage, taxes, and company-specific price lists? Provide HTTPS staging URL, exact schema and sanitized SA + EG JSON examples.
4. Which customer type B2B/B2C rules differ per market?
5. How does the server handle a user changing country after cart/quote creation? Does it reject/reprice a stale quote?

## Acceptance tests / معايير القبول
- Saudi selection explicitly SAR, Egypt explicitly EGP.
- No automatic currency conversion and no final price in Egypt before Odoo EGP quote.
- Switching countries clears incompatible shipping city and payment method.
- B2C/B2B selection preserved for later pricing authorization.
- AR and EN copy works, mobile responsive, no structural RedParts changes.
- Staging APIs return a truthful unavailable/error state; frontend fails closed.
- No payment, stock or Odoo sale order is triggered by changing market.

**Next:** Once Step 2 API is validated, proceed to Step 3 vehicle selection. Until then, browser demonstration may continue without backend transactions.
