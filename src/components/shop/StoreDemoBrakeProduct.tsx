import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import StoreDemoApiStep from '~/components/shop/StoreDemoApiStep';
import { DEMO_SKU, DEMO_STOCK, money, readStoreDemo, StoreDemo, updateStoreDemo, isHassanDemoActive, HASSAN_DEMO_ENTRY } from '~/services/commerce/storefrontDemo';

// Product card shown in the normal shop results view, not the separate Audi step wizard.
export default function StoreDemoBrakeProduct() {
    const router = useRouter();
    const ar = router.locale === 'ar';
    const [data, setData] = useState<StoreDemo | null>(null);
    const [enabled, setEnabled] = useState(false);
    const [vehicleChecked, setVehicleChecked] = useState(false);
    const [fitmentChecked, setFitmentChecked] = useState(false);
    useEffect(() => { setData(readStoreDemo()); setEnabled(isHassanDemoActive()); }, []);
    const d = data || readStoreDemo();
    const price = d.market === 'SA' ? 50 : 350;
    if (!enabled) return <div className="container py-5" role="status">{ar ? 'هذا المنتج مخصص لاختبار حسن جودة فقط، ولا يُعرض كقطعة للبيع العام.' : 'This item is limited to the Hassan Goda test and is not for public sale.'}</div>;
    return <section className="container my-4" dir={ar ? 'rtl' : 'ltr'}>
        <div className="alert alert-warning" role="status">{ar
            ? 'قطعة تجربة داخل نتائج البحث الأصلية. السعر والمخزون وتوافق Audi A8 2023 غير مؤكدة من Odoo. لا يمكن الدفع الحقيقي.'
            : 'TEST product inside real search results. Price, stock and Audi A8 2023 fitment are not verified by Odoo. No real payment.'}</div>
        <article className="card mb-4">
            <div className="card-body">
                <p className="badge badge-info">TEST PRODUCT — DEMO ONLY</p>
                <h2>{ar ? 'تيل فرامل أمامي تجريبي — Audi A8 موديل 2023' : 'Sample front brake pads — Audi A8 2023'}</h2>
                <p>{ar ? 'رقم القطعة التجريبي:' : 'Demo SKU:'} <bdi>{DEMO_SKU}</bdi></p>
                <p>{ar ? 'السيارة: Audi A8 / سنة 2023. ملاءمة القطعة لم يتم التحقق منها' : 'Vehicle: Audi A8 / 2023. Fitment has NOT been verified'}</p>
                <p>{ar ? 'مخزون تجريبي:' : 'Fictional stock:'} {DEMO_STOCK}</p>
                <strong className="h4">{money(price, d.market, ar)}</strong>
                <div className="form-group mt-3" style={{ maxWidth: 220 }}>
                    <label htmlFor="store-demo-qty">{ar ? 'الكمية المطلوبة' : 'Quantity'}</label>
                    <select id="store-demo-qty" className="form-control" value={d.quantity}
                        onChange={(e) => {
                            const quantity = Number(e.target.value);
                            updateStoreDemo({ quantity });
                            setData({ ...d, quantity });
                        }}>
                        {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                </div>
                {!d.registered && <p role="alert" className="alert alert-info">{ar
                    ? 'يجب التسجيل أولًا في صفحة الحساب، ثم العودة للبحث.'
                    : 'Register in the account page before adding the sample item.'}</p>}
                <StoreDemoApiStep step={3} completed={vehicleChecked}
                    onContinue={() => setVehicleChecked(true)} />
                {vehicleChecked && <StoreDemoApiStep step={4} completed={fitmentChecked}
                    onContinue={() => setFitmentChecked(true)} />}
                {fitmentChecked && <button type="button" className="btn btn-primary" onClick={() => {
                    if (!d.registered) { router.push(HASSAN_DEMO_ENTRY); return; }
                    updateStoreDemo({ added: true, ordered: false, deliveryStep: 0 });
                    router.push('/cart');
                }}>{d.registered ? (ar ? 'إضافة إلى السلة الأصلية' : 'Add to storefront cart') : (ar ? 'التسجيل قبل الشراء' : 'Register before adding')}</button>}
            </div>
        </article>
    </section>;
}
