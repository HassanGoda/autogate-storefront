import React from 'react';
import OdooAfterSalesPreview from '~/components/shop/OdooAfterSalesPreview';
import { OdooCheckoutDraft } from '~/services/commerce/odooCheckoutDraft';

const notices = [
    { ar: 'تأكيد الطلب بعد تحقق الدفع', en: 'Order confirmed after verified payment' },
    { ar: 'بدء تجهيز قطع الغيار', en: 'Parts preparation started' },
    { ar: 'جاهزية الاستلام من الفرع (عند اختيار الفرع)', en: 'Ready for branch pickup (branch orders)' },
    { ar: 'تسليم الشحنة لشركة التوصيل (عند الشحن)', en: 'Dispatched to carrier (delivery orders)' },
    { ar: 'تأكيد الاستلام أو إلغاء الطلب', en: 'Verified delivery or order cancellation' },
];
type Props = { ar: boolean; delivery: OdooCheckoutDraft['delivery'] };
export default function OdooNotificationPreview({ ar, delivery }: Props) {
    return <section className="card mt-4" aria-label={ar ? 'المرحلة التاسعة إشعارات الطلب' : 'Stage 9 notifications'}>
        <div className="card-body">
            <h2 className="h4">{ar ? 'المرحلة التاسعة: إشعارات حالة الطلب' : 'Stage 9: Order status notifications'}</h2>
            <p className="alert alert-info" role="note">{ar
                ? 'هذه معاينة لأنواع الإشعارات فقط. لم تُرسل رسائل SMS أو بريد إلكتروني؛ يلزم ربط Odoo ومزود الرسائل وتوثيق موافقة العميل أولًا.'
                : 'Notification types preview only. No SMS or email has been sent. Verified Odoo events, messaging-provider integration and customer consent are required.'}</p>
            <p className="small text-muted">{ar
                ? 'التحديثات ستكون للطلبات الحقيقية المدفوعة أونلاين فقط، وبعد التحقق من ملكية الحساب والتوقيع ومنع تكرار الرسائل.'
                : 'Updates will apply only to genuine online-paid orders after checking account ownership, event signatures and duplicate notifications.'}</p>
            <ul className="list-group mb-3">
                {notices.filter((_, i) => (delivery === 'pickup' ? i !== 3 : i !== 2)).map((notice, i) => <li key={i} className="list-group-item">
                    {ar ? notice.ar : notice.en}
                    <div className="small text-muted">{ar ? 'بانتظار الحدث الفعلي من النظام' : 'Awaiting verified backend event'}</div>
                </li>)}
            </ul>
            <p className="small mb-0">{ar
                ? 'وسائل الإرسال المخططة: البريد الإلكتروني والرسائل النصية بعد تفعيلها. لا يتم طلب رمز تحقق أو بيانات بطاقة من خلال هذه الإشعارات.'
                : 'Planned channels: email and SMS once approved. Notifications never request OTP or card details.'}</p>
        </div>
        <div className="px-3 pb-3"><OdooAfterSalesPreview ar={ar} /></div>
    </section>;
}
