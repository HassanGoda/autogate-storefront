# لجنة قبول إصدار AutoGate — تجربة حسن جودة (12 مرحلة)
**التاريخ: 2026-12-05** | **النطاق:** فرع المعاينة PR #10 فقط إلى حين القبول الفعلي.

## قرار نشر أولي
**غير معتمد للدمج في main حتى الآن.** صلاحية المشاهدة التجريبية مبنية على رابط خاص وجلسة متصفح، وليست تفويضًا آمنًا من جهة الخادم. لذلك لا يجوز نشر أزرار تجاوز API أو بيانات اختبار شخصية في تجربة الإنتاج بدون ضبط وصول حقيقي. يجب ألا يوحي اختبار السداد بأنه تحصيل فعلي.

## أعضاء لجنة المراجعة الافتراضية وأدوارها
1. **مسؤول تجربة العميل (CX/UX):** 12 مرحلة عبر صفحات الموقع الأصلية، العربية/RTL، الهاتف، وضوح التعثر ورسائل «مطلوب API» وزر الاختبار.
2. **مسؤول التجارة والدفع:** السعودية/SAR، دفع كامل إلكتروني فقط، منع النقد والتقسيط والجزئي، مطابقة السعر والضريبة والشحن، عدم إظهار إيصال كفاتورة ضريبية.
3. **مسؤول تكامل Odoo:** تسجيل العملاء، VIN، توافق المنتج، المخزون، عروض الأسعار، الطلبات، المستودع، الشحن، الفواتير والمرتجعات؛ خرائط API لكل خطوة.
4. **مسؤول الأمن والخصوصية:** عدم تخزين كلمة مرور، عدم إرسال بيانات إلى API، عدم تسرب بيانات العرض للعملاء، وعدم تمكين عميل عادي من استخدام رابط محاكاة مدفوعات؛ عدم اعتبار sessionStorage مصادقة.
5. **مسؤول QA/Release:** TypeScript، البناء، اختبار AR/EN بالمتصفح، مرور كل الخطوات، اختبار مستخدم عادي، فحص Vercel preview، ثم موافقة منفصلة للدمج الرئيسي.

## حالات القبول الحرجة
- [ ] يظهر مسار حسن جودة وبطاقات API فقط لمن يملك وصولًا تجريبيًا موثَّقًا من الخادم؛ **رابط استعلام متاح للجميع ليس حماية كافية للإنتاج**.
- [ ] لا يتغير تسجيل عميل عادي أو بحثه أو سلة التسوق أو الدفع عنده.
- [ ] كل مرحلة تشرح الخدمة المطلوبة ثم يفتح زر «الانتقال للاختبار مؤقتًا» المرحلة التالية داخل الصفحات الأصلية.
- [ ] يظهر «مطلوب» بجوار كل من الخطوات 1–12 مع قائمة حقول/أنظمة خارجية معتمدة لاحقًا.
- [ ] زر الاختبار لا ينشئ طلب Odoo أو يدفع أموالًا أو يحجز مخزونًا أو شحنة.
- [ ] تظل السعودية SAR ومبلغ السداد التجريبي 100% إلكترونيًا؛ لا نقد أو دفع جزئي.
- [ ] عند تغيير السلة/الشحن/السعر تُلغى حالة السداد الوهمي قبل تأكيد الطلب.
- [ ] ينجح اختبار البحث والفرامل والسلة والشراء والتتبع والفاتورة والمرتجعات بالعربية على صفحات الموقع.
- [ ] اختبار صلاحيات وعزل بيانات وتجربة زائر عادي مستقل، ومراجعة أمنية قبل النشر.
- [ ] اعتماد خطة تراجع (rollback) وسجل الإصدار، وعدم الدمج إلا بعد النجاح النهائي.

## نقاط API المطلوبة
1. Account auth + OTP + Odoo partner/user mapping.
2. Saudi market/currency/pricelist/corporate seller.
3. Vehicle catalog + engine + VIN.
4. Real brake part SKU + genuine imagery + licensed fitment.
5. Cart + warehouse stock availability.
6. Customer address + carrier coverage/rates.
7. Server-authoritative SAR quote + VAT + freight + expiry.
8. Contracted PSP, 3DS if applicable, signed payment webhook with exact total.
9. Idempotent Odoo sale.order after verified full payment.
10. Stock reservation, pick and pack.
11. Carrier booking, shipping label and signed tracking events.
12. Proof of delivery, tax invoice, credit notes and approved returns/refunds.

## English
**Release gate is NOT APPROVED for main.** A query-string demo and sessionStorage are not access control. Tests must prove visitor isolation and preserve production security. Separate reviewer sign-off and safe release configuration are required before merge, alongside AR/EN UI, TypeScript, build, Saudi full-prepayment and native storefront browser E2E.
