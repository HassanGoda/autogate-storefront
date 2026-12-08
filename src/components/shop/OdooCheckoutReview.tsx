import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useOdooAuth } from '~/components/account/OdooAuthProvider';
import OdooPaymentReview from '~/components/shop/OdooPaymentReview';
import { autogateBranchCities, autogateContact } from '~/data/autogateBranches';
import { ODOO_CART_CHANGED, OdooBasketItem, readOdooCart } from '~/services/commerce/odooCart';
import {
    blankOdooCheckout, clearOdooCheckoutDraft, OdooCheckoutDraft, odooBasketFingerprint,
    readOdooCheckoutDraft, saveOdooCheckoutDraft, validateOdooAddress,
} from '~/services/commerce/odooCheckoutDraft';

const cities = [
    ['الرياض', 'Riyadh'], ['جدة', 'Jeddah'], ['مكة المكرمة', 'Makkah'], ['المدينة المنورة', 'Madinah'],
    ['الدمام', 'Dammam'], ['الخبر', 'Khobar'], ['الظهران', 'Dhahran'], ['الطائف', 'Taif'],
    ['أبها', 'Abha'], ['خميس مشيط', 'Khamis Mushait'], ['تبوك', 'Tabuk'], ['بريدة', 'Buraydah'],
    ['حائل', 'Hail'], ['جازان', 'Jazan'], ['نجران', 'Najran'], ['الأحساء', 'Al Ahsa'],
];
const currency = (value: number, ar: boolean) => new Intl.NumberFormat(ar ? 'ar-SA-u-nu-latn' : 'en-SA', {
    style: 'currency', currency: 'SAR',
}).format(value);

