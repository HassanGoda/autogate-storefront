import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { addOdooCart } from '~/services/commerce/odooCart';

interface NamePair { name_ar?: string; name_en?: string; }
interface VehicleFitment {
    manufacturer?: NamePair;
    vehicle_model?: NamePair;
    start_year?: number | string;
    end_year?: number | string;
}
interface OdooPart {
    id?: number;
    name?: NamePair;
    default_code?: string | false;
    list_price?: number;
    image_url?: string | false;
    part_model?: VehicleFitment[];
    available_qty?: number | null;
    stock_status?: 'in_stock' | 'out_of_stock' | 'unknown';
}
interface OdooResponse { data?: OdooPart[]; }

export default function OdooPartDetail() {
    const router = useRouter();
    const ar = router.locale === 'ar';
    const path = (target: string) => (ar ? '/ar' : '') + target;
    const rawId = router.query.id;
    const rawPage = router.query.page;
    const id = typeof rawId === 'string' ? Number(rawId) : NaN;
    const page = typeof rawPage === 'string' ? Number(rawPage) : 1;
    const valid = Number.isSafeInteger(id) && id > 0
        && Number.isSafeInteger(page) && page >= 1 && page <= 100000;
    const [part, setPart] = useState<OdooPart | null>(null);
    const [busy, setBusy] = useState(true);
    const [error, setError] = useState('');
    const [imageFailed, setImageFailed] = useState(false);
    const [orderQuantity, setOrderQuantity] = useState(1);
    const [cartMessage, setCartMessage] = useState('');

    useEffect(() => {
        if (!router.isReady) return;
        if (!valid) {
            setError(ar ? 'رابط القطعة غير صحيح.' : 'Invalid product link.');
            setBusy(false);
            return;
        }
        const controller = new AbortController();
        setBusy(true);
        setError('');
        setPart(null);
        setImageFailed(false);
        setCartMessage('');
        // Read the original product record from Odoo; never substitute legacy demo inventory.
        fetch('/api/autogate/parts?page=' + page, { signal: controller.signal, cache: 'no-store' })
            .then((r) => { if (!r.ok) throw new Error('odoo_failure'); return r.json(); })
            .then((data: OdooResponse) => {
                const found = (data.data || []).find((item) => Number(item.id) === id);
                if (!found) {
                    setError(ar ? 'القطعة غير موجودة في صفحة Odoo المحددة.' : 'Part not found on the selected Odoo page.');
                } else {
                    setPart(found);
                }
            })
            .catch((e) => {
                if (e.name !== 'AbortError') setError(ar ? 'تعذر تحميل بيانات القطعة من Odoo.' : 'Unable to retrieve the part from Odoo.');
            })
            .finally(() => { if (!controller.signal.aborted) setBusy(false); });
        return () => controller.abort();
    }, [router.isReady, id, page, ar, valid]);

    const name = (ar ? part?.name?.name_ar || part?.name?.name_en
        : part?.name?.name_en || part?.name?.name_ar) || '';
    const sku = typeof part?.default_code === 'string' && part.default_code.trim()
        ? part.default_code : (part?.name?.name_en || '').match(/[0-9]{3,}/)?.[0] || '';
    const photo = typeof part?.image_url === 'string' && /^https?:\/\//.test(part.image_url)
        ? '/api/autogate/image?url=' + encodeURIComponent(part.image_url) : '';
    const price = typeof part?.list_price === 'number' && Number.isFinite(part.list_price)
        ? new Intl.NumberFormat(ar ? 'ar-SA-u-nu-latn' : 'en-SA', { style: 'currency', currency: 'SAR' }).format(part.list_price)
        : (ar ? 'غير متاح' : 'Unavailable');
    const qty = typeof part?.available_qty === 'number' && Number.isFinite(part.available_qty)
        && part.available_qty >= 0 ? part.available_qty : null;
    const stock = qty !== null ? (qty > 0
        ? (ar ? 'المتوفر: ' : 'Available: ') + qty
        : (ar ? 'غير متوفر حاليًا' : 'Out of stock'))
        : part?.stock_status === 'in_stock' ? (ar ? 'متوفر' : 'In stock')
            : part?.stock_status === 'out_of_stock' ? (ar ? 'غير متوفر' : 'Out of stock')
                : (ar ? 'لم يرسل Odoo كمية المخزون' : 'Odoo did not provide stock quantity');
    const carName = (pair?: NamePair) => (ar ? pair?.name_ar || pair?.name_en : pair?.name_en || pair?.name_ar) || '';
    const vehicles = Array.isArray(part?.part_model) ? part!.part_model! : [];
    const canAdd = !!part && typeof part.id === 'number' && Number.isSafeInteger(part.id) && part.id > 0
        && typeof part.list_price === 'number' && Number.isFinite(part.list_price) && part.list_price > 0
        && (qty === null || orderQuantity <= qty) && part.stock_status !== 'out_of_stock'
        && Number.isSafeInteger(orderQuantity) && orderQuantity >= 1 && orderQuantity <= 99;
    const addItem = () => {
        if (!part || !canAdd) return;
        const added = addOdooCart({
            id: part.id!, name_ar: part.name?.name_ar || '', name_en: part.name?.name_en || '',
            sku, unit_price: part.list_price!, quantity: orderQuantity,
            image_url: typeof part.image_url === 'string' ? part.image_url : null,
            source_page: page,
        });
        setCartMessage(added
            ? (ar ? 'تمت إضافة القطعة إلى سلة مراجعة الطلب المحلية. لم يتم حجز مخزون أو إرسال طلب إلى Odoo.'
                : 'Added to your local review basket. No stock reservation or Odoo order was created.')
            : (ar ? 'تعذر حفظ القطعة في السلة. تأكد من تفعيل التخزين المحلي بالمتصفح.'
                : 'Could not save to your basket. Check browser storage.'));
    };

    return <div className="container py-5" dir={ar ? 'rtl' : 'ltr'}>
        <nav className="mb-4" aria-label={ar ? 'التنقل' : 'Navigation'}>
            <a href={path("/catalog/products")}>{ar ? 'قطع الغيار' : 'Spare parts'}</a>
            <span> / </span>{ar ? 'تفاصيل القطعة' : 'Part details'}
        </nav>
        {busy && <p role="status">{ar ? 'جارٍ تحميل بيانات القطعة من Odoo...' : 'Loading Odoo part details...'}</p>}
        {!busy && error && <div className="alert alert-danger" role="alert">{error}</div>}
        {!busy && part && <div className="row">
            <div className="col-md-5 mb-4">
                <div className="border rounded p-4 text-center">
                    <img src={photo && !imageFailed ? photo : '/images/autogate-parts/ag-brake-pad-set.jpg'}
                        onError={() => setImageFailed(true)} alt={name}
                        style={{ maxWidth: '100%', maxHeight: 360, objectFit: 'contain' }} />
                    {(!photo || imageFailed) && <p className="text-muted small mt-2">
                        {ar ? 'صورة توضيحية لفئة قطع الغيار، وليست صورة مؤكدة لهذه القطعة'
                            : 'Category illustration, not verified as this exact SKU'}
                    </p>}
                </div>
            </div>
            <div className="col-md-7">
                <h1 className="h2 mb-3">{name}</h1>
                <table className="table table-bordered">
                    <tbody>
                        <tr><th>{ar ? 'رقم القطعة' : 'Part number'}</th><td dir="ltr">{sku || (ar ? 'غير مسجل' : 'Not available')}</td></tr>
                        <tr><th>{ar ? 'سعر Odoo' : 'Odoo price'}</th><td>{price}</td></tr>
                        <tr><th>{ar ? 'حالة المخزون' : 'Stock status'}</th><td>{stock}</td></tr>
                    </tbody>
                </table>
                <h2 className="h5 mt-4">{ar ? 'السيارات المسجلة لهذه القطعة في Odoo' : 'Odoo vehicle applications'}</h2>
                {vehicles.length > 0 ? <ul>{vehicles.map((v, i) =>
                    <li key={i}>{[carName(v.manufacturer), carName(v.vehicle_model),
                        (v.start_year && v.end_year) ? String(v.start_year) + '–' + String(v.end_year) : '']
                        .filter(Boolean).join(' / ')}</li>)}</ul>
                    : <p className="text-muted">{ar ? 'لا توجد سيارات محددة في بيانات هذه القطعة.' : 'No vehicle fitment data for this part.'}</p>}
                <div className="alert alert-info mt-4">
                    {ar
                        ? 'المرحلة الثالثة: يمكنك إضافة القطعة الحقيقية إلى سلة مراجعة محلية. الكميات والمخزون غير مؤكدين، ولا تُرسل السلة إلى Odoo ولا تنشئ حجزًا أو طلب شراء.'
                        : 'Stage 3: Add the actual catalog item to a local review basket. Stock is unverified. No Odoo reservation or purchase order is created.'}
                </div>
                <div className="form-group" style={{ maxWidth: 180 }}>
                    <label htmlFor="odoo-quantity">{ar ? 'الكمية المطلوبة' : 'Requested quantity'}</label>
                    <input id="odoo-quantity" className="form-control" type="number" lang="en" dir="ltr" min={1}
                        max={qty !== null ? Math.min(99, qty) : 99}
                        value={orderQuantity} onChange={event => {
                            setOrderQuantity(Number(event.target.value));
                            setCartMessage('');
                        }} />
                </div>
                <button type="button" className="btn btn-primary" disabled={!canAdd} onClick={addItem}>
                    {ar ? 'إضافة إلى سلة المراجعة' : 'Add to review basket'}
                </button>
                <a href={path("/cart")} className="btn btn-secondary ml-2 mr-2">
                    {ar ? 'عرض سلة المشتريات' : 'View shopping cart'}
                </a>
                {cartMessage && <p role="status" className="alert alert-light border mt-3">{cartMessage}</p>}
                <div className="mt-3"><a href={path("/catalog/products")}>{ar ? 'العودة إلى قطع الغيار' : 'Back to spare parts'}</a></div>
            </div>
        </div>}
    </div>;
}
