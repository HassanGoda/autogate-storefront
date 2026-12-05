import React, { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useIntl } from 'react-intl';
import MarketSelector from '~/components/shop/MarketSelector';
import PaymentTestSelector from '~/components/shop/PaymentTestSelector';
import {
    AutoGateMarket, currencyForMarket, gatewaySuggestions, getAutoGateMarket, paymentSuggestions,
} from '~/services/commerce/market';

export default function CheckoutPayments() {
    const intl = useIntl();
    const ar = intl.locale === 'ar';
    const { watch, setValue } = useFormContext();
    const market: AutoGateMarket = watch('billingAddress.country') === 'EG' ? 'EG' : 'SA';
    const currency = currencyForMarket(market);
    useEffect(() => {
        const selected = getAutoGateMarket();
        setValue('billingAddress.country', selected);
        setValue('shippingAddress.country', selected);
        setValue('payment', '');
    }, [setValue]);
    return (
        <div className="checkout__payment-methods payment-methods">
            <MarketSelector value={market} onChange={(next) => {
                setValue('billingAddress.country', next);
                setValue('shippingAddress.country', next);
                setValue('payment', '');
            }} />
            <p className="alert alert-info" role="status">
                {ar
                    ? `السوق: ${market === 'SA' ? 'السعودية' : 'مصر'} · عملة الدفع المطلوبة: ${currency}. الوسائل أدناه خيارات محتملة وليست مفعّلة بعد.`
                    : `Market: ${market === 'SA' ? 'Saudi Arabia' : 'Egypt'} · Requested payment currency: ${currency}. These are candidate methods, not enabled payment options.`}
            </p>
            <PaymentTestSelector market={market} />
            <h4 className="h6">{ar ? 'وسائل دفع محلية ودولية مرشحة' : 'Candidate local and international payment methods'}</h4>
            <ul className="list-group mb-3">
                {paymentSuggestions[market].map((method) => (
                    <li key={method.code} className="list-group-item d-flex align-items-center justify-content-between">
                        <span>{ar ? method.ar : method.en}</span>
                        <span className="text-muted small">{ar ? 'بانتظار التفعيل' : 'Not activated'}</span>
                    </li>
                ))}
            </ul>
            <h4 className="h6">{ar ? 'شركات بوابات الدفع المقترحة للتكامل' : 'Candidate payment gateway providers'}</h4>
            <ul className="list-group mb-3">
                {gatewaySuggestions[market].map((gateway) => (
                    <li key={gateway.code} className="list-group-item d-flex align-items-center justify-content-between">
                        <span>{ar ? gateway.ar : gateway.en}</span>
                        <span className="text-muted small">{ar ? 'يتطلب اتفاقية وربط API' : 'Contract and API required'}</span>
                    </li>
                ))}
            </ul>
            <p className="small text-muted">
                {ar
                    ? 'تحديد البلد والعملة لا يفعّل تحصيل الأموال. يجب توفر حساب تاجر مناسب لكل سوق، وأسعار Odoo المعتمدة، وربط دفع آمن قبل إطلاق الطلبات.'
                    : 'Country/currency selection does not enable charging. A compatible merchant account, Odoo currency quotation and secure payment integration are required.'}
            </p>
        </div>
    );
}
