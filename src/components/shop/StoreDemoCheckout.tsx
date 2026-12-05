import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import StoreDemoApiStep from '~/components/shop/StoreDemoApiStep';
import PageTitle from '~/components/shared/PageTitle';
import BlockSpace from '~/components/blocks/BlockSpace';
import AppLink from '~/components/shared/AppLink';
import { DEMO_EMAIL, DEMO_NAME, DEMO_ORDER, StoreDemo,
    mockQuote, money, readStoreDemo, updateStoreDemo, SA_FULL_ONLINE_METHODS,
    isSimulatedFullPayment } from '~/services/commerce/storefrontDemo';

export default function StoreDemoCheckout() {
    const router = useRouter();
    const ar = router.locale === 'ar';
    const [data, setData] = useState<StoreDemo | null>(null);
    const [consent, setConsent] = useState(false);
    const [addressReviewed, setAddressReviewed] = useState(false);
    const [quoteReviewed, setQuoteReviewed] = useState(false);
    const [paymentReviewed, setPaymentReviewed] = useState(false);
    useEffect(() => { setData(readStoreDemo()); }, []);
    if (!data) return null;
    const d = data;
    const quote = mockQuote(d);
    const cities = d.market === 'SA' ? ['الرياض', 'جدة', 'الدمام'] : ['القاهرة', 'الجيزة', 'الإسكندرية'];
    const paymentMethods = d.market === 'SA'
        ? SA_FULL_ONLINE_METHODS
        : [{ value: 'Fawry', label: 'Fawry / فوري — TEST' }, { value: 'meeza', label: 'Meeza / ميزة — TEST' }, { value: 'visa', label: 'Visa — TEST' }];
    const update = (change: Partial<StoreDemo>) => {
        const next = { ...d, ...change };
        setData(next);
        updateStoreDemo(change);
        if (Object.prototype.hasOwnProperty.call(change, 'city')
            || Object.prototype.hasOwnProperty.call(change, 'shipping')) {
                setConsent(false);
                setAddressReviewed(false);
                setQuoteReviewed(false);
                setPaymentReviewed(false);
        } else if (Object.prototype.hasOwnProperty.call(change, 'payment')) {
                setConsent(false);
                setPaymentReviewed(false);
        }
    };
    const fullPaid = isSimulatedFullPayment(d);
    const SaudiCheckout = d.market === 'SA';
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
                                onChange={e => update({ city: e.target.value, simulatedPaidAmount: 0 })}>
                                <option value="">{ar ? 'اختر المدينة' : 'Select city'}</option>
                                {cities.map(city => <option key={city} value={city}>{city}</option>)}
                            </select></div>
                        <div className="form-group"><label htmlFor="store-checkout-address">{ar ? 'العنوان التجريبي — غير حقيقي' : 'Fictional address'}</label>
                            <input id="store-checkout-address" className="form-control" value="Test Street, Demo Building 01" readOnly /></div>
                        <div className="form-group"><label htmlFor="store-checkout-shipping">{ar ? 'نوع الشحن' : 'Shipping service'}</label>
                            <select id="store-checkout-shipping" className="form-control" value={d.shipping}
                                onChange={e => update({ shipping: e.target.value === 'express' ? 'express' : 'standard', simulatedPaidAmount: 0 })}>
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
                        <StoreDemoApiStep step={6} completed={addressReviewed} disabled={!d.city}
                            onContinue={() => setAddressReviewed(true)} />
                        {addressReviewed && <StoreDemoApiStep step={7} completed={quoteReviewed}
                            onContinue={() => setQuoteReviewed(true)} />}
                        {quoteReviewed && <div className="form-group"><label htmlFor="store-checkout-payment">{ar ? 'طريقة الدفع التجريبية' : 'Demo payment method'}</label>
                            <select id="store-checkout-payment" className="form-control" value={d.payment}
                                onChange={e => update({ payment: e.target.value, simulatedPaidAmount: 0 })}>
                                <option value="">{ar ? 'اختر وسيلة الدفع' : 'Select method'}</option>
                                {paymentMethods.map(m => <option value={m.value} key={m.value}>{m.label}</option>)}
                            </select></div>}
                        {quoteReviewed && SaudiCheckout && <div className="border rounded p-3 my-3">
                            <h3 className="h6">{ar ? 'سياسة السداد السعودي: 100% إلكتروني مسبقًا' : 'Saudi payment policy: 100% online in advance'}</h3>
                            <p className="small mb-2">{ar
                                ? 'لا يُسمح بالدفع النقدي عند الاستلام، أو الدفعات الجزئية، أو التقسيط في هذه الرحلة. يجب أن يساوي مبلغ الدفع إجمالي القطع والضريبة والشحن كاملًا.'
                                : 'No cash on delivery, partial payments or installments. Full item, tax and shipping total is required before confirmation.'}</p>
                            <p><strong>{ar ? 'المبلغ المطلوب سداده بالكامل: ' : 'Full amount due: '}{money(quote.total, 'SA', ar)}</strong></p>
                            <button type="button" id="store-checkout-simulate-full-payment" className="btn btn-outline-primary"
                                disabled={!d.city || !d.payment || fullPaid}
                                onClick={() => update({ simulatedPaidAmount: quote.total })}>
                                {ar ? 'محاكاة سداد كامل المبلغ إلكترونيًا (دون خصم)' : 'Simulate full online payment (no charge)'}
                            </button>
                            <p className={'small mt-2 ' + (fullPaid ? 'text-success' : 'text-muted')} role="status">
                                {fullPaid
                                    ? (ar ? 'اكتملت محاكاة سداد 100% من الإجمالي. لم تُرسل عملية إلى بوابة دفع.' : '100% simulated online payment completed. No gateway transaction occurred.')
                                    : (ar ? 'لم تُحاكَ عملية سداد المبلغ كاملًا بعد. لا يمكن تأكيد الطلب.' : 'Full-payment simulation not completed; order confirmation is blocked.')}
                            </p>
                        </div>}
                        {quoteReviewed && <StoreDemoApiStep step={8} completed={paymentReviewed}
                            disabled={!d.payment || (SaudiCheckout && !fullPaid)}
                            onContinue={() => setPaymentReviewed(true)} />}
                        <label className="d-block mb-3">
                            <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />{' '}
                            {ar ? 'أفهم أن الطلب والدفع والشحن بيانات تجريبية فقط.' : 'I understand this order and payment are simulation only.'}
                        </label>
                        <button type="button" className="btn btn-primary btn-block" id="store-checkout-place"
                            disabled={!d.registered || !d.added || !d.city || !d.payment || !consent || !paymentReviewed || (SaudiCheckout && !fullPaid)}
                            onClick={() => {
                                if (SaudiCheckout && !isSimulatedFullPayment(readStoreDemo())) return;
                                updateStoreDemo({ ordered: true, deliveryStep: 0 });
                                router.push('/cart/checkout/' + DEMO_ORDER);
                            }}>
                            {ar ? 'تأكيد طلب تجريبي بعد محاكاة السداد الكامل' : 'Confirm test order after full-payment simulation'}
                        </button>
                        <AppLink href="/cart" className="btn btn-secondary btn-block">{ar ? 'الرجوع للسلة' : 'Back to cart'}</AppLink>
                    </div></div>
                </div>
            </div>
        </main>
        <BlockSpace layout="before-footer" />
    </React.Fragment>;
}
