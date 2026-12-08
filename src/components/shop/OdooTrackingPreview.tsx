import React from 'react';
import OdooNotificationPreview from '~/components/shop/OdooNotificationPreview';
import { OdooCheckoutDraft } from '~/services/commerce/odooCheckoutDraft';
import { requiresExternalTracking } from '~/services/commerce/odooFulfillmentPlan';

// Stage 8 is descriptive until the customer's authenticated Odoo tracking API is provided.
// No localStorage, demo shipment data, fabricated carrier links, or inferred order status.
type Props = { ar: boolean; draft: OdooCheckoutDraft };
const stages = [
    { ar: 'تأكيد الطلب المدفوع إلكترونيًا', en: 'Verify online-paid order' },
    { ar: 'تخصيص المخزون وتجهيز القطع', en: 'Allocate stock and prepare parts' },
    { ar: 'تسليم الشحنة للناقل أو تجهيز الاستلام من الفرع', en: 'Hand over to carrier or prepare branch pickup' },
    { ar: 'تحديثات التتبع من Odoo أو شركة الشحن', en: 'Status updates from Odoo or carrier' },
    { ar: 'تأكيد استلام العميل', en: 'Verified customer delivery' },
];
export default function OdooTrackingPreview({ ar, draft }: Props) {
    return <section className="card mt-4" aria-label={ar ? 'المرحلة الثامنة تتبع الطلب' : 'Stage 8 order tracking'}>
        <div className="card-body">
            <h2 className="h4">{ar ? 'المرحلة الثامنة: متابعة حالة الطلب والتسليم' : 'Stage 8: Order and delivery tracking'}</h2>
            <p className="alert alert-info" role="status">
                {ar
                    ? 'المتابعة الفعلية غير مفعّلة لأن واجهة قراءة طلبات Odoo الموثوقة لم تتوفر بعد. لا يوجد رقم طلب مؤكد أو شحنة يمكن تتبعها من هذه المسودة.'
                    : 'Live tracking is not enabled: an authenticated Odoo order-status API is not yet connected. This draft has no confirmed order or shipment.'}
            </p>
            <p className="small text-muted">{draft.delivery === 'pickup'
                ? (ar ? 'الاستلام من الفرع لا يحتاج رقم تتبع شركة شحن؛ سيظهر موعد جاهزية القطعة والفرع بعد تأكيدهما من Odoo.'
                    : 'Branch pickup does not require a carrier tracking code. Pickup readiness and assigned branch will appear only when confirmed by Odoo.')
                : requiresExternalTracking(draft.delivery)
                    ? (ar ? 'ستظهر شركة الشحن ورقم التتبع بعد إصدار شحنة حقيقية عبر الربط المعتمد مع الناقل.'
                        : 'The carrier and tracking reference will appear only after a real shipment is booked through the approved integration.')
                    : (ar ? 'ستظهر تحديثات أسطول AutoGate بعد ربط التوصيل والتأكد من تسليم الشحنة.'
                        : 'AutoGate fleet updates will appear only after integration and real dispatch confirmation.')}</p>
            <h3 className="h6">{ar ? 'مراحل التتبع المخططة' : 'Planned tracking stages'}</h3>
            <ol className="list-group mb-3">
                {stages.map((stage, index) => <li key={index} className="list-group-item">
                    <div>{ar ? stage.ar : stage.en}</div>
                    <div className="small text-muted">{ar ? 'بانتظار حدث حقيقي موثوق' : 'Awaiting verified event'}</div>
                </li>)}
            </ol>
            <p className="small mb-0">{ar
                ? 'سيُعرض التتبع لحساب العميل صاحب الطلب فقط، بعد توثيق الدفع وتأكيد هوية المستخدم من الخادم. لا تنشأ روابط تتبع أو أرقام وهمية.'
                : 'Tracking will be restricted to the authenticated owner of a server-verified paid order. No fictional order numbers or tracking links are generated.'}</p>
        </div>
        <div className="px-3 pb-3"><OdooNotificationPreview ar={ar} delivery={draft.delivery} /></div>
    </section>;
}
