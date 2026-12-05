import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import PageTitle from '~/components/shared/PageTitle';
import BlockSpace from '~/components/blocks/BlockSpace';
import AppLink from '~/components/shared/AppLink';
import { DEMO_EMAIL, DEMO_NAME, DEMO_ORDER, StoreDemo,
    mockQuote, money, readStoreDemo, updateStoreDemo } from '~/services/commerce/storefrontDemo';

export default function StoreDemoCheckout() {
    const router = useRouter();
    const ar = router.locale === 'ar';
    const [data, setData] = useState<StoreDemo | null>(null);
    const [consent, setConsent] = useState(false);
    useEffect(() => { setData(readStoreDemo()); }, []);
    if (!data) return null;
    const d = data;
    const quote = mockQuote(d);
    const cities = d.market === 'SA' ? ['الرياض', 'جدة', 'الدمام'] : ['القاهرة', 'الجيزة', 'الإسكندرية'];
    const paymentMethods = d.market === 'SA'
        ? [{ value: 'mada', label: 'mada / مدى — TEST' }, { value: 'visa', label: 'Visa — TEST' }, { value: 'applepay', label: 'Apple Pay — TEST' }]
        : [{ value: 'Fawry', label: 'Fawry / فوري — TEST' }, { value: 'meeza', label: 'Meeza / ميزة — TEST' }, { value: 'visa', label: 'Visa — TEST' }];
    const update = (change: Partial<StoreDemo>) => {
        setData({ ...d, ...change });
        updateStoreDemo(change);
    };
    return <React.Fragment>
        <PageTitle>{ar ? 'إتمام الشراء — اختبار' : 'Checkout — TEST MODE'}</PageTitle>
        <BlockSpace layout="after-header" />
        <main className="container py-4" dir={ar ? 'rtl' : 'ltr'}>
            <h1>{ar ? 'إتمام الشراء' : 'Checkout'}</h1>
            <p className="alert alert-warning" role="status">
                {ar ? 'حركة شراء تمثيلية عبر صفحة إتمام الشراء الأصلية. لا يوجد تحصيل مالي أو إنشاء طلب Odoo أو فاتورة ضريبية.'
                    : 'Simulated checkout on the original store page. No real charge, Odoo order, or tax invoice.'}
            </p>
            <div className="row">
                <div className="col-lg-7">
                    <div className="card mb-3"><div className="card-body">
                        <h2 className="h5">{ar ? 'بيانات العميل والشحن' : 'Customer and shipping details'}</h2>
                        <div className="form-group"><label htmlFor="store-checkout-name">{ar ? 'المستلم' : 'Recipient'}</label>
                            <input id="store-checkout-name" className="form-control" value={DEMO_NAME} readOnly /></div>
                        <div className="form-group"><label htmlFor="store-checkout-email">{ar ? 'البريد الإلكتروني' : 'Email'}</label>
                            <input id="store-checkout-email" className="form-control" value={DEMO_EMAIL} readOnly /></div>
                        <div className="form-group"><label htmlFor="store-checkout-city">{ar ? 'المدينة التجريبية' : 'Demo city'}</label>
                            <select id="store-checkout-city" className="form-control" value={d.city}
                                onChange={e => update({ city: e.target.value })}>
                                <option value="">{ar ? 'اختر المدينة' : 'Select city'}</option>
                                {cities.map(city => <option key={city} value={city}>{city}</option>)}
                            </select></div>
                        <div className="form-group"><label htmlFor="store-checkout-address">{ar ? 'العنوان التجريبي — غير حقيقي' : 'Fictional address'}</label>
                            <input id="store-checkout-address" className="form-control" value="Test Street, Demo Building 01" readOnly /></div>
                        <div className="form-group"><label htmlFor="store-checkout-shipping">{ar ? 'نوع الشحن' : 'Shipping service'}</label>
                            <select id="store-checkout-shipping" className="form-control" value={d.shipping}
                                onChange={e => update({ shipping: e.target.value === 'express' ? 'express' : 'standard' })}>
                                <option value="standard">{ar ? 'عادي — تجريبي' : 'Standard — test'}</option>
                                <option value="express">{ar ? 'سريع — تجريبي' : 'Express — test'}</option>
                            </select></div>
                    </div></div>
                </div>
                <div className="col-lg-5">
                    <div className="card mb-3"><div className="card-body">
                        <h2 className="h5">{ar ? 'مراجعة الطلب' : 'Order summary'}</h2>
                        <p>{ar ? 'فرامل أمامية تجريبية Audi A8 2023' : 'Sample Audi A8 2023 front brake pads'} × {d.quantity}</p>
                        <table className="table table-sm"><tbody>
                            <tr><td>{ar ? 'قيمة القطع' : 'Items'}</td><td>{money(quote.item, d.market, ar)}</td></tr>
                            <tr><td>{ar ? 'ضريبة وهمية للاختبار' : 'Mock tax'}</td><td>{money(quote.tax, d.market, ar)}</td></tr>
                            <tr><td>{ar ? 'شحن وهمي' : 'Mock delivery'}</td><td>{money(quote.freight, d.market, ar)}</td></tr>
                            <tr><th>{ar ? 'الإجمالي التجريبي' : 'Fictional total'}</th><th>{money(quote.total, d.market, ar)}</th></tr>
                        </tbody></table>
                        <div className="form-group"><label htmlFor="store-checkout-payment">{ar ? 'طريقة الدفع التجريبية' : 'Demo payment method'}</label>
                            <select id="store-checkout-payment" className="form-control" value={d.payment}
                                onChange={e => update({ payment: e.target.value })}>
                                <option value="">{ar ? 'اختر وسيلة الدفع' : 'Select method'}</option>
                                {paymentMethods.map(m => <option value={m.value} key={m.value}>{m.label}</option>)}
                            </select></div>
                        <label className="d-block mb-3">
                            <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />{' '}
                            {ar ? 'أفهم أن الطلب والدفع والشحن بيانات تجريبية فقط.' : 'I understand this order and payment are simulation only.'}
                        </label>
                        <button type="button" className="btn btn-primary btn-block" id="store-checkout-place"
                            disabled={!d.registered || !d.added || !d.city || !d.payment || !consent}
                            onClick={() => {
                                updateStoreDemo({ ordered: true, deliveryStep: 0 });
                                router.push('/cart/checkout/' + DEMO_ORDER);
                            }}>
                            {ar ? 'تأكيد الشراء التجريبي دون دفع' : 'Place test order — no charge'}
                        </button>
                        <AppLink href="/cart" className="btn btn-secondary btn-block">{ar ? 'الرجوع للسلة' : 'Back to cart'}</AppLink>
                    </div></div>
                </div>
            </div>
        </main>
        <BlockSpace layout="before-footer" />
    </React.Fragment>;
}