export default function OdooCheckoutReview() {
    const router = useRouter();
    const ar = router.locale === 'ar';
    const path = (target: string) => (ar ? '/ar' : '') + target;
    const { name: customerName, checking } = useOdooAuth();
    const [items, setItems] = useState<OdooBasketItem[]>([]);
    const [draft, setDraft] = useState<OdooCheckoutDraft>({ ...blankOdooCheckout });
    const [loaded, setLoaded] = useState(false);
    const [issues, setIssues] = useState<string[]>([]);
    const [message, setMessage] = useState('');
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const refresh = () => setItems(readOdooCart());
        refresh();
        setDraft(readOdooCheckoutDraft());
        setLoaded(true);
        window.addEventListener(ODOO_CART_CHANGED, refresh);
        window.addEventListener('storage', refresh);
        return () => {
            window.removeEventListener(ODOO_CART_CHANGED, refresh);
            window.removeEventListener('storage', refresh);
        };
    }, []);

    // Read the authenticated customer name only; never assume an email or phone number.
    // Avoid silently overwriting user-entered recipient names.
    const set = (key: keyof OdooCheckoutDraft, value: string) => {
        setDraft(prev => ({ ...prev, [key]: value, reviewed: false, fingerprint: '' }));
        setSaved(false);
        setMessage('');
        setIssues([]);
    };
    const subtotal = useMemo(() => items.reduce((sum, x) => sum + x.unit_price * x.quantity, 0), [items]);
    const count = useMemo(() => items.reduce((sum, x) => sum + x.quantity, 0), [items]);
    const snapshot = useMemo(() => odooBasketFingerprint(items), [items]);
    const verified = loaded && items.length > 0 && draft.reviewed && draft.fingerprint === snapshot
        && validateOdooAddress(draft).length === 0;
    const persist = (review: boolean) => {
        const failures = validateOdooAddress(draft);
        setIssues(failures);
        if (failures.length) {
            setMessage(ar ? 'أكمل حقول العنوان المطلوبة وصحح رقم الجوال والرمز البريدي.'
                : 'Complete the required address fields and check mobile and postal code.');
            return;
        }
        if (!items.length) {
            setMessage(ar ? 'السلة فارغة، أضف قطعة أولًا.' : 'Basket is empty. Add a part first.');
            return;
        }
        const next = { ...draft, reviewed: review, fingerprint: review ? snapshot : '' };
        if (saveOdooCheckoutDraft(next)) {
            setDraft(next);
            setSaved(true);
            setMessage(review
                ? (ar ? 'تمت مراجعة بيانات العنوان والشحن وحفظها لهذه الجلسة فقط. لا يوجد طلب شراء أو حجز مخزون.'
                    : 'Address and shipping preferences reviewed and saved for this session only. No order or stock reservation exists.')
                : (ar ? 'تم حفظ مسودة العنوان في هذه الجلسة فقط.' : 'Address draft saved for this browser session.'));
        } else setMessage(ar ? 'تعذر حفظ المسودة في المتصفح.' : 'Unable to save the draft in this browser.');
    };
    const reset = () => {
        if (clearOdooCheckoutDraft()) {
            setDraft({ ...blankOdooCheckout });
            setIssues([]);
            setSaved(false);
            setMessage(ar ? 'تم مسح بيانات عنوان المراجعة من هذه الجلسة.' : 'Address review data cleared from this session.');
        }
    };
    const field = (id: keyof OdooCheckoutDraft, titleAr: string, titleEn: string, required = true, options?: {
        maxLength?: number; inputMode?: 'numeric' | 'tel' | 'text'; placeholder?: string;
    }) => <div className="form-group col-12 col-md-6" key={id}>
        <label htmlFor={'ag-checkout-' + id}>{ar ? titleAr : titleEn}{required ? ' *' : ''}</label>
        <input id={'ag-checkout-' + id} className={'form-control' + (issues.includes(id) ? ' is-invalid' : '')}
            value={draft[id] as string} required={required}
            maxLength={options?.maxLength || 160} inputMode={options?.inputMode || 'text'}
            dir={id === 'mobile' || id === 'postalCode' || id === 'additionalNumber' ? 'ltr' : undefined}
            lang={id === 'mobile' || id === 'postalCode' || id === 'additionalNumber' ? 'en' : undefined}
            placeholder={options?.placeholder} onChange={e => set(id, e.target.value)} />
    </div>;

    return <div className="container py-5" dir={ar ? 'rtl' : 'ltr'}>
        <nav className="mb-3"><a href={path("/cart")}>{ar ? 'السلة' : 'Cart'}</a> / {ar ? 'مراجعة الطلب والعنوان والشحن' : 'Order, address and shipping review'}</nav>
        <h1 className="h2 mb-3">{ar ? 'المرحلة الرابعة: مراجعة الطلب والشحن' : 'Stage 4: Order and shipping review'}</h1>
        <div className="alert alert-info" role="status">
            {ar ? 'هذه مراجعة قبل الطلب فقط. لا ترسل بيانات إلى Odoo أو شركات الشحن، ولا تحجز مخزونًا أو تصدر فاتورة أو تنفذ دفعًا. أسعار الشحن والضريبة النهائية غير معروفة بعد.'
                : 'Pre-order review only. Nothing is submitted to Odoo or shipping providers; no stock reservation, invoice or payment. Delivery pricing and final tax are not yet available.'}
        </div>
        {!loaded && <p>{ar ? 'جارٍ تحميل السلة...' : 'Loading basket...'}</p>}
        {loaded && items.length === 0 && <div className="alert alert-warning">
            {ar ? 'السلة فارغة. أضف قطعة من نتائج البحث أولًا.' : 'Your basket is empty. Add a part first.'}
            <div className="mt-2"><a href={path("/catalog/products")} className="btn btn-primary">{ar ? 'تصفح قطع الغيار' : 'Browse parts'}</a></div>
        </div>}
        {loaded && items.length > 0 && <div className="row">
            <section className="col-12 col-lg-7 mb-4" aria-label={ar ? 'بيانات التوصيل' : 'Shipping address'}>
                <div className="card"><div className="card-body">
                    <h2 className="h5 mb-3">{ar ? '1. بيانات العميل وعنوان التوصيل — جميع أنحاء المملكة العربية السعودية' : '1. Customer and delivery address — anywhere in Saudi Arabia'}</h2>
                    <p className="small text-muted">{ar
                        ? 'نستقبل العناوين من جميع مناطق ومدن ومحافظات المملكة. اكتب المدينة أو المحافظة حتى إن لم تظهر في المقترحات؛ تحديد أقرب فرع أو إمكانية توصيل AutoGate وتكلفة التوصيل وموعده يخضع للتحقق من بيانات الفروع وخدمة التوصيل.'
                        : 'Enter an address in any Saudi region, city, or governorate. You can enter locations not shown in the suggestions. The nearest eligible branch or AutoGate-operated delivery, its fee and timing must be confirmed from actual branch and fleet data.'}</p>
                    {!checking && <p className="small text-muted">{customerName
                        ? (ar ? 'الحساب المسجل: ' : 'Signed-in account: ') + customerName
                        : (ar ? 'لا توجد جلسة عميل مؤكدة من Odoo. يرجى تسجيل الدخول قبل اعتماد الطلب الفعلي.'
                            : 'No verified Odoo customer session. Sign in before a future real order.')}</p>}
                    <form onSubmit={e => { e.preventDefault(); persist(true); }} noValidate>
                        <div className="row">
                            {field('recipient', 'اسم المستلم بالكامل', 'Full recipient name')}
                            {field('mobile', 'الجوال السعودي', 'Saudi mobile', true, { maxLength: 20, inputMode: 'tel', placeholder: '05XXXXXXXX' })}
                            <div className="col-12 col-md-6 form-group">
                                <label htmlFor="ag-checkout-city">{ar ? 'المدينة' : 'City'} *</label>
                                <input className={'form-control' + (issues.includes('city') ? ' is-invalid' : '')}
                                    id="ag-checkout-city" value={draft.city} maxLength={90}
                                    list="ag-saudi-cities" onChange={e => set('city', e.target.value)} />
                                <datalist id="ag-saudi-cities">{cities.map(([arabic, en]) => <option key={arabic} value={ar ? arabic : en} />)}</datalist>
                            </div>
                            {field('district', 'الحي', 'District')}
                            {field('street', 'اسم الشارع', 'Street name')}
                            {field('building', 'رقم المبنى', 'Building number', true, { maxLength: 20 })}
                            {field('postalCode', 'الرمز البريدي (5 أرقام)', 'Postal code (5 digits)', true,
                                { maxLength: 5, inputMode: 'numeric', placeholder: '12345' })}
                            {field('additionalNumber', 'الرقم الإضافي (اختياري، 4 أرقام)', 'Additional number (optional, 4 digits)', false,
                                { maxLength: 4, inputMode: 'numeric' })}
                            {field('unit', 'رقم الوحدة / الشقة (اختياري)', 'Unit or apartment (optional)', false)}
                        </div>
                        <div className="form-group">
                            <label htmlFor="ag-checkout-instructions">{ar ? 'تعليمات التوصيل (اختياري)' : 'Delivery instructions (optional)'}</label>
                            <textarea id="ag-checkout-instructions" className="form-control" rows={2} maxLength={400}
                                value={draft.instructions} onChange={e => set('instructions', e.target.value)} />
                        </div>
                        <hr />
                        <h2 className="h5 mb-3">{ar ? '2. طريقة استلام قطع الغيار' : '2. Fulfillment method'}</h2>
                        <p className="small text-muted">{ar
                            ? 'اختر الاستلام من أقرب فرع مناسب، أو التوصيل بواسطة AutoGate، أو إحدى شركات الشحن الخارجية: سبل وسمسا وأرامكس. هذه خيارات طلب مبدئية؛ لم تُربط الأسعار أو المواعيد أو تغطية العنوان بعقود شركات الشحن بعد.'
                            : 'Choose nearest eligible branch pickup, AutoGate-operated delivery, or a third-party carrier (SPL, SMSA, Aramex). These options are provisional until carrier contracts, serviceability, fees and times are integrated.'}</p>
                        <div className="form-group">
                            <label htmlFor="ag-checkout-shipping">{ar ? 'طريقة الاستلام' : 'Fulfillment method'}</label>
                            <select id="ag-checkout-shipping" value={draft.delivery} className="form-control"
                                onChange={e => set('delivery', e.target.value as OdooCheckoutDraft['delivery'])}>
                                <option value="autogate_delivery">{ar ? 'توصيل بواسطة AutoGate — السعر والموعد بانتظار التأكيد' : 'AutoGate-operated delivery — fee and timing pending'}</option>
                                <option value="pickup">{ar ? 'استلام من أقرب فرع مناسب — الفرع والتوفر بانتظار التأكيد' : 'Pickup from nearest eligible branch — assignment and stock pending'}</option>
                                <option value="spl">{ar ? 'سبل (البريد السعودي SPL) — بانتظار الربط' : 'Saudi Post (SPL) — integration pending'}</option>
                                <option value="smsa">{ar ? 'سمسا إكسبريس (SMSA) — بانتظار الربط' : 'SMSA Express — integration pending'}</option>
                                <option value="aramex">{ar ? 'أرامكس (Aramex) — بانتظار الربط' : 'Aramex — integration pending'}</option>
                            </select>
                        </div>
                        <div className="alert alert-light border small" role="note">
                            {draft.delivery === 'pickup'
                                ? (ar ? 'تم اعتماد موقع فرع 1 ببريدة، وتأكيد حي القادسية لفرع 2 بالرياض. بيانات فرعي 3 بالدمام و4 بجدة مؤقتة على مستوى المدينة؛ ولا يمكن تأكيد الاستلام دون المخزون والعنوان الدقيق.'
                                    : 'Branch 1 in Buraydah has a verified map pin; Riyadh Branch 2 is confirmed in Al Qadisiyah. Dammam Branch 3 and Jeddah Branch 4 have provisional city-only records. Pickup awaits precise addresses and stock.')
                                : draft.delivery === 'autogate_delivery'
                                    ? (ar ? 'تتولى AutoGate التوصيل بنفسها داخل المملكة. قبول العنوان ورسوم التوصيل والمدة النهائية بانتظار تأكيد تشغيل خدمة التوصيل.'
                                        : 'AutoGate will operate delivery within Saudi Arabia. Address serviceability, fee and timing await fleet-service confirmation.')
                                    : (ar ? 'شركة الشحن المحددة خيار مبدئي فقط، ولم يتم ربط واجهة الطلب أو تسعير الشحن أو التأكد من التغطية. لن يتم إرسال شحنة قبل اعتماد الربط.'
                                        : 'The selected carrier is a provisional option only; shipment booking, pricing and coverage are not connected. No shipment will be sent before integration approval.')}
                        </div>
                        {draft.delivery === 'pickup' && <div className="form-group">
                            <label htmlFor="ag-preferred-pickup-city">
                                {ar ? 'مدينة الفرع المفضلة (اختياري، لا يمثل حجزًا)' : 'Preferred branch city (optional, not a reservation)'}
                            </label>
                            <select id="ag-preferred-pickup-city" className="form-control"
                                value={draft.pickupCity} onChange={e => set('pickupCity', e.target.value)}>
                                <option value="">{ar ? 'تحديد أقرب فرع مناسب لاحقًا' : 'Determine nearest eligible branch later'}</option>
                                {autogateBranchCities.map(branch => <option key={branch.cityEn} value={branch.cityEn}>
                                    {branch.branchNumber === 1 ? (ar ? 'فرع رقم 1 — ' : 'Branch No. 1 — ') : ''}{ar ? branch.cityAr : branch.cityEn}{branch.isHeadOffice ? (ar ? ' — الرئيسي' : ' — Head office') : ''}
                                </option>)}
                            </select>
                            <div className="small text-muted mt-1">{ar
                                ? 'الاختيار يحدد المدينة المفضلة فقط؛ توفر القطع والعنوان التفصيلي والاستلام الفعلي يتطلب تأكيد AutoGate.'
                                : 'This records only a city preference. Part availability, the exact address and pickup must be verified by AutoGate.'}</div>
                        </div>}
                        {draft.delivery === 'pickup' && <div className="mb-3">
                            <div className="small font-weight-bold mb-1">{ar ? 'مدن فروع AutoGate الرسمية (للعلم، ليست مواقع استلام مؤكدة):' : 'Official AutoGate branch cities (not confirmed pickup locations):'}</div>
                            <ul className="small mb-2">
                                {autogateBranchCities.map(branch => <li key={branch.cityEn}>
                                    {ar ? 'فرع رقم ' + branch.branchNumber + ' — ' : 'Branch No. ' + branch.branchNumber + ' — '}
                                    {ar ? branch.cityAr : branch.cityEn}{branch.isHeadOffice ? (ar ? ' — الرئيسي' : ' — Head office') : ''}
                                    {branch.detailsStatus !== 'confirmed' && <div className="text-muted small">
                                        {ar ? (branch.detailsStatus === 'partial' ? 'الموقع على مستوى الحي مؤكد، العنوان التفصيلي غير متوفر بعد' : 'بيانات مؤقتة على مستوى المدينة فقط — عنوان الفرع غير مؤكد')
                                            : (branch.detailsStatus === 'partial' ? 'District confirmed; exact address not yet available' : 'Provisional city-level information only; branch address unconfirmed')}
                                    </div>}
                                    {branch.detailsStatus !== 'confirmed' && <div className="text-muted small">{ar ? branch.addressAr : branch.addressEn}</div>}
                                    {branch.mapsUrl && branch.addressConfirmed && <div>
                                        <div className="text-muted">{ar ? branch.addressAr : branch.addressEn}</div>
                                        <a href={branch.mapsUrl} target="_blank" rel="noopener noreferrer">
                                            {ar ? 'موقع فرع رقم 1 والاتجاهات على خرائط Google' : 'Branch No. 1 location and Google Maps directions'}
                                        </a>
                                    </div>}
                                </li>)}
                            </ul>
                            <div className="small text-muted">{ar ? 'للاستفسار عن الفروع:' : 'Branch inquiries:'} <bdi dir="ltr">{autogateContact.phone}</bdi></div>
                            <div className="small mt-1"><a href="https://autogate.sa/en" target="_blank" rel="noopener noreferrer">{ar ? 'موقع AutoGate الرسمي' : 'Official AutoGate website'}</a></div>
                        </div>}
                        <div className="d-flex flex-wrap" style={{ gap: 10 }}>
                            <button type="button" className="btn btn-secondary" onClick={() => persist(false)}>
                                {ar ? 'حفظ مسودة المراجعة' : 'Save review draft'}
                            </button>
                            <button type="submit" className="btn btn-primary">
                                {ar ? 'تأكيد مراجعة العنوان والشحن' : 'Confirm address and shipping review'}
                            </button>
                            <button type="button" className="btn btn-outline-secondary" onClick={reset}>
                                {ar ? 'مسح بيانات العنوان' : 'Clear address data'}
                            </button>
                        </div>
                        {message && <p className={'alert mt-3 ' + (issues.length ? 'alert-warning' : 'alert-light')} role="status">{message}</p>}
                        {verified && <p className="text-success mt-3" role="status">
                            {ar ? 'تمت مراجعة المسودة لهذه السلة. لم يتم إنشاء طلب.' : 'Draft reviewed for this basket. No order created.'}
                        </p>}
                        {saved && <p className="text-muted small mt-2">{ar
                            ? 'يتم الاحتفاظ بهذه البيانات مؤقتًا في جلسة هذا المتصفح فقط. يمكنك مسحها من الزر أعلاه.'
                            : 'These details are temporarily held only in this browser session. Use Clear address data to remove them.'}</p>}
                    </form>
                </div></div>
            </section>
            <section className="col-12 col-lg-5" aria-label={ar ? 'ملخص الطلب' : 'Order review'}>
                <div className="card"><div className="card-body">
                    <h2 className="h5 mb-3">{ar ? '3. مراجعة القطع والمبالغ' : '3. Parts and amount review'}</h2>
                    <table className="table table-sm"><thead><tr>
                        <th>{ar ? 'القطعة' : 'Part'}</th>
                        <th>{ar ? 'العدد' : 'Qty'}</th>
                        <th>{ar ? 'الإجمالي' : 'Amount'}</th>
                    </tr></thead><tbody>{items.map(item => <tr key={item.id}>
                        <td><a href={path('/odoo-parts/' + item.id + '?page=' + item.source_page)}>
                            {(ar ? item.name_ar || item.name_en : item.name_en || item.name_ar) || item.sku}
                        </a><div className="text-muted small" dir="ltr">{item.sku}</div></td>
                        <td>{item.quantity}</td>
                        <td><bdi>{currency(item.quantity * item.unit_price, ar)}</bdi></td>
                    </tr>)}</tbody></table>
                    <p>{ar ? 'عدد الوحدات: ' : 'Total units: '}{count}</p>
                    <p><strong>{ar ? 'مجموع القطع المبدئي: ' : 'Preliminary parts subtotal: '}{currency(subtotal, ar)}</strong></p>
                    <p>{ar ? 'تكلفة التوصيل بواسطة AutoGate / الاستلام من الفرع: بانتظار التأكيد' : 'AutoGate delivery / branch pickup fee: pending confirmation'}</p>
                    <p>{ar ? 'الضريبة النهائية: بانتظار تحديد شمولها في سعر Odoo' : 'Final tax: pending Odoo price tax configuration'}</p>
                    <p className="alert alert-warning">
                        {ar ? 'الإجمالي النهائي غير محدد. لا يوجد زر إرسال طلب أو دفع إلى حين اعتماد المخزون والشحن والضريبة وواجهات Odoo.'
                            : 'Final total is not available. Order submission and payment remain disabled until stock, shipping, tax and Odoo APIs are approved.'}
                    </p>
                    <button type="button" disabled className="btn btn-primary btn-block">
                        {ar ? 'إرسال الطلب والدفع — غير مفعل' : 'Place order and pay — not enabled'}
                    </button>
                    <div className="mt-3"><a href={path("/cart")}>{ar ? 'العودة لتعديل السلة' : 'Back to edit basket'}</a></div>
                </div></div>
            </section>
        </div>}
        {loaded && items.length > 0 && <OdooPaymentReview ar={ar} draft={draft} items={items} loaded={loaded} />}
    </div>;
}
