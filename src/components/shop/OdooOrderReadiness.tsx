import React, { useMemo } from 'react';
import OdooFulfillmentPreview from '~/components/shop/OdooFulfillmentPreview';
import { OdooBasketItem } from '~/services/commerce/odooCart';
import { OdooCheckoutDraft } from '~/services/commerce/odooCheckoutDraft';
import { OdooPaymentDraft } from '~/services/commerce/odooPaymentDraft';
import { assessOrderReadiness, ReadinessKey, ReadinessStatus } from '~/services/commerce/odooOrderReadiness';

const messages: Record<ReadinessKey, { ar: string; en: string }> = {
    basket: { ar: 'مراجعة قطع الغيار والكميات في السلة', en: 'Review items and quantities in cart' },
    delivery: { ar: 'اعتماد عنوان العميل وطريقة التسليم (المرحلة 4)', en: 'Review address and fulfillment (Stage 4)' },
    payment: { ar: 'اعتماد اختيار وسيلة الدفع الإلكتروني (المرحلة 5)', en: 'Review online payment method (Stage 5)' },
    stock: { ar: 'التحقق من مخزون القطع في Odoo والفرع المناسب', en: 'Verify Odoo stock and eligible branch' },
    quote: { ar: 'الحصول على عرض سعر نهائي معتمد للضريبة والتوصيل', en: 'Obtain authoritative tax and delivery quote' },
    order_api: { ar: 'تفعيل API إنشاء طلب Odoo وربطه بحساب العميل', en: 'Enable authenticated Odoo order creation API' },
    payment_gateway: { ar: 'تفعيل جلسة Geidea والتحقق من الدفع من الخادم', en: 'Enable Geidea server-side payment and verification' },
};
const statusLabels: Record<ReadinessStatus, { ar: string; en: string }> = {
    reviewed: { ar: 'تمت المراجعة محليًا', en: 'Reviewed locally' },
    needs_review: { ar: 'مطلوب من العميل', en: 'Customer review needed' },
    pending_integration: { ar: 'يتطلب ربطًا حقيقيًا', en: 'Real integration required' },
};
type Props = { ar: boolean; items: OdooBasketItem[]; delivery: OdooCheckoutDraft; payment: OdooPaymentDraft };
export default function OdooOrderReadiness({ ar, items, delivery, payment }: Props) {
    const checks = useMemo(() => assessOrderReadiness(items, delivery, payment), [items, delivery, payment]);
    const localDone = checks.filter(c => c.status === 'reviewed').length;
    return <section className="card mt-4" aria-label={ar ? 'المرحلة السادسة جاهزية تأكيد الطلب' : 'Stage 6 order readiness'}>
        <div className="card-body">
            <h2 className="h4">{ar ? 'المرحلة السادسة: مراجعة جاهزية تأكيد الطلب' : 'Stage 6: Order confirmation readiness'}</h2>
            <p className="alert alert-warning" role="status">{ar
                ? 'هذه قائمة تحقق قبل إنشاء الطلب وليست تأكيد شراء. لا يوجد رقم طلب، ولا حجز مخزون، ولا إيصال دفع، ولا شحنة في Odoo.'
                : 'Pre-order checklist only, not an order confirmation. There is no Odoo order number, stock reservation, payment receipt or shipment.'}</p>
            <p className="small text-muted">{ar
                ? 'سياسة التشغيل: البيع وإنشاء الطلب والسداد أونلاين فقط. الاستلام من الفروع وسيلة تسليم للطلبات المدفوعة إلكترونيًا وليس شراءً أو دفعًا من الفرع.'
                : 'Operating policy: sales, order placement and payment are online only. Branch pickup is fulfillment for electronically paid orders, never in-branch purchasing or payment.'}</p>
            <div className="small mb-3">{ar
                ? 'نتيجة المراجعة المحلية: ' + localDone + ' من 3 خطوات عميل؛ وتبقى 4 عمليات تكامل لازمة قبل الطلب الفعلي.'
                : 'Local review: ' + localDone + ' of 3 customer steps; 4 real integrations remain before an order can be placed.'}</div>
            <ul className="list-group mb-3">
                {checks.map(check => <li key={check.key} className="list-group-item d-flex justify-content-between align-items-start" style={{ gap: 14 }}>
                    <span>{ar ? messages[check.key].ar : messages[check.key].en}</span>
                    <span className="small text-muted text-right">{ar ? statusLabels[check.status].ar : statusLabels[check.status].en}</span>
                </li>)}
            </ul>
            <button type="button" className="btn btn-primary" disabled>
                {ar ? 'تأكيد الطلب وإرسال السداد — غير مفعل' : 'Place order and pay — unavailable'}
            </button>
            <p className="small text-muted mt-2 mb-0">{ar
                ? 'يجب جلب المخزون والإجمالي من Odoo والتحقق من بوابة الدفع من الخادم قبل إتاحة زر التأكيد.'
                : 'Actual inventory, final price and tax must come from Odoo, with payment confirmed server-side before enabling final submission.'}</p>
        </div>
        <div className="px-3 pb-3"><OdooFulfillmentPreview ar={ar} draft={delivery} /></div>
    </section>;
}
