import React, { useState } from 'react';
import OdooServiceCasePreview from '~/components/shop/OdooServiceCasePreview';
import {
    AFTER_SALES_REASONS, AFTER_SALES_RESOLUTIONS,
    AfterSalesReason, AfterSalesResolution,
} from '~/services/commerce/odooAfterSalesPolicy';

// This is a local explanation and optional draft only. It does not create a return,
// send contact details, issue credit notes, refund money or reserve replacement stock.
type Props = { ar: boolean };
export default function OdooAfterSalesPreview({ ar }: Props) {
    const [reason, setReason] = useState<AfterSalesReason | ''>('');
    const [resolution, setResolution] = useState<AfterSalesResolution | ''>('');
    const [description, setDescription] = useState('');
    return <section className="card mt-4" aria-label={ar ? 'المرحلة العاشرة خدمة ما بعد البيع' : 'Stage 10 after-sales service'}>
        <div className="card-body">
            <h2 className="h4">{ar ? 'المرحلة العاشرة: خدمة ما بعد البيع والإرجاع والاستبدال' : 'Stage 10: After-sales service, returns and exchanges'}</h2>
            <p className="alert alert-warning" role="status">{ar
                ? 'نموذج مراجعة مبدئي فقط. لم يتم التحقق من طلب مدفوع أو إنشاء طلب إرجاع في Odoo؛ ولن يحدث استرداد مالي أو استبدال قطعة من هذه الصفحة.'
                : 'Preliminary review only. No verified paid Odoo order or return authorization exists; this page cannot refund money or exchange a part.'}</p>
            <p className="small text-muted">{ar
                ? 'يجب فتح خدمة ما بعد البيع من طلب حقيقي يملكه العميل داخل حسابه، وبعد التحقق من شروط سياسة AutoGate. لم نعتمد مدة إرجاع أو رسومًا أو أهلية معينة دون السياسة الرسمية.'
                : 'After-sales requests must originate from a real paid order owned by the signed-in customer and follow the approved AutoGate policy. No return window, fee or eligibility is assumed.'}</p>
            <div className="form-group">
                <label htmlFor="ag-after-sales-reason">{ar ? 'سبب طلب الخدمة — اختيار مبدئي' : 'Service reason — local selection'}</label>
                <select id="ag-after-sales-reason" className="form-control" value={reason}
                    onChange={e => setReason(e.target.value as AfterSalesReason | '')}>
                    <option value="">{ar ? 'اختر السبب' : 'Choose a reason'}</option>
                    {AFTER_SALES_REASONS.map(item => <option key={item.value} value={item.value}>{ar ? item.ar : item.en}</option>)}
                </select>
            </div>
            <div className="form-group">
                <label htmlFor="ag-after-sales-resolution">{ar ? 'نوع المساعدة المطلوبة' : 'Requested resolution'}</label>
                <select id="ag-after-sales-resolution" className="form-control" value={resolution}
                    onChange={e => setResolution(e.target.value as AfterSalesResolution | '')}>
                    <option value="">{ar ? 'اختر نوع المساعدة' : 'Choose a resolution'}</option>
                    {AFTER_SALES_RESOLUTIONS.map(item => <option key={item.value} value={item.value}>{ar ? item.ar : item.en}</option>)}
                </select>
            </div>
            <div className="form-group">
                <label htmlFor="ag-after-sales-details">{ar ? 'تفاصيل المشكلة — لا تدخل بيانات شخصية أو دفع' : 'Describe the issue — do not enter personal or payment data'}</label>
                <textarea id="ag-after-sales-details" className="form-control" rows={3} maxLength={1000}
                    value={description} onChange={e => setDescription(e.target.value)} />
            </div>
            <button type="button" className="btn btn-primary" disabled>
                {ar ? 'إرسال طلب خدمة ما بعد البيع — بانتظار ربط Odoo' : 'Submit after-sales request — Odoo integration required'}
            </button>
            <p className="small text-muted mt-2 mb-0">{ar
                ? 'الاختيارات أعلاه لا تُرسل ولا تُحفظ ولا تُنشئ رقم طلب. ستتوفر خدمة الإرسال بعد ربط حساب العميل وطلب Odoo الفعلي وسياسة المرتجعات.'
                : 'Nothing entered above is submitted, saved or assigned a case number. Actual submission requires the customer account, verified Odoo order and approved returns policy.'}</p>
        </div>
        <div className="px-3 pb-3"><OdooServiceCasePreview ar={ar} /></div>
    </section>;
}
