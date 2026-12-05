# AutoGate — Native Storefront Purchase Test | تجربة الشراء داخل صفحات الموقع الأصلية
**Scope:** Hassan Goda + Audi A8 2023 fictional brake part. **TEST MODE only**: no Odoo auth, no real order, no payment, stock, freight or official tax invoice.

## العربية — طريقة العرض للمسؤولين
افتح **صفحة تسجيل العميل الأصلية**:
- https://autogate-storefront-git-feature-commerce-phase-c0e097-auto-gate.vercel.app/ar/account/login

ثم اتبع الروابط والأزرار داخل الموقع نفسه (وليس صفحة برنامج الخطوات):
1. في صفحة الحساب، استخدم بطاقة «إنشاء حساب عميل — تجربة شراء عبر صفحات الموقع»؛ تظهر بيانات العرض Hassan Goda والبريد المحدد مسبقًا.
2. اختر السعودية/الريال، وافق على وضع الاختبار، واضغط تسجيل جديد، وأدخل الرمز العلني **123456**. لا توجد رسالة بريدية أو مصادقة حقيقية.
3. اضغط **البحث عن فرامل Audi A8 2023**؛ ينتقل إلى صفحة كتالوج AutoGate الأصلية `/catalog/products` مع معيار البحث `DEMO-BRAKE-A8-2023`.
4. ستجد بطاقة قطعة اختبار مستقلة داخل نتائج البحث. التوافق مع Audi A8 غير مؤكد؛ اختر كمية واضغط **إضافة إلى السلة الأصلية**.
5. في صفحة `/cart` راجع السلة والكمية والسعر التجريبي، ثم اضغط **متابعة إتمام الشراء**.
6. في صفحة `/cart/checkout` اختر مدينة اختبارية وشحنًا وطريقة دفع تجريبية، ووافق على أن العملية ليست حقيقية.
7. اضغط **تأكيد الشراء التجريبي دون دفع**؛ تنتقل إلى صفحة تأكيد الطلب الأصلية `/cart/checkout/DEMO-STORE-AUDI-0000212`.
8. اضغط **متابعة الطلب والشحنة**؛ تنتقل إلى `/track-order?reference=DEMO-STORE-AUDI-0000212`.
9. اضغط عرض المرحلة التالية للتنقل بين التجهيز والشحن والتوصيل حتى التسليم وعرض الإيصال التجريبي وطلب إرجاع تمثيلي.

**نتيجة السعودية المتوقعة:** قطعة واحدة 50 SAR + ضريبة وهمية 7.50 SAR + شحن وهمي 20 SAR = **77.50 SAR**. لا يُعد عرض سعر أو فاتورة صالحة.

## English — Native page-by-page smoke test
Start at: https://autogate-storefront-git-feature-commerce-phase-c0e097-auto-gate.vercel.app/en/account/login
1. Use the TEST registration card on the normal account page; verify using visible fake OTP **123456**.
2. Follow the catalog/search link to the product results and select the clearly marked fictional Audi A8 2023 brake SKU.
3. Add to original `/cart`, proceed to `/cart/checkout`.
4. Select city, shipping service, simulated payment option and no-charge acknowledgment.
5. Confirm sample order on original dynamic order confirmation route, then track in `/track-order`.
6. Advance virtual warehouse/shipment events; inspect sample non-tax receipt and optional return.

**Egypt mock example:** 350 EGP item + 49 EGP invented tax + 55 EGP invented shipping = **454 EGP**, independent from SAR (no FX conversion).

## Safety / Technical rules
- The `DEMO-BRAKE-A8-2023` route match is deliberately isolated from Odoo live catalog results. Real Odoo parts remain review-only and cannot be purchased without authenticated backend integration.
- All state is stored in `sessionStorage` under a versioned test key; this is **not** authenticated login. Never use demo verification code or session data for real user authentication or production operations.
- All demo order, tracking and invoice identifiers begin with `DEMO-`. No backend writes, gateway calls, delivery bookings, financial transfers or real SMS/email occur.
- This flow reuses original storefront routes; the earlier isolated 12-stage screen remains separate for regressions.
- Staging test script: `scripts/storefront-real-pages-e2e.cjs` via CI `.github/workflows/autogate-demo-check.yml`. Validate AR desktop SA and EN mobile EG before official presentation.
- Backend API swap remains in `docs/AutoGate_Customer_Journey_12_Steps_EN.md` and `docs/AutoGate_Customer_Journey_12_Steps_AR.md`.

## Explicit acceptance
A pass means **functional navigation through real page routes with simulated data**; it does **not** mean a production-quality customer registration, verified Audi fitment, payment settlement, inventory movement or carrier fulfillment.
