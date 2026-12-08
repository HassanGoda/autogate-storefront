import React from 'react';
import OdooTrackingPreview from '~/components/shop/OdooTrackingPreview';
import { autogateBranchCities } from '~/data/autogateBranches';
import { OdooCheckoutDraft } from '~/services/commerce/odooCheckoutDraft';
import { createFulfillmentPlan, requiresExternalTracking } from '~/services/commerce/odooFulfillmentPlan';

const captions = {
    odoo_paid_order: { ar: 'طلب Odoo مدفوع ومؤكد خادميًا', en: 'Server-verified paid Odoo order' },
    stock_allocated: { ar: 'تخصيص مخزون القطعة من المستودع / الفرع', en: 'Allocate inventory from warehouse or branch' },
    pick_pack: { ar: 'تجهيز القطعة وتغليفها', en: 'Pick and pack the parts' },
    handover: { ar: 'التسليم للعميل أو تسليم الشحنة لشركة التوصيل', en: 'Branch collection or dispatch to delivery provider' },
    customer_received: { ar: 'تأكيد التسليم من مصدر فعلي', en: 'Confirm actual delivery from authoritative source' },
};
const labels: Record<OdooCheckoutDraft['delivery'], { ar: string; en: string }> = {
    pickup: { ar: 'استلام من أحد فروع AutoGate', en: 'AutoGate branch pickup' },
    autogate_delivery: { ar: 'التوصيل بواسطة AutoGate', en: 'AutoGate-operated delivery' },
    spl: { ar: 'شركة سبل SPL', en: 'Saudi Post SPL' },
    smsa: { ar: 'شركة سمسا SMSA', en: 'SMSA Express' },
    aramex: { ar: 'شركة أرامكس Aramex', en: 'Aramex' },
};
type Props = { ar: boolean; draft: OdooCheckoutDraft };
export default function OdooFulfillmentPreview({ ar, draft }: Props) {
    const steps = createFulfillmentPlan(draft);
    const branch = autogateBranchCities.find(b => b.cityEn === draft.pickupCity);
    return <section className="card mt-4" aria-label={ar ? 'المرحلة السابعة التجهيز والتسليم' : 'Stage 7 fulfillment and delivery'}>
        <div className="card-body">
            <h2 className="h4">{ar ? 'المرحلة السابعة: تجهيز الطلب وتسليمه' : 'Stage 7: Preparing and delivering your order'}</h2>
            <p className="alert alert-info" role="note">{ar
                ? 'معاينة رحلة التسليم فقط. لن تُنشأ شحنة أو رقم تتبع أو إذن صرف حتى يصدر طلب Odoo حقيقي مدفوع إلكترونيًا ويتحقق النظام من المخزون.'
                : 'Fulfillment preview only. No shipment, tracking number or stock transfer exists until a genuinely prepaid Odoo order and verified inventory are available.'}</p>
            <p><strong>{ar ? 'الطريقة المختارة في المرحلة الرابعة: ' : 'Selected Stage 4 method: '}</strong>
                {ar ? labels[draft.delivery].ar : labels[draft.delivery].en}</p>
            {draft.delivery === 'pickup' && <p className="small text-muted">
                {branch
                    ? (ar ? 'مدينة الفرع المفضلة: ' + branch.cityAr : 'Preferred branch city: ' + branch.cityEn)
                    : (ar ? 'لم يُحدد فرع بعد؛ سيتم تحديد الفرع القادر على التسليم بعد التحقق من المخزون.'
                        : 'No branch assigned. Eligible branch determination requires stock verification.')}
                {' '}{ar ? 'الاستلام لا يتضمن أي بيع أو دفع داخل الفرع.' : 'No sale or payment takes place at the branch.'}
            </p>}
            {requiresExternalTracking(draft.delivery) && <p className="small text-muted">
                {ar ? 'رقم التتبع سيصدر من شركة الشحن المختارة بعد حجز شحنة حقيقية عبر API؛ لا يوجد رقم تتبع حاليًا.'
                    : 'Tracking will only be shown after the carrier creates a real shipment through its API. No tracking number exists yet.'}
            </p>}
            <ol className="list-group mb-3">
                {steps.map(step => <li key={step.key} className="list-group-item">
                    {ar ? captions[step.key].ar : captions[step.key].en}
                    <div className="small text-muted">{ar ? 'بانتظار الربط والحدث الفعلي' : 'Awaiting real integration and verified event'}</div>
                </li>)}
            </ol>
            <p className="small mb-0">{ar
                ? 'تتم عمليات البيع والطلب والسداد إلكترونيًا بنسبة 100%. جميع مراحل التجهيز والتسليم تتطلب تحديثات موثوقة من Odoo أو شركة الشحن.'
                : 'Sales, order placement and payment are 100% online. Fulfillment statuses must be sourced from Odoo or the selected carrier.'}</p>
        </div>
        <div className="px-3 pb-3"><OdooTrackingPreview ar={ar} draft={draft} /></div>
    </section>;
}
