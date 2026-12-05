import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import StoreDemoApiStep from '~/components/shop/StoreDemoApiStep';
import AppLink from '~/components/shared/AppLink';
import PageTitle from '~/components/shared/PageTitle';
import BlockSpace from '~/components/blocks/BlockSpace';
import { DEMO_SKU, DEMO_STOCK, StoreDemo, demoSearchUrl, mockQuote, money,
    readStoreDemo, resetStoreDemo, updateStoreDemo } from '~/services/commerce/storefrontDemo';

// Native Cart route with a browser-only item. Deliberately separate from Odoo cart and Redux store.
export default function StoreDemoCart() {
    const router = useRouter();
    const ar = router.locale === 'ar';
    const [d, setD] = useState<StoreDemo | null>(null);
    const [stockReviewed, setStockReviewed] = useState(false);
    useEffect(() => { setD(readStoreDemo()); }, []);
    if (!d) return null;
    const price = d.market === 'SA' ? 50 : 350;
    const subtotal = mockQuote(d).item;
    const update = (change: Partial<StoreDemo>) => {
        const next = { ...d, simulatedPaidAmount: 0, ...change };
        updateStoreDemo({ simulatedPaidAmount: 0, ...change });
        setD(next);
    };
    return <React.Fragment>
        <PageTitle>{ar ? 'سلة التسوق — اختبار شراء Audi' : 'Shopping Cart — Audi test purchase'}</PageTitle>
        <BlockSpace layout="after-header" />
        <main className="container py-4" dir={ar ? 'rtl' : 'ltr'}>
            <h1>{ar ? 'سلة التسوق' : 'Shopping Cart'}</h1>
            <p className="alert alert-warning" role="status">
                {ar ? 'طلب تجريبي فقط داخل صفحة السلة الأصلية. لا يوجد مخزون محجوز أو سعر معتمد أو طلب Odoo.'
                    : 'TEST MODE in the original cart route. No reserved stock, authorized price or Odoo order.'}
            </p>
            <div className="table-responsive"><table className="table">
                <thead><tr><th>{ar ? 'القطعة' : 'Part'}</th><th>{ar ? 'سعر تجريبي' : 'Mock unit price'}</th><th>{ar ? 'الكمية' : 'Qty'}</th><th>{ar ? 'الإجمالي' : 'Subtotal'}</th><th>{ar ? 'إزالة' : 'Remove'}</th></tr></thead>
                <tbody><tr>
                    <td><strong>{ar ? 'تيل فرامل أمامي تجريبي — Audi A8 2023' : 'Demo front brake pads — Audi A8 2023'}</strong>
                        <p className="small text-muted">{DEMO_SKU} — {ar ? 'التوافق غير مؤكد' : 'Fitment unverified'}</p></td>
                    <td>{money(price, d.market, ar)}</td>
                    <td><select id="store-cart-quantity" className="form-control" style={{ minWidth: 70 }} value={d.quantity}
                        onChange={e => update({ quantity: Number(e.target.value) })}>
                        {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
                    </select></td>
                    <td>{money(subtotal, d.market, ar)}</td>
                    <td><button type="button" className="btn btn-secondary btn-sm" onClick={() => {
                        update({ added: false }); router.push(demoSearchUrl);
                    }}>{ar ? 'إزالة' : 'Remove'}</button></td>
                </tr></tbody>
            </table></div>
            <p>{ar ? 'توافر افتراضي:' : 'Mock availability:'} {DEMO_STOCK} {ar ? 'قطعة' : 'units'}</p>
            <div className="card my-3"><div className="card-body">
                <label htmlFor="store-cart-market">{ar ? 'بلد الشراء وعملة الاختبار' : 'Test market and currency'}</label>
                <select id="store-cart-market" value={d.market} className="form-control" style={{ maxWidth: 280 }}
                    onChange={e => update({ market: e.target.value === 'EG' ? 'EG' : 'SA', city: '', payment: '', simulatedPaidAmount: 0 })}>
                    <option value="SA">{ar ? 'السعودية (SAR)' : 'Saudi Arabia (SAR)'}</option>
                    <option value="EG">{ar ? 'مصر (EGP)' : 'Egypt (EGP)'}</option>
                </select>
                <p className="mt-3"><strong>{ar ? 'قيمة القطع التجريبية: ' : 'Fictional items subtotal: '}{money(subtotal, d.market, ar)}</strong></p>
                <StoreDemoApiStep step={5} completed={stockReviewed} onContinue={() => setStockReviewed(true)} />
                {stockReviewed && <button type="button" className="btn btn-primary" onClick={() => router.push('/cart/checkout')}>
                    {ar ? 'متابعة إتمام الشراء' : 'Proceed to checkout'}
                </button>}
                {' '}<AppLink href={demoSearchUrl} className="btn btn-secondary">{ar ? 'متابعة التسوق' : 'Continue shopping'}</AppLink>
                {' '}<button type="button" className="btn btn-outline-secondary" onClick={() => {
                    resetStoreDemo(); router.push('/account/login');
                }}>{ar ? 'بدء تجربة جديدة' : 'Start a fresh demo'}</button>
            </div></div>
        </main>
        <BlockSpace layout="before-footer" />
    </React.Fragment>;
}
