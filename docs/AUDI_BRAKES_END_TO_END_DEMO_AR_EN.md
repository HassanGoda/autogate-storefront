# Audi A8 brake demonstration: full purchase to delivery / تجربة رحلة العميل الكاملة

This scenario is a **self-contained browser-only demonstration**, added to the existing AutoGate RedParts routes without changing menus, page layouts, or connecting to Odoo payment/order services.

## Entry / البداية
- Start from Odoo search results via the bilingual button "تجربة شراء فرامل Audi A8 حتى التسليم".
- Or open `/ar/cart?demo=audi-brakes` / `/cart?demo=audi-brakes`.
- After simulated checkout confirmation, transition to `/track-order?demo=audi-brakes`.

## Stages / المراحل العشر
1. Audi A8 (2023) selected in **demonstration only** — no VIN verification.
2. Illustrative brake part reference `0000212`; 50 SAR demo price, **not a verified Audi fitment or confirmed Odoo price**.
3. Shopping cart quantities 1 to 5; illustrative subtotal.
4. Saudi Arabia or Egypt + city selection with no personal address. Egypt final EGP prices remain unavailable pending an authoritative Odoo quote.
5. Method choice based on market; explicit consent checkbox for zero-charge demo. No card entry or processor session.
6. Explicit simulated checkout confirmation: `DEMO-AUDI-0000212` is *not* a real order ID.
7. Simulated picking/packing.
8. Simulated shipping.
9. Simulated out-for-delivery.
10. Simulated delivered.

## Technical constraints
- Only `sessionStorage` with bounded non-sensitive state (stage, selected country/city, method, quantity and demo acknowledgment).
- No gateway, Odoo, carrier, storage backend, invoice, webhook or real account touched.
- State advances **only when tester clicks the next stage**; never fakes real delivery events.
- Every screen is marked **TEST ONLY**, and shipping/order stages are explicitly described as simulated.
- Existing production checkout remains fail-closed.
- The selected part, price and fitment for this example are placeholders; do not silently promote them to commercial SKUs.

## Verification checklist
- [ ] Arabic and English entry works from search results.
- [ ] Step 0→2 can advance and update quantity; calculations are illustrative.
- [ ] Step 3 requires market and city; no personal data captured.
- [ ] Step 4 requires payment option plus no-charge acknowledgement.
- [ ] Step 5 clearly says no Odoo order or money charge.
- [ ] Next goes to tracking page; stages 6→9 advance manually.
- [ ] Reopening in same tab restores demonstration; completed demo can reset.
- [ ] No real orders/payments/shipments appear in backend.
- [ ] Vercel build and TypeScript checks pass; mobile responsive.
