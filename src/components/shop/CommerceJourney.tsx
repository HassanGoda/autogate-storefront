import React from 'react';
import { useIntl } from 'react-intl';

export type CommerceStage =
    | 'cart' | 'checkout' | 'order_confirmed' | 'preparing'
    | 'shipped' | 'out_for_delivery' | 'delivered';

interface Props {
    /** Only use a verified stage from the trusted commerce backend. */
    verifiedStage?: CommerceStage | null;
    /** Local UI step; cart/checkout cannot imply that an order exists. */
    currentView?: 'cart' | 'checkout' | 'tracking';
    reference?: string;
}

const stages: { id: CommerceStage; ar: string; en: string; infoAr: string; infoEn: string }[] = [
    { id: 'cart', ar: 'السلة', en: 'Cart', infoAr: 'اختيار القطع والكميات', infoEn: 'Select parts and quantities' },
    { id: 'checkout', ar: 'بيانات الشراء', en: 'Checkout', infoAr: 'العنوان والشحن وطريقة الدفع', infoEn: 'Address, shipping and payment' },
    { id: 'order_confirmed', ar: 'تأكيد الطلب', en: 'Order confirmed', infoAr: 'رقم طلب معتمد من Odoo', infoEn: 'Odoo-verified order reference' },
    { id: 'preparing', ar: 'تجهيز الطلب', en: 'Preparing', infoAr: 'التقاط وتعبئة القطع', infoEn: 'Picking and packing parts' },
    { id: 'shipped', ar: 'تم الشحن', en: 'Shipped', infoAr: 'تسليم الشحنة لشركة النقل', infoEn: 'Handed to carrier' },
    { id: 'out_for_delivery', ar: 'خرج للتوصيل', en: 'Out for delivery', infoAr: 'الشحنة في طريقها إليك', infoEn: 'Carrier is delivering' },
    { id: 'delivered', ar: 'تم التسليم', en: 'Delivered', infoAr: 'تأكيد الاستلام', infoEn: 'Delivery acknowledged' },
];

export default function CommerceJourney({ verifiedStage = null, currentView = 'tracking', reference }: Props) {
    const { locale } = useIntl();
    const ar = locale === 'ar';
    const verifiedIndex = verifiedStage ? stages.findIndex((step) => step.id === verifiedStage) : -1;
    // Local page visibility is not proof of a paid or fulfilled order.
    const localIndex = currentView === 'cart' ? 0 : currentView === 'checkout' ? 1 : -1;
    const active = verifiedIndex >= 0 ? verifiedIndex : localIndex;
    const isVerified = verifiedIndex >= 0;
    const progress = active < 0 ? 0 : Math.round(((active + 1) / stages.length) * 100);
    return (
        <section className="card mb-4" dir={ar ? 'rtl' : 'ltr'}
            aria-label={ar ? 'تقدم رحلة الشراء والشحن' : 'Purchase and shipping progress'}>
            <div className="card-body">
                <h2 className="card-title h5">
                    {ar ? 'رحلتك من اختيار القطعة حتى التسليم' : 'Your journey from cart to delivery'}
                </h2>
                {reference && isVerified && <p className="small">
                    {ar ? 'مرجع الطلب: ' : 'Order reference: '}<bdi>{reference}</bdi>
                </p>}
                <p className="alert alert-info" role="status">
                    {isVerified
                        ? (ar ? 'الحالة الحالية من مصدر طلب معتمد.' : 'Current stage from a verified order source.')
                        : currentView === 'tracking'
                            ? (ar ? 'عرض لمراحل الشحن المخطط لها فقط؛ تتبع الشحنة الحقيقية ينتظر ربط Odoo وشركة النقل.'
                                : 'Planned delivery steps only. Live order tracking awaits Odoo and carrier integration.')
                            : (ar ? 'مراحل السلة والشراء للعرض فقط؛ لا يوجد طلب مؤكد أو دفع ناجح بعد.'
                                : 'Cart and checkout are interface steps only; no order or successful payment is confirmed.')}
                </p>
                <div className="progress mb-3" style={{ height: 9 }}
                    role="progressbar" aria-valuenow={progress} aria-valuemin={0}
                    aria-valuemax={100} aria-label={ar ? 'تقدم الرحلة' : 'Journey progress'}>
                    <div className="progress-bar" style={{ width: progress + '%' }} />
                </div>
                <ol className="list-unstyled row">
                    {stages.map((step, index) => {
                        const done = active >= 0 && index < active;
                        const current = active === index;
                        return (
                            <li key={step.id} className="col-12 col-sm-6 col-lg-4 mb-3">
                                <div className={'border rounded p-3 h-100 ' + (current ? 'border-primary' : '')}
                                    aria-current={current ? 'step' : undefined}>
                                    <div className="d-flex align-items-center mb-2" style={{ gap: 8 }}>
                                        <span className={'badge ' + (done ? 'badge-success' : current ? 'badge-primary' : 'badge-secondary')}>
                                            {index + 1}
                                        </span>
                                        <strong>{ar ? step.ar : step.en}</strong>
                                    </div>
                                    <p className="small text-muted mb-1">{ar ? step.infoAr : step.infoEn}</p>
                                    <small className="text-muted">
                                        {done ? (ar ? 'مرحلة سابقة' : 'Previous stage')
                                            : current ? (ar ? 'المرحلة المعروضة' : 'Displayed stage')
                                                : (ar ? 'لم يتم تأكيدها' : 'Not confirmed')}
                                    </small>
                                </div>
                            </li>
                        );
                    })}
                </ol>
                <small className="text-muted">
                    {ar
                        ? 'لا تنتقل مراحل الشحن تلقائيًا. بعد التكامل، يتم تحديثها من حالات Odoo والناقل الموثقة فقط.'
                        : 'Shipping stages do not advance automatically; after integration they must come from verified Odoo/carrier events.'}
                </small>
            </div>
        </section>
    );
}
