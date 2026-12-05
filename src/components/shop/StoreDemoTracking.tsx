import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import StoreDemoApiStep from '~/components/shop/StoreDemoApiStep';
import PageTitle from '~/components/shared/PageTitle';
import BlockSpace from '~/components/blocks/BlockSpace';
import { DEMO_INVOICE, DEMO_NAME, DEMO_ORDER, DEMO_TRACKING, StoreDemo,
    mockQuote, money, readStoreDemo, resetStoreDemo, updateStoreDemo } from '~/services/commerce/storefrontDemo';

export default function StoreDemoTracking() {
    const router = useRouter();
    const ar = router.locale === 'ar';
    const [d, setD] = useState<StoreDemo | null>(null);
    const [returned, setReturned] = useState(false);
    const [stepReviewed, setStepReviewed] = useState(false);
    const [receiptReviewed, setReceiptReviewed] = useState(false);
    useEffect(() => { setD(readStoreDemo()); }, []);
    if (!d) return null;
    const milestones = ar
        ? ['تأكيد طلب تجريبي', 'حجز وتجهيز وهمي في المستودع', 'إنشاء شحنة ورقم تتبع وهميين', 'خرج للتوصيل — محاكاة', 'تم التسليم — محاكاة']
        : ['Simulated order confirmed', 'Fictional stock reservation and picking', 'Fictional shipment and tracking created', 'Out for delivery — simulated', 'Delivered — simulated'];
    const next = () => {
        const deliveryStep = Math.min(4, d.deliveryStep + 1);
        setStepReviewed(false);
        updateStoreDemo({ deliveryStep });
        setD({ ...d, deliveryStep });
    };
    return <React.Fragment>
        <PageTitle>{ar ? 'متابعة الطلب والشحنة' : 'Order and Shipment Tracking'}</PageTitle>
        <BlockSpace layout="after-header" />
        <main className="container py-4" dir={ar ? 'rtl' : 'ltr'}>
            <h1>{ar ? 'متابعة طلب الفرامل' : 'Brake order tracking'}</h1>
            <p className="alert alert-warning" role="status">{ar
                ? 'جميع مراحل المستودع والشحن والتسليم بيانات وهمية لا تصدر عن Odoo أو شركة توصيل.'
                : 'All warehouse, carrier and delivery statuses are simulated, not received from Odoo or a carrier.'}</p>
            <div className="card mb-3"><div className="card-body">
                <p>{ar ? 'العميل:' : 'Customer:'} <strong>{DEMO_NAME}</strong></p>
                <p>{ar ? 'رقم الطلب:' : 'Order:'} <bdi>{DEMO_ORDER}</bdi></p>
                <p>{ar ? 'شركة النقل: AutoGate Test Courier' : 'Courier: AutoGate Test Courier'}</p>
                <p>{ar ? 'رقم التتبع التجريبي:' : 'Fictional tracking:'} <bdi>{DEMO_TRACKING}</bdi></p>
                <ol>{milestones.map((label, index) => <li key={label}
                    className={index <= d.deliveryStep ? 'font-weight-bold mb-2' : 'text-muted mb-2'}>
                    {label} {index <= d.deliveryStep ? '✓' : ''}
                </li>)}</ol>
                {d.deliveryStep < 4 && <React.Fragment>
                    <StoreDemoApiStep step={d.deliveryStep < 2 ? 10 : 11} completed={stepReviewed}
                        onContinue={() => setStepReviewed(true)} />
                    {stepReviewed && <button type="button" className="btn btn-primary" id="store-tracking-next" onClick={next}>
                        {ar ? 'عرض مرحلة الشحن التالية (تجريبي)' : 'Show next simulated shipping milestone'}
                    </button>}
                </React.Fragment>}
                {d.deliveryStep === 4 && <React.Fragment>
                    <StoreDemoApiStep step={12} completed={receiptReviewed} onContinue={() => setReceiptReviewed(true)} />
                    {receiptReviewed && <section className="border rounded p-3 mt-3">
                    <h2 className="h5">{ar ? 'إيصال تجريبي — ليس فاتورة ضريبية' : 'Sample receipt — not a tax invoice'}</h2>
                    <p>{ar ? 'رقم المستند:' : 'Receipt:'} <bdi>{DEMO_INVOICE}</bdi></p>
                    <p>{ar ? 'فرامل أمامية Audi A8 2023 — عدد ' : 'Audi A8 2023 sample brake pads — Qty '}{d.quantity}</p>
                    <table className="table table-sm"><tbody>
                        <tr><td>{ar ? 'القطع' : 'Items'}</td><td>{money(mockQuote(d).item, d.market, ar)}</td></tr>
                        <tr><td>{ar ? 'ضريبة اختبارية' : 'Mock tax'}</td><td>{money(mockQuote(d).tax, d.market, ar)}</td></tr>
                        <tr><td>{ar ? 'شحن اختباري' : 'Mock shipping'}</td><td>{money(mockQuote(d).freight, d.market, ar)}</td></tr>
                        <tr><th>{ar ? 'الإجمالي الوهمي' : 'Fictional total'}</th><th>{money(mockQuote(d).total, d.market, ar)}</th></tr>
                    </tbody></table>
                    <p className="small text-danger">{ar ? 'لا يُعتد بهذا المستند ضريبيًا أو ماليًا.' : 'No fiscal or financial validity.'}</p>
                    <button type="button" className="btn btn-secondary mr-2 mb-2" onClick={() => window.print()}>
                        {ar ? 'طباعة إيصال التجربة' : 'Print sample receipt'}
                    </button>
                    <button type="button" className="btn btn-outline-secondary mb-2" onClick={() => setReturned(true)}>
                        {ar ? 'طلب إرجاع وهمي' : 'Simulate return request'}
                    </button>
                    {returned && <p className="alert alert-info">{ar ? 'تم تسجيل طلب إرجاع في المحاكاة فقط.' : 'Return request simulated in browser only.'}</p>}
                </section>}
                </React.Fragment>}
            </div></div>
            <button type="button" className="btn btn-outline-secondary" onClick={() => {
                resetStoreDemo(); router.push('/account/login');
            }}>{ar ? 'بدء رحلة شراء جديدة' : 'Start a new purchase journey'}</button>
        </main>
        <BlockSpace layout="before-footer" />
    </React.Fragment>;
}
