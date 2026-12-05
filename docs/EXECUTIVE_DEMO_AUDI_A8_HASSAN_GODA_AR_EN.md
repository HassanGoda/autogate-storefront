# AutoGate — Executive Demonstration: Audi A8 (2023) Brake Purchase
# عرض تنفيذي: رحلة شراء فرامل Audi A8 لحسن جودة
**Date / التاريخ:** 5 December 2026  
**Scope / النطاق:** 12-stage simulated checkout with fictional stock, finance and shipping data. **Not a commercial sale, not a valid receipt, and never connected to Odoo, a gateway or carrier.**

## Executive entry / فتح العرض
Preview branch demo (check build and access permissions first):
- Arabic: https://autogate-storefront-git-feature-commerce-phase1-c0e097-auto-gate.vercel.app/ar/cart?demo=audi-brakes
- English: https://autogate-storefront-git-feature-commerce-phase1-c0e097-auto-gate.vercel.app/en/cart?demo=audi-brakes

Alternative: open Cart from deployed preview, then click **Start the full purchase demo / ابدأ تجربة الشراء الكاملة الآن**. The CTA is displayed in the empty-cart state.

## Twelve-step presentation / سيناريو العرض في 12 خطوة

| # | Arabic / العربية | English | Expected on-screen evidence |
|---|---|---|---|
| 1 | إنشاء حساب تجريبي باسم حسن جودة | Demo registration for Hassan Goda | Read-only sample identity, B2C/SA/EG, test consent, demo OTP **123456**, fake activation. No email or Odoo user created |
| 2 | اختيار السوق والعملة | Market / currency | SA/SAR or EG/EGP |
| 3 | اختيار السيارة | Vehicle selection | Audi A8 (2023), choose illustrative V6 or V8, fitment unverified |
| 4 | اختيار فرامل | Brake part selection | `DEMO-BRAKE-A8-2023`, reference `0000212`; not real OEM |
| 5 | الكمية والمخزون | Cart & stock | Qty 1–5; fake stock 12, no Odoo stock change |
| 6 | عنوان الشحن | Demo address & delivery | City selected in SA/EG; fictional Test Street/DEMO-01, standard or express |
| 7 | مراجعة السعر والدفع | Mock quote/payment | Fictional unit prices/tax/freight and market method; explicit no-charge consent |
| 8 | تأكيد شراء تجريبي | Demo order confirmed | `DEMO-AUDI-0000212`, not Odoo sale or charge |
| 9 | تجهيز مستودع | Mock warehouse | `DEMO-WH-01` and `DEMO-PICK-001`, virtual reservation |
| 10 | إصدار الشحنة التجريبية | Demo shipment | Fake carrier, `DEMO-TRACK-A8-0000212` |
| 11 | خرج للتوصيل | Simulated out-for-delivery | No real courier |
| 12 | الاستلام والفاتورة والمرتجع | Delivered, receipt and returns | `DEMO-INV-A8-0000212`, printable fictitious receipt and optional mock RMA |

## Sample executive results / قيم عرض مقترحة
For **one item, standard delivery** (illustrative only):
- Saudi Arabia: 50.00 SAR item + 7.50 SAR mock tax + 20.00 SAR mock shipping = **77.50 SAR mock total**.
- Egypt: 350.00 EGP item + 49.00 EGP mock tax + 55.00 EGP mock shipping = **454.00 EGP mock total**.
- Each market has an independent invented test price, **not FX conversion**. The displayed tax rates are arithmetic fixtures only and **must not be used to issue tax documents**.
- No cash moves, no Odoo records change, no carrier shipment exists. Display banners say TEST ONLY on all pages.

## Demonstration acceptance checklist / قبول العرض
- [ ] Preview deploy successful for the latest SHA; direct Arabic and English entry loads without errors.
- [ ] Complete registration using demo OTP 123456; display Hassan Goda identity. Fake password and demo account must not be treated as real.
- [ ] Both markets work, price/currency remain consistent within the mock scenario.
- [ ] Engine selection required before proceeding; product fitment visibly unverified.
- [ ] Cart quantity updates subtotal; city selection required.
- [ ] Changing market resets stale city, payment method and acknowledgment.
- [ ] Test checkout requires method choice and no-charge consent; fake reference shown.
- [ ] Transition to tracking page works with same session, fictional picking/carrier statuses advance manually.
- [ ] Receipt totals match mock quote; return checkbox works; restart clears test state.
- [ ] Test on mobile and desktop in AR/EN; no fake data reaches real APIs.
- [ ] Before investor/executive presentation, obtain a browser screenshot / test run evidence; **build passing alone does not prove UI E2E tested.**

## Implementation state / حالة التنفيذ
- Source code: `src/components/shop/AudiBrakesDemo.tsx`, cart/tracking existing pages, all on PR #10.
- Staging-only UI simulation is available on branch after deployment; Odoo API production integration remains deliberately blocked.
- CI workflow `.github/workflows/autogate-demo-check.yml` checks TypeScript, localization and Next.js build.
- Backend replacements are mapped in `docs/HASSAN_GODA_COMPLETE_12_STEP_DEMO_AR_EN.md`.

**Approvals required for real go-live:** Verified compatible Odoo part & stock, secure customer auth, country-specific price/quote/tax, PSP merchant sandbox, order creation, inventory picking/dispatch, carrier webhooks, accounting and customer-data protection.
