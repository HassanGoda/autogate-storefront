import React from 'react';
import { SERVICE_CASE_STATUSES } from '~/services/commerce/odooServiceCaseContract';

// No real cases, ticket numbers or service deadlines are constructed in the browser.
// Read-only preview until the authenticated customer-case API is available.
export default function OdooServiceCasePreview({ ar }: { ar: boolean }) {
    return <section className="card mt-4" aria-label={ar ? 'المرحلة الحادية عشرة متابعة طلب الخدمة' : 'Stage 11 service case tracking'}>
        <div className="card-body">
            <h2 className="h4">{ar ? 'المرحلة الحادية عشرة: متابعة الشكاوى وطلبات ما بعد البيع' : 'Stage 11: After-sales case and complaint follow-up'}</h2>
            <p className="alert alert-info" role="status">{ar
                ? 'متابعة الحالات غير مفعلة حاليًا لعدم توفر واجهة طلبات خدمة العميل في Odoo. لا توجد تذكرة مؤكدة أو رقم حالة أو قرار إرجاع أو استرداد.'
                : 'Live case tracking is not enabled without an authenticated Odoo customer-service API. No ticket, case number, return decision or refund is confirmed.'}</p>
            <h3 className="h6">{ar ? 'الحالات التي ستُعرض من Odoo عند الربط' : 'Case states available once Odoo is integrated'}</h3>
            <ol className="list-group mb-3">
                {SERVICE_CASE_STATUSES.map(s => <li className="list-group-item" key={s.value}>
                    {ar ? s.ar : s.en}
                    <span className="small text-muted d-block">{ar ? 'حالة مرجعية، ليست تحديثًا لطلب فعلي' : 'Reference state, not an actual case update'}</span>
                </li>)}
            </ol>
            <p className="small mb-0">{ar
                ? 'بعد الربط، تُعرض حالة الطلب لصاحبه فقط. أي إرجاع أو استبدال أو رد مبلغ يُعالج من Odoo وبوابة الدفع الإلكترونية وفق السياسة المعتمدة، وليس بواسطة هذه المعاينة.'
                : 'Once connected, only the authenticated order owner may view the case. Returns, exchanges and refunds require authorized Odoo workflows and the original online payment route, not this preview.'}</p>
        </div>
    </section>;
}
