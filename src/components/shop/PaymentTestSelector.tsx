import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import {
    AutoGateMarket, gatewaySuggestions, getAutoGateMarket, MARKET_CHANGED, paymentSuggestions,
} from '~/services/commerce/market';

// UX simulation only: never captures card details, charges funds, or creates an order.
export default function PaymentTestSelector({ market: controlledMarket }: { market?: AutoGateMarket }) {
    const { locale } = useIntl();
    const ar = locale === 'ar';
    const [storedMarket, setStoredMarket] = useState<AutoGateMarket>('SA');
    const [gateway, setGateway] = useState('');
    const [method, setMethod] = useState('');
    const [confirmed, setConfirmed] = useState(false);
    const market = controlledMarket || storedMarket;
    useEffect(() => {
        const sync = () => setStoredMarket(getAutoGateMarket());
        sync();
        window.addEventListener(MARKET_CHANGED, sync);
        return () => window.removeEventListener(MARKET_CHANGED, sync);
    }, []);
    useEffect(() => {
        setGateway('');
        setMethod('');
        setConfirmed(false);
    }, [market]);
    const gatewayList = gatewaySuggestions[market];
    const methodList = paymentSuggestions[market];
    return (
        <section className="card my-3" aria-label={ar ? 'محاكاة خيارات الدفع' : 'Payment option simulation'}>
            <div className="card-body">
                <h3 className="card-title h5">{ar ? 'وسائل الدفع – وضع الاختبار' : 'Payment methods – TEST MODE'}</h3>
                <p className="alert alert-warning" role="status">
                    {ar
                        ? 'هذا القسم الآن تحت الاختبار وليس للدفع النهائي. لا تُدخل بيانات بطاقتك. لن يُخصم أي مبلغ ولن يُنشأ طلب أو إيصال دفع.'
                        : 'This section is under testing and NOT for final payment. Do not enter card details. No funds will be charged and no order or payment receipt will be created.'}
                </p>
                <div className="form-group">
                    <label htmlFor="autogate-test-gateway">{ar ? 'بوابة الدفع (اختيار تجريبي)' : 'Gateway (test selection)'}</label>
                    <select id="autogate-test-gateway" className="form-control" value={gateway}
                        onChange={(e) => { setGateway(e.target.value); setConfirmed(false); }}>
                        <option value="">{ar ? 'اختر بوابة الدفع' : 'Select a gateway'}</option>
                        {gatewayList.map((p) => <option key={p.code} value={p.code}>{ar ? p.ar : p.en}</option>)}
                    </select>
                </div>
                <div className="form-group">
                    <label htmlFor="autogate-test-method">{ar ? 'طريقة الدفع (اختيار تجريبي)' : 'Method (test selection)'}</label>
                    <select id="autogate-test-method" className="form-control" value={method}
                        onChange={(e) => { setMethod(e.target.value); setConfirmed(false); }}>
                        <option value="">{ar ? 'اختر طريقة الدفع' : 'Select a payment method'}</option>
                        {methodList.map((m) => <option key={m.code} value={m.code}>{ar ? m.ar : m.en}</option>)}
                    </select>
                </div>
                <p className="small text-muted">
                    {ar
                        ? 'قائمة الخيارات للتجربة فقط؛ لا تعني أن البوابة المختارة تدعم هذه الطريقة أو أنها مرتبطة بالموقع.'
                        : 'Selection preview only: the chosen gateway may not support this method and is not connected to this store.'}
                </p>
                <button type="button" className="btn btn-secondary" disabled={!gateway || !method}
                    onClick={() => setConfirmed(true)}>
                    {ar ? 'اختبار اختيار وسيلة الدفع (بدون دفع)' : 'Test method selection (no payment)'}
                </button>
                {confirmed && <p className="alert alert-info mt-3" role="status">
                    {ar
                        ? 'تم اختبار عرض الاختيار في المتصفح فقط. لم يُرسل طلب إلى بوابة الدفع ولم تحدث أي عملية مالية.'
                        : 'Browser selection test completed only. No payment gateway request or financial transaction occurred.'}
                </p>}
            </div>
        </section>
    );
}
