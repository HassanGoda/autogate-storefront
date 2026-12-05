import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { isHassanDemoActive } from '~/services/commerce/storefrontDemo';

// A transparent handoff at the END of each stage on the original storefront pages.
// It never calls a production backend, approves a real customer or authorizes money.
const requirements: Record<number, { ar: string; en: string; apiAr: string; apiEn: string }> = {
    1: {
        ar: 'تسجيل العميل والتحقق من الهوية', en: 'Customer registration and identity verification',
        apiAr: 'واجهات Odoo: التسجيل، رمز التحقق OTP، تسجيل الدخول، الجلسة الآمنة، وربط res.partner وres.users.',
        apiEn: 'Odoo register, verify OTP, login, secure session and res.partner/res.users mapping.',
    },
    2: {
        ar: 'اختيار السوق السعودي والعملة', en: 'Select Saudi market and currency',
        apiAr: 'واجهة الأسواق وقائمة الأسعار السعودية المعتمدة (SAR)، الكيان التجاري وسياسة الضرائب والشحن.',
        apiEn: 'Markets API, approved Saudi SAR price list, merchant entity, taxation and shipping capabilities.',
    },
    3: {
        ar: 'اختيار السيارة Audi A8 موديل 2023', en: 'Select Audi A8 2023 vehicle',
        apiAr: 'كتالوج الماركة والموديل والسنة والمحرك؛ خدمة VIN والتحقق من بيانات السيارة.',
        apiEn: 'Make/model/year/engine catalog, VIN decoding and vehicle data verification.',
    },
    4: {
        ar: 'البحث عن الفرامل والتحقق من توافقها', en: 'Search brake pads and verify fitment',
        apiAr: 'Odoo product.product ورقم SKU الحقيقي والصور والتوافق الموثق عبر كتالوج قطع مرخص.',
        apiEn: 'Odoo product.product, actual SKU, product image and licensed fitment lookup.',
    },
    5: {
        ar: 'السلة والتحقق من المخزون', en: 'Cart and confirmed availability',
        apiAr: 'واجهة سلة العميل والتحقق من الكمية والرصيد بمستودع السعودية قبل اعتماد الطلب.',
        apiEn: 'Customer cart API, quantity checks and Saudi warehouse stock availability.',
    },
    6: {
        ar: 'عنوان التوصيل والشحن', en: 'Delivery address and shipping coverage',
        apiAr: 'حفظ عنوان العميل والتحقق من المدينة والتغطية وربط شركة الشحن وأسعار خدماتها.',
        apiEn: 'Address API, city validation, delivery coverage and carrier service/rate APIs.',
    },
    7: {
        ar: 'عرض السعر النهائي', en: 'Final quote',
        apiAr: 'عرض سعر خادمي معتمد بالريال: سعر القطعة والضريبة ورسوم الشحن والإجمالي وصلاحية العرض.',
        apiEn: 'Authoritative SAR server quote with item, tax, freight, full total and quote expiry.',
    },
    8: {
        ar: 'الدفع الإلكتروني الكامل', en: '100% online full prepayment',
        apiAr: 'بوابة دفع سعودية متعاقدة؛ جلسة دفع، تحقق 3DS عند اللزوم، Webhook موثق، ومطابقة 100% من المبلغ والعملة؛ بلا نقد أو دفع جزئي.',
        apiEn: 'Contracted Saudi PSP, payment session, applicable 3DS, signed webhook, exact 100% SAR settlement; no COD/partial payments.',
    },
    9: {
        ar: 'تأكيد أمر البيع', en: 'Sales order confirmation',
        apiAr: 'إنشاء sale.order في Odoo بعد إثبات السداد الكامل، منع التكرار وإرجاع رقم الطلب.',
        apiEn: 'Create idempotent Odoo sale.order only after independently verified full payment; return order ID.',
    },
    10: {
        ar: 'تجهيز طلب المستودع', en: 'Warehouse pick and pack',
        apiAr: 'حجز الكمية، stock.picking، تعبئة القطعة، تأكيد عمليات المخزون.',
        apiEn: 'Stock reservation, stock.picking, packing and validated warehouse movements.',
    },
    11: {
        ar: 'الشحن والتتبع', en: 'Carrier booking and tracking',
        apiAr: 'إنشاء بوليصة الشحن الحقيقية ورقم التتبع وربط تحديثات شركة النقل الموثقة.',
        apiEn: 'Carrier label/booking, actual tracking number and verified shipment callbacks.',
    },
    12: {
        ar: 'التسليم والفاتورة والمرتجعات', en: 'Delivery, invoice and returns',
        apiAr: 'إثبات الاستلام، فاتورة Odoo الضريبية، حساب العميل، طلب الإرجاع واسترداد المبالغ.',
        apiEn: 'Proof of delivery, valid Odoo tax invoice, customer portal and authorized returns/refund APIs.',
    },
};

interface Props {
    step: number;
    onContinue?: () => void;
    disabled?: boolean;
    completed?: boolean;
    hideAction?: boolean;
    nextLabel?: string;
}

export default function StoreDemoApiStep({
    step, onContinue, disabled = false, completed = false, hideAction = false, nextLabel,
}: Props) {
    const router = useRouter();
    const ar = router.locale === 'ar';
    const [active, setActive] = useState(false);
    useEffect(() => { setActive(isHassanDemoActive()); }, []);
    const item = requirements[step];
    if (!item || !active) return null;
    return (
        <section className="card my-3 border-warning" data-testid={`store-api-step-${step}`}
            aria-label={(ar ? 'متطلبات الخطوة ' : 'Requirements for step ') + step} dir={ar ? 'rtl' : 'ltr'}>
            <div className="card-body">
                <div className="d-flex align-items-center justify-content-between flex-wrap mb-2" style={{ gap: 8 }}>
                    <h3 className="h6 mb-0">{ar ? 'الخطوة ' : 'Step '}{step}/12 — {ar ? item.ar : item.en}</h3>
                    <span className="badge badge-warning">{ar ? 'API مطلوب للإطلاق' : 'API REQUIRED FOR LIVE'}</span>
                </div>
                <p className="mb-2"><strong>{ar ? 'مطلوب:' : 'Required:'}</strong> {ar ? item.apiAr : item.apiEn}</p>
                <p className="small text-muted mb-3">
                    {ar ? 'لا يوجد اتصال حقيقي بالخدمة. عند الانتقال التجريبي نستخدم بيانات اختبار محلية ولا نُنشئ بيعًا أو دفعة أو شحنة.'
                        : 'No real integration is called. The test transition uses local fixture data, not a real sale, payment or shipment.'}
                </p>
                {completed && <p className="text-success small mb-2" role="status">
                    ✓ {ar ? 'اكتملت هذه الخطوة تجريبيًا فقط' : 'Stage completed in test mode only'}
                </p>}
                {!hideAction && <button type="button" className="btn btn-outline-primary"
                    data-testid={`store-step-continue-${step}`} disabled={disabled || !onContinue}
                    onClick={onContinue}>
                    <span aria-hidden="true">➜ </span>
                    {nextLabel || (ar ? 'الانتقال للاختبار مؤقتًا' : 'Continue in temporary test mode')}
                </button>}
            </div>
        </section>
    );
}
