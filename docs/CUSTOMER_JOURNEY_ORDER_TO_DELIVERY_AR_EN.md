# AutoGate Customer Purchase-to-Delivery Workflow / رحلة العميل من السلة إلى التسليم

## Implemented in the storefront
Reusable `CommerceJourney.tsx` renders 7 steps in Arabic and English:
1. Cart / السلة
2. Checkout / بيانات الشراء
3. Order confirmed / تأكيد الطلب
4. Preparing / تجهيز الطلب
5. Shipped / تم الشحن
6. Out for delivery / خرج للتوصيل
7. Delivered / تم التسليم

Shown on Odoo review cart, existing legacy cart, checkout, existing order-success view and `/track-order`. No new page or menu restructuring.

### Integrity rules
- Local cart/checkout views may highlight **only their own UI stage**; they do not prove a paid order exists.
- The tracking page shows a **planned** workflow with zero verified progress until a trusted backend is wired. It does not ask customers to enter personal data into an unimplemented tracking form.
- Never advance order stages based on page visits, sessionStorage, query parameters, browser timers, or untrusted client-side claims.
- A `verifiedStage` prop is provided for future server-verified order events only. It is **not supplied by current routes**, so actual fulfillment progress is never fabricated.
- Current checkout remains blocked pending Odoo order and PSP integration; sandbox UX selection does not charge.

## Backend workflow contract (proposed, not currently implemented)
`GET /api/v1/commerce/orders/{reference}/status` (authenticated or short-lived signed token tied to a specific order, rate limited)

Example schema:
```json
{
  "order_reference": "opaque-reference",
  "market": "SA",
  "currency": "SAR",
  "status": "shipped",
  "status_verified_at": "2026-12-05T07:00:00Z",
  "history": [
    {"status":"order_confirmed","at":"2026-12-05T06:00:00Z","source":"odoo_sale_order"},
    {"status":"preparing","at":"2026-12-05T06:20:00Z","source":"odoo_stock_picking"},
    {"status":"shipped","at":"2026-12-05T07:00:00Z","source":"carrier"}
  ],
  "shipping": {
    "carrier": "approved-provider",
    "tracking_reference": "carrier-issued-ref",
    "tracking_url": null,
    "estimated_delivery_at": null,
    "delivered_at": null
  }
}
```

Server must map Odoo states and carrier status events onto the seven visible stages. **Do not infer delivered from merely reaching the delivery date.** `payment_failed`, `cancelled`, `returned`, `refund_pending`, and `refunded` are exceptional states and should be displayed separately rather than shown as progress to delivered.

## Integration sequence
1. Odoo supplies unique product and order IDs; validated prices, saleable quantities, customer address and shipping quote.
2. Sales order is generated idempotently server side and tied to verified payment outcome.
3. Stock picking/packing creates validated `preparing` event.
4. Approved carrier creates `shipped` and `out_for_delivery` events; Odoo receives callbacks or polls securely.
5. Signed/authorized delivery proof creates `delivered`.
6. Status API sends restricted events to authenticated/signed-link customer view. Do not leak customer address or payment details.

## QA acceptance / معايير الاختبار
- AR/EN: same stage order, RTL and LTR, responsive 1/2/3-column layout.
- Cart stage only at cart, checkout stage only on checkout; following steps not shown as completed.
- Tracking without backend: no fake order number, tracking status, or customer PII input.
- After backend: order confirmed/preparing/shipped/out_for_delivery/delivered mapping, timestamps and exceptions; test tampered tokens, failed payments and unknown order.
- Saudi market SAR and Egypt EGP maintained from authoritative Odoo order, not browser FX estimates.
- Production go-live requires Odoo + carrier status API and security review; Vercel build success alone does not complete E2E QA.

## Required business decisions / المطلوب من مالك المشروع
- Select carriers and warehouse dispatch rules in KSA and Egypt.
- Agree official order-status SLAs and notifications (email/SMS/WhatsApp provider, opt-in, costs).
- Provide staging Odoo order/status endpoints and carrier sandbox credentials via secret manager.
- Define cancellation/return/refund workflow and proof-of-delivery policy.
