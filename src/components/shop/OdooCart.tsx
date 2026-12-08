import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { ODOO_CART_CHANGED, OdooBasketItem, readOdooCart, removeOdooCartItem, updateOdooCartQuantity } from '~/services/commerce/odooCart';

// Real Odoo product references, stored only in this browser. This is NOT an Odoo order.
export default function OdooCart() {
    const router = useRouter();
    const path = (target: string) => (router.locale === 'ar' ? '/ar' : '') + target;
    const [items, setItems] = useState<OdooBasketItem[]>([]);
    const [locale, setLocale] = useState('ar');
    useEffect(() => {
        setLocale(document.documentElement.lang === 'en' ? 'en' : 'ar');
        const refresh = () => setItems(readOdooCart());
        refresh();
        window.addEventListener(ODOO_CART_CHANGED, refresh);
        return () => window.removeEventListener(ODOO_CART_CHANGED, refresh);
    }, []);
    const ar = locale !== 'en';
    const money = (n: number) => new Intl.NumberFormat(ar ? 'ar-SA-u-nu-latn' : 'en-SA', { style: 'currency', currency: 'SAR' }).format(n);
    const sum = items.reduce((total, item) => total + item.unit_price * item.quantity, 0);
    return <div className="container py-5" dir={ar ? 'rtl' : 'ltr'}>
        <nav className="mb-4"><a href={path("/catalog/products")}>{ar ? 'قطع الغيار' : 'Spare parts'}</a> / {ar ? 'السلة' : 'Cart'}</nav>
        <h1 className="h2 mb-4">{ar ? 'سلة المشتريات — مراجعة قطع Odoo' : 'Shopping cart — Odoo parts review'}</h1>
        <div role="status" className="alert alert-info">
            {ar
                ? 'هذه سلة مراجعة محفوظة على هذا المتصفح فقط، وليست طلبًا مؤكدًا. لم يتم حجز القطع في مخزون Odoo أو تنفيذ الدفع. الأسعار معروضة من بيانات الكتالوج عند الإضافة وتحتاج إعادة التحقق قبل الطلب.'
                : 'This browser-only review basket is not a confirmed order. No stock is reserved in Odoo and no payment is processed. Catalog prices were captured when added and require revalidation before checkout.'}
        </div>
        {items.length === 0 ? <p>{ar ? 'لا توجد قطع في سلة مراجعة Odoo.' : 'No Odoo parts in the basket.'}</p>
            : <div className="table-responsive"><table className="table table-bordered">
                <thead><tr>
                    <th>{ar ? 'القطعة' : 'Part'}</th>
                    <th>{ar ? 'السعر' : 'Price'}</th>
                    <th>{ar ? 'الكمية' : 'Quantity'}</th>
                    <th>{ar ? 'الإجمالي' : 'Line total'}</th>
                    <th>{ar ? 'حذف' : 'Remove'}</th>
                </tr></thead>
                <tbody>{items.map(item => <tr key={item.id}>
                    <td><a href={path('/odoo-parts/' + item.id + '?page=' + item.source_page)}>
                        {(ar ? item.name_ar || item.name_en : item.name_en || item.name_ar) || item.sku}
                    </a><div className="text-muted small">{ar ? 'رقم القطعة: ' : 'Part code: '}{item.sku || item.id}</div></td>
                    <td>{money(item.unit_price)}</td>
                    <td style={{ maxWidth: 130 }}><input type="number" lang="en" dir="ltr" className="form-control"
                        aria-label={ar ? 'كمية ' + item.sku : 'Quantity of ' + item.sku}
                        value={item.quantity} min={1} max={99} onChange={event => {
                            const quantity = Number(event.target.value);
                            if (Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= 99) {
                                updateOdooCartQuantity(item.id, quantity);
                            }
                        }} /></td>
                    <td>{money(item.unit_price * item.quantity)}</td>
                    <td><button type="button" className="btn btn-sm btn-secondary"
                        onClick={() => removeOdooCartItem(item.id)}>{ar ? 'حذف' : 'Remove'}</button></td>
                </tr>)}</tbody>
            </table></div>}
        <div className="row justify-content-end">
            <div className="col-12 col-md-5">
                <div className="card"><div className="card-body">
                    <h2 className="h5">{ar ? 'ملخص السلة' : 'Cart summary'}</h2>
                    <p>{ar ? 'عدد الوحدات المطلوبة: ' : 'Requested units: '}{items.reduce((s, i) => s + i.quantity, 0)}</p>
                    <p><strong>{ar ? 'المجموع المبدئي: ' : 'Preliminary subtotal: '}{money(sum)}</strong></p>
                    <p className="text-muted small">{ar
                        ? 'لا يشمل الشحن أو الضريبة إن لم تكن ضمن أسعار Odoo. السعر النهائي والمخزون يؤكدان من Odoo قبل الطلب.'
                        : 'Shipping and any tax not included in Odoo prices are excluded. Final availability and pricing require Odoo verification.'}</p>
                    {items.length > 0 ? <a href={path("/cart/checkout")} className="btn btn-primary btn-block">
                        {ar ? 'التالي: مراجعة العنوان والشحن' : 'Next: Address and shipping review'}
                    </a> : <button type="button" className="btn btn-primary btn-block" disabled>
                        {ar ? 'أضف قطعة لمتابعة المراجعة' : 'Add a part to continue reviewing'}
                    </button>}
                    <p className="small text-muted mt-2">{ar
                        ? 'هذه الخطوة تراجع العنوان والشحن فقط؛ لا تنشئ طلبًا ولا تخصم المخزون.'
                        : 'The next step reviews address and shipping only; it does not place an order or reserve stock.'}</p>
                </div></div>
            </div>
        </div>
        <div className="mt-4"><a href={path("/catalog/products")}>{ar ? 'الاستمرار في تصفح قطع الغيار' : 'Continue browsing parts'}</a></div>
    </div>;
}
