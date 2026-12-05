import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import PageTitle from '~/components/shared/PageTitle';
import BlockSpace from '~/components/blocks/BlockSpace';
import { DEMO_NAME, DEMO_ORDER, StoreDemo, mockQuote, money, readStoreDemo } from '~/services/commerce/storefrontDemo';

export default function StoreDemoSuccess() {
    const router = useRouter();
    const ar = router.locale === 'ar';
    const [d, setD] = useState<StoreDemo | null>(null);
    useEffect(() => { setD(readStoreDemo()); }, []);
    if (!d) return null;
    return <React.Fragment>
        <PageTitle>{ar ? 'تأكيد الطلب — اختبار' : 'Test order confirmation'}</PageTitle>
        <BlockSpace layout="after-header" />
        <main className="container py-5" dir={ar ? 'rtl' : 'ltr'}>
            <div className="card"><div className="card-body">
                <h1>{ar ? 'تم إنشاء طلب تجريبي بنجاح' : 'Test order successfully simulated'}</h1>
                <p className="alert alert-warning" role="status">{ar
                    ? 'هذه محاكاة في المتصفح؛ لا يوجد طلب لدى Odoo أو خصم مالي أو حجز قطع.'
                    : 'Browser simulation: no Odoo order, charge or stock reservation exists.'}</p>
                <p>{ar ? 'العميل:' : 'Customer:'} <strong>{DEMO_NAME}</strong></p>
                <p>{ar ? 'رقم الطلب التجريبي:' : 'Mock order number:'} <bdi>{DEMO_ORDER}</bdi></p>
                <p>{ar ? 'المنتج:' : 'Item:'} {ar ? 'فرامل أمامية تجريبية Audi A8 2023' : 'Audi A8 2023 sample front brake pads'}</p>
                <p>{ar ? 'الإجمالي:' : 'Mock total:'} <strong>{money(mockQuote(d).total, d.market, ar)}</strong></p>
                <p>{ar ? 'حالة الدفع: تمت محاكاة النجاح دون تحصيل.' : 'Payment status: simulated success without a charge.'}</p>
                <button type="button" className="btn btn-primary"
                    onClick={() => router.push('/track-order?reference=' + DEMO_ORDER)}>
                    {ar ? 'متابعة الطلب والشحنة عبر صفحة التتبع' : 'Track this order via tracking page'}
                </button>
            </div></div>
        </main>
        <BlockSpace layout="before-footer" />
    </React.Fragment>;
}
