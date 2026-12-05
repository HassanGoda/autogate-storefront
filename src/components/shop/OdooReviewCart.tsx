import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AppLink from '~/components/shared/AppLink';
import MarketSelector from '~/components/shop/MarketSelector';
import CommerceJourney from '~/components/shop/CommerceJourney';
import PaymentTestSelector from '~/components/shop/PaymentTestSelector';
import { AutoGateMarket, gatewaySuggestions, paymentSuggestions, getAutoGateMarket, MARKET_CHANGED } from '~/services/commerce/market';
import {
    OdooReviewItem, readOdooReview, REVIEW_CHANGED,
    removeOdooReview, setOdooReviewQuantity,
} from '~/services/commerce/odooReview';

export default function OdooReviewCart() {
    const { locale } = useRouter();
    const ar = locale === 'ar';
    const [items, setItems] = useState<OdooReviewItem[]>([]);
    const [market, setMarket] = useState<AutoGateMarket>('SA');
    useEffect(() => {
        const refresh = () => setItems(readOdooReview());
        refresh();
        window.addEventListener(REVIEW_CHANGED, refresh);
        const syncMarket = () => setMarket(getAutoGateMarket());
        syncMarket();
        window.addEventListener(MARKET_CHANGED, syncMarket);
        return () => { window.removeEventListener(REVIEW_CHANGED, refresh);
            window.removeEventListener(MARKET_CHANGED, syncMarket); };
    }, []);
    if (!items.length) return null;

    const indicative = items.reduce((sum, x) => sum + x.indicativePrice * x.quantity, 0);
    const currency = (value: number) => new Intl.NumberFormat(ar ? 'ar-SA' : 'en-SA',
        { currency: 'SAR', style: 'currency' }).format(value);
    return (
        <section className="container py-4" dir={ar ? 'rtl' : 'ltr'} aria-label={ar ? 'مراجعة قطع Odoo' : 'Odoo parts review'}>
            <h2>{ar ? 'مراجعة القطع المختارة من Odoo' : 'Review selected Odoo parts'}</h2>
            <CommerceJourney currentView="cart" />
            <MarketSelector />
            <p role="status" className="alert alert-warning">
                {ar
                    ? 'هذه قائمة مراجعة وليست طلب شراء. السعر استرشادي، والمخزون غير مؤكد، ولا يمكن الدفع أو إنشاء طلب قبل إكمال ربط Odoo.'
                    : 'This is a review list, not an order. Prices are indicative and stock is unverified. Payment and order creation are unavailable until Odoo integration is complete.'}
            </p>
            <div className="table-responsive">
                <table className="table">
                    <thead><tr>
                        <th>{ar ? 'القطعة' : 'Part'}</th>
                        <th>{ar ? 'رقم القطعة' : 'Part reference'}</th>
                        <th>{ar ? 'الكمية' : 'Quantity'}</th>
                        <th>{ar ? 'السعر الاسترشادي' : 'Indicative price'}</th>
                        <th>{ar ? 'إزالة' : 'Remove'}</th>
                    </tr></thead>
                    <tbody>
                        {items.map((item) => <tr key={item.partNumber}>
                            <td>{ar ? item.nameAr || item.nameEn : item.nameEn || item.nameAr}</td>
                            <td><bdi>{item.partNumber}</bdi></td>
                            <td>
                                <select className="form-control" style={{ maxWidth: 90 }}
                                    aria-label={(ar ? 'كمية ' : 'Quantity ') + item.partNumber}
                                    value={item.quantity}
                                    onChange={(event) => setOdooReviewQuantity(item.partNumber, Number(event.target.value))}>
                                    {Array.from({ length: 20 }, (_, i) => i + 1).map((v) =>
                                        <option key={v} value={v}>{v}</option>)}
                                </select>
                            </td>
                            <td>{market === 'SA' ? currency(item.indicativePrice * item.quantity) : (ar ? 'يتطلب سعرًا معتمدًا بالجنيه' : 'EGP quote required')}</td>
                            <td><button type="button" className="btn btn-sm btn-secondary"
                                onClick={() => removeOdooReview(item.partNumber)}>
                                {ar ? 'إزالة' : 'Remove'}
                            </button></td>
                        </tr>)}
                    </tbody>
                </table>
            </div>
            <p><strong>{ar ? 'مجموع استرشادي قبل أي شحن أو ضرائب إضافية: ' : 'Indicative subtotal, before shipping or additional tax: '}</strong>
                {market === 'SA' ? currency(indicative) : (ar ? 'غير متاح حتى تسعير Odoo بالجنيه المصري' : 'Unavailable until Odoo quotes in EGP')}
            </p>
            {market === 'EG' && <p role="status" className="alert alert-info">
                {ar ? 'تم اختيار مصر والجنيه المصري. لن نعرض أسعارًا محولة افتراضيًا من الريال؛ يلزم سعر EGP معتمد من Odoo.'
                    : 'Egypt / EGP selected. We will not fabricate converted SAR prices; an authoritative EGP quote is required.'}
            </p>}
            <p className="text-muted">
                {ar ? 'لا يتم حجز المخزون ولا تسجيل أي طلب في Odoo. هذا الرقم ليس عرض سعر نهائيًا.'
                    : 'No stock is reserved and no order is created in Odoo. This is not a final quotation.'}
            </p>
            <PaymentTestSelector market={market} />
            <div className="row my-3">
                <div className="col-md-6 mb-3">
                    <h3 className="h6">{ar ? 'طرق الدفع المحلية المرشحة' : 'Candidate local payment methods'}</h3>
                    <ul className="list-group">
                        {paymentSuggestions[market].map((method) => <li key={method.code} className="list-group-item">
                            {ar ? method.ar : method.en} <span className="text-muted small"> · {ar ? 'غير مفعّل' : 'Not activated'}</span>
                        </li>)}
                    </ul>
                </div>
                <div className="col-md-6 mb-3">
                    <h3 className="h6">{ar ? 'بوابات الدفع المتاحة كخيارات للتعاقد' : 'Gateway integration options'}</h3>
                    <ul className="list-group">
                        {gatewaySuggestions[market].map((provider) => <li key={provider.code} className="list-group-item">
                            {ar ? provider.ar : provider.en} <span className="text-muted small"> · {ar ? 'بانتظار الربط' : 'Integration pending'}</span>
                        </li>)}
                    </ul>
                </div>
            </div>
            <button type="button" className="btn btn-primary" disabled>
                {ar ? 'إتمام الشراء غير متاح حتى تفعيل خدمات Odoo' : 'Checkout unavailable until Odoo services are enabled'}
            </button>
            {' '}
            <AppLink href="/catalog/products" className="btn btn-secondary">
                {ar ? 'متابعة تصفح القطع' : 'Continue browsing parts'}
            </AppLink>
        </section>
    );
}
