# AutoGate Saudi Storefront — Full Online Prepayment Only
## سياسة البيع السعودي: الدفع الإلكتروني لكامل المبلغ قبل تأكيد الطلب
**Date / التاريخ:** 2026-12-05
**Scope:** Saudi (SA / SAR) storefront purchase of a **fictional** Audi A8 2023 brake product, through original `/account/login`, `/catalog/products`, `/cart`, `/cart/checkout`, order success and tracking pages.

### سياسة الدفع المعتمدة للاختبار
1. **الدولة السعودية SA؛ العملة ريال سعودي SAR فقط.**
2. لا يوجد **دفع نقدي أو عند الاستلام (COD)**، أو دفع جزء من المبلغ، أو طلبات تقسيط/اشترِ الآن وادفع لاحقًا داخل الشراء السعودي.
3. وسائل الدفع الإلكتروني المعروضة للاختبار فقط: **مدى، Visa، Mastercard، Apple Pay، STC Pay**. ظهور الوسيلة لا يعني وجود عقد أو ربط تقني معها بعد.
4. المبلغ المطلوب للسداد = **قيمة القطع + الضريبة + الشحن بالكامل (100%)**. لا يمكن تأكيد الطلب دون اختيار وسيلة إلكترونية، مدينة التوصيل، الموافقة على الاختبار وإتمام **محاكاة السداد الإلكتروني لكامل المبلغ**.
5. أي تغيير في المدينة أو نوع الشحن أو وسيلة الدفع أو السلة أو السوق **يبطل محاكاة الدفع السابقة**. يجب مراجعة الإجمالي وإعادة المحاكاة.
6. اختبار رقم القطعة `DEMO-BRAKE-A8-2023` الخاص بـAudi A8 2023 لا يثبت التوافق أو وجود مخزون، ولا ينشئ `sale.order` في Odoo.
7. **لا يتم تحصيل أموال فعلية**: زر المحاكاة ليس بوابة دفع، ولا يوجد مصادقة مصرفية، ولا Webhook، ولا معاملة مالية. حالة الإيصال توضح أنها محاكاة. يجب إبقاء الدفع الإنتاجي معطلًا حتى وصول API مزود الدفع وOdoo.

### سيناريو السعودية / SAR
| البند | مبلغ تجريبي |
|---|---:|
| طقم فرامل أمامي تجريبي × 1 | 50.00 SAR |
| ضريبة حسابية وهمية (15% على قيمة القطعة في هذا المثال) | 7.50 SAR |
| شحن تجريبي عادي | 20.00 SAR |
| **مبلغ السداد الإلكتروني الكامل التجريبي** | **77.50 SAR** |
| المبلغ المدفوع نقدًا | **0.00 SAR** |
| المبلغ المدفوع جزئيًا | **0.00 SAR** |

تُحدَّد الأسعار والضرائب والشحن الحقيقي لاحقًا من Odoo والجهات المتعاقدة، وليس من هذه الأمثلة.

### Acceptance / اختبارات القبول
- [ ] رحلة من صفحة التسجيل الأصلية باسم Hassan Goda مع رمز الاختبار `123456`.
- [ ] البحث عن القطعة التجريبية عبر صفحة الكتالوج ثم إضافتها إلى سلة الموقع.
- [ ] الاختيار السعودي SAR ولا تظهر خيارات COD/cash أو التقسيط في وسائل الدفع السعودية.
- [ ] زر تأكيد الطلب **معطل قبل محاكاة السداد الإلكتروني لكامل إجمالي 77.50 SAR**.
- [ ] تحديد مدينة الرياض، الشحن العادي، وسيلة مدى، الموافقة ثم محاكاة سداد 100% يجعل زر تأكيد الطلب متاحًا.
- [ ] تغيير المدينة أو الشحن أو وسيلة الدفع يبطل المحاكاة ويعيد منع تأكيد الطلب حتى إعادة سداد كامل القيمة الاختبارية.
- [ ] الانتقال إلى صفحة تأكيد الطلب `DEMO-STORE-AUDI-0000212` يظهر أن 100% من المبلغ **تمت محاكاته فقط** وليس تحصيله.
- [ ] تتبع المستودع والشحن والتسليم والفاتورة والإرجاع ما زال اختبارًا افتراضيًا بدون أي API حقيقي.
- [ ] تنفيذ اختبار متصفح آلي على الصفحات الأصلية وفحص TypeScript وNext.js والعربية/الإنجليزية.

### What Odoo + Saudi PSP developer must supply for REAL online sale
- Odoo authenticated customer and verified part/fitment, `product.product` ID, SAR price list, VAT/fiscal position and stock availability.
- SAR checkout quote with immutable **100% grand total**, quote ID and expiry; country/merchant configuration.
- Contracted Saudi payment provider with test credentials via secret manager; actual enabled methods and **full capture, no COD, no partial authorization, no installment** policy.
- Payment session creation and **signed webhook verification of `paid` with exact SAR amount/currency**, idempotency and replay protection.
- Server-side sale order confirmation **only after verified full payment**, never trusting client status. Proper reconciliation, authorized customer dashboard and refunds/returns.
- Staging and production separation, logs/audit, 3DS where applicable, and no sensitive PSP credentials in GitHub or frontend.

**English summary:** Saudi online checkout is configured as **100% full electronic prepayment only**. Cash on delivery and partial/BNPL options are excluded. Current test is browser-based with a clear fake `paid` simulation; **real sales remain blocked** until secure PSP/Odoo integrations verify full settlement.
