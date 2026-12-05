import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { useRouter } from 'next/router';

// Self-contained, zero-charge demo. Never calls Odoo or a payment provider.
const KEY = 'autogate-audi-brake-demo-v1';
const DEMO_REF = 'DEMO-AUDI-0000212';
const stages = [
    ['اختيار السيارة', 'Select vehicle'],
    ['اختيار فرامل Audi', 'Select Audi brake part'],
    ['مراجعة السلة', 'Review cart'],
    ['التوصيل', 'Delivery details'],
    ['اختيار الدفع التجريبي', 'Test payment selection'],
    ['تأكيد الشراء التجريبي', 'Demo checkout confirmation'],
    ['تجهيز الطلب الافتراضي', 'Simulated preparation'],
    ['شحن افتراضي', 'Simulated shipping'],
    ['خرج للتوصيل الافتراضي', 'Simulated out for delivery'],
    ['تم التسليم الافتراضي', 'Simulated delivery complete'],
] as const;
const methodsSA = ['mada', 'Visa', 'Mastercard', 'Apple Pay', 'STC Pay'];
const methodsEG = ['Meeza', 'Visa', 'Mastercard', 'Fawry', 'Vodafone Cash'];
type Demo = { registered: boolean; step: number; qty: number; market: 'SA' | 'EG'; city: string; payment: string; consent: boolean };
const defaultDemo: Demo = { registered: false, step: 0, qty: 1, market: 'SA', city: '', payment: '', consent: false };
function readDemo(): Demo {
    if (typeof window === 'undefined') return defaultDemo;
    try {
        const d = JSON.parse(window.sessionStorage.getItem(KEY) || '{}');
        return {
            registered: d.registered === true,
            step: Number.isInteger(d.step) && d.step >= 0 && d.step < stages.length ? d.step : 0,
            qty: Number.isInteger(d.qty) && d.qty >= 1 && d.qty <= 5 ? d.qty : 1,
            market: d.market === 'EG' ? 'EG' : 'SA',
            city: ['الرياض', 'جدة', 'الدمام', 'القاهرة', 'الجيزة', 'الإسكندرية'].includes(d.city) ? d.city : '',
            payment: typeof d.payment === 'string' && [...methodsSA, ...methodsEG].includes(d.payment) ? d.payment : '',
            consent: d.consent === true,
        };
    } catch (_) { return defaultDemo; }
}
interface Props { mode?: 'full' | 'tracking' }
export default function AudiBrakesDemo({ mode = 'full' }: Props) {
    const { locale } = useIntl();
    const router = useRouter();
    const ar = locale === 'ar';
    const [demo, setDemo] = useState<Demo>(defaultDemo);
    const [hydrated, setHydrated] = useState(false);
    useEffect(() => { setDemo(readDemo()); setHydrated(true); }, []);
    const save = (next: Demo) => {
        setDemo(next);
        try { window.sessionStorage.setItem(KEY, JSON.stringify(next)); } catch (_) { /* optional */ }
    };
    const changeMarket = (market: 'SA' | 'EG') => save({ ...demo, market, payment: '', city: '' });
    const methods = demo.market === 'SA' ? methodsSA : methodsEG;
    const advance = () => {
        if (demo.step === 3 && !demo.city) return;
        if (demo.step === 4 && (!demo.payment || !demo.consent)) return;
        if (demo.step >= stages.length - 1) return;
        const next = Math.min(stages.length - 1, demo.step + 1);
        save({ ...demo, step: next });
        if (next === 6) router.push('/track-order?demo=audi-brakes');
    };
    const reset = () => {
        save(defaultDemo);
        if (mode === 'tracking') router.push('/cart?demo=audi-brakes');
    };
    const label = (pair: readonly [string, string]) => pair[ar ? 0 : 1];
    const isTracking = mode === 'tracking';
    const pct = Math.round(((demo.step + 1) / stages.length) * 100);
    return (
        <section className="container py-4" dir={ar ? 'rtl' : 'ltr'}
            aria-label={ar ? 'تجربة طلب فرامل Audi' : 'Audi brake demo checkout'}>
            <div className="alert alert-warning" role="status">
                <strong>{ar ? 'نسخة اختبار فقط — لا يوجد بيع أو دفع أو شحن حقيقي' : 'TEST ONLY — no real sale, payment or shipment'}</strong>
                <div>{ar
                    ? 'القطعة والسعر وحالات الشحن في هذا السيناريو أمثلة توضيحية؛ لا تؤكد توافق القطعة مع Audi أو وجودها بالمخزون. لا تدخل معلومات بنكية أو شخصية.'
                    : 'The item, price and shipment events are illustrative, not verified Audi compatibility or available stock. Do not enter bank or personal information.'}</div>
            </div>
            <h1 className="h3">{ar ? 'رحلة شراء تجريبية — فرامل Audi A8 موديل 2023' : 'Demo order journey — 2023 Audi A8 brakes'}</h1>
            {!demo.registered && hydrated && <div className="card my-3"><div className="card-body">
                <h2 className="h5">{ar ? 'الخطوة الأولى: تسجيل عميل تجريبي' : 'Step 1: Demo customer registration'}</h2>
                <p className="alert alert-info" role="status">
                    {ar ? 'تسجيل محاكاة فقط. لا نُنشئ مستخدمًا في Odoo ولا نطلب بيانات شخصية أو كلمة مرور. يلزم API التسجيل الحقيقي قبل تشغيل حسابات العملاء.'
                        : 'Simulation only. No Odoo account is created and no personal data or password is requested. A real registration API is required before customer accounts are enabled.'}
                </p>
                <p>{ar ? 'هوية الاختبار: عميل تجريبي / Demo Customer' : 'Test identity: Demo Customer (fictional)'}</p>
                <button type="button" className="btn btn-primary" onClick={() => save({ ...demo, registered: true })}>
                    {ar ? 'إنشاء حساب تجريبي والمتابعة' : 'Create demo account and continue'}
                </button>
            </div></div>}

            <p className="text-muted">{ar ? 'مرجع تجريبي غير صالح للتتبع الحقيقي: ' : 'Demo reference, not valid for real tracking: '}
                <strong><bdi>{DEMO_REF}</bdi></strong>
            </p>
            {!hydrated ? <p>{ar ? 'تحميل التجربة...' : 'Loading demo...'}</p> : !demo.registered ? null : (
                <React.Fragment>
                    <div className="progress mb-3" style={{ height: 12 }} role="progressbar"
                        aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                        <div className="progress-bar" style={{ width: pct + '%' }} />
                    </div>
                    <ol className="row list-unstyled mb-4">
                        {stages.map((stage, i) => (
                            <li className="col-6 col-lg-3 mb-2" key={stage[1]}>
                                <div className={'border rounded p-2 h-100 ' + (i === demo.step ? 'border-primary' : '')}
                                    aria-current={i === demo.step ? 'step' : undefined}>
                                    <small className="d-block">
                                        {i < demo.step ? '✓ ' : ''}{i + 1}. {label(stage)}
                                    </small>
                                    <small className="text-muted">
                                        {i < demo.step ? (ar ? 'اكتملت بالمحاكاة' : 'Simulated')
                                            : i === demo.step ? (ar ? 'الحالية' : 'Current')
                                                : (ar ? 'لم تبدأ' : 'Upcoming')}
                                    </small>
                                </div>
                            </li>
                        ))}
                    </ol>
                    {isTracking && demo.step < 6 ? (
                        <div className="alert alert-info">
                            {ar ? 'لم تُكمل المحاكاة مرحلة تأكيد الشراء. ابدأ من السلة أولًا.' : 'Complete the demo checkout from the cart first.'}
                            <div className="mt-2"><a className="btn btn-primary" href="/cart?demo=audi-brakes">
                                {ar ? 'إلى تجربة السلة' : 'Go to demo cart'}
                            </a></div>
                        </div>
                    ) : (
                        <div className="card mb-3"><div className="card-body">
                            <h2 className="h5">{label(stages[demo.step])}</h2>
                            {demo.step === 0 && <p>{ar
                                ? 'السيارة المختارة للمحاكاة: Audi A8 — 2023. لا تمثل هذه الخطوة تحقق VIN أو توافق فني.'
                                : 'Demo vehicle: Audi A8 — 2023. This is not VIN or technical fitment verification.'}</p>}
                            {demo.step === 1 && <div>
                                <strong>{ar ? 'قطعة فرامل افتراضية — رقم 0000212' : 'Illustrative brake part — reference 0000212'}</strong>
                                <p>{ar ? 'سعر نموذجي افتراضي 50 ر.س؛ لا يُعتبر سعر Odoo معتمدًا ولا تأكيدًا للتوافق.' : 'Illustrative 50 SAR price; not an Odoo quotation or fitment confirmation.'}</p>
                            </div>}
                            {demo.step === 2 && <div className="form-group">
                                <label htmlFor="audi-demo-qty">{ar ? 'الكمية في السلة التجريبية' : 'Demo cart quantity'}</label>
                                <select id="audi-demo-qty" className="form-control" style={{ maxWidth: 110 }}
                                    value={demo.qty} onChange={(e) => save({ ...demo, qty: Number(e.target.value) })}>
                                    {[1, 2, 3, 4, 5].map((q) => <option value={q} key={q}>{q}</option>)}
                                </select>
                                <p className="mt-2">{ar ? 'إجمالي توضيحي للقطعة قبل الضريبة والشحن: ' : 'Illustrative item subtotal before tax/shipping: '}
                                    {50 * demo.qty} SAR</p>
                            </div>}
                            {demo.step === 3 && <div className="form-group">
                                <label htmlFor="audi-demo-market">{ar ? 'سوق التوصيل التجريبي' : 'Demo delivery market'}</label>
                                <select id="audi-demo-market" className="form-control" value={demo.market}
                                    onChange={(e) => changeMarket(e.target.value === 'EG' ? 'EG' : 'SA')}>
                                    <option value="SA">{ar ? 'السعودية / SAR' : 'Saudi Arabia / SAR'}</option>
                                    <option value="EG">{ar ? 'مصر / EGP' : 'Egypt / EGP'}</option>
                                </select>
                                <label htmlFor="audi-demo-city" className="mt-2">{ar ? 'اختر مدينة (دون عنوان شخصي)' : 'Select a city (no personal address)'}</label>
                                <select id="audi-demo-city" className="form-control" value={demo.city}
                                    onChange={(e) => save({ ...demo, city: e.target.value })}>
                                    <option value="">{ar ? 'اختر المدينة' : 'Select city'}</option>
                                    {(demo.market === 'SA' ? ['الرياض', 'جدة', 'الدمام'] : ['القاهرة', 'الجيزة', 'الإسكندرية'])
                                        .map((c) => <option value={c} key={c}>{c}</option>)}
                                </select>
                                <p className="small text-muted">{ar ? 'لا تُحجز شحنة ولا تُحسب رسوم توصيل حقيقية.' : 'No shipment is booked or real shipping fee calculated.'}</p>
                            </div>}
                            {demo.step === 4 && <div>
                                <label htmlFor="audi-demo-payment">{ar ? 'اختر طريقة الدفع للمحاكاة' : 'Select demo payment method'}</label>
                                <select id="audi-demo-payment" className="form-control" value={demo.payment}
                                    onChange={(e) => save({ ...demo, payment: e.target.value, consent: false })}>
                                    <option value="">{ar ? 'اختر وسيلة' : 'Choose a method'}</option>
                                    {methods.map((m) => <option value={m} key={m}>{m}</option>)}
                                </select>
                                <label className="d-block mt-3">
                                    <input type="checkbox" checked={demo.consent}
                                        onChange={(e) => save({ ...demo, consent: e.target.checked })} />{' '}
                                    {ar ? 'أفهم أن هذا اختبار دون خصم مالي أو إنشاء طلب حقيقي.' : 'I understand this is a test with no charge or real order.'}
                                </label>
                                <p className="text-muted small">{ar
                                    ? 'لا توجد نافذة إدخال بطاقة أو جلسة دفع لدى أي مزود. مصر تتطلب تسعيرًا معتمدًا بالجنيه قبل البيع الحقيقي.'
                                    : 'No card form or gateway session exists. Egypt requires an approved EGP quote for real selling.'}</p>
                            </div>}
                            {demo.step === 5 && <div className="alert alert-info">
                                <strong>{ar ? 'تمت محاكاة الشراء فقط' : 'Checkout simulated successfully'}</strong>
                                <p className="mb-0">{ar ? 'لم تُنشأ فاتورة أو أمر بيع في Odoo ولم يُخصم أي مبلغ. اضغط متابعة لعرض تتبع الشحنة الافتراضي.' :
                                    'No invoice or Odoo sales order was created and no money was charged. Continue to the simulated shipment timeline.'}</p>
                            </div>}
                            {demo.step >= 6 && <div className="alert alert-info">
                                <strong>{ar ? 'حالة شحن تمثيلية لا تعكس شركة نقل حقيقية' : 'Illustrative shipment state; not a carrier event'}</strong>
                                <p className="mb-0">{demo.step === 9
                                    ? (ar ? 'اكتملت الرحلة التجريبية حتى الاستلام الافتراضي.' : 'The demo journey has reached simulated delivery.')
                                    : (ar ? 'يمكن متابعة المراحل يدويًا للاختبار فقط.' : 'Advance manually to preview later delivery stages.')}</p>
                            </div>}
                            <div className="d-flex flex-wrap mt-3" style={{ gap: 8 }}>
                                {demo.step < stages.length - 1 && <button type="button" className="btn btn-primary"
                                    disabled={(demo.step === 3 && !demo.city) || (demo.step === 4 && (!demo.payment || !demo.consent))}
                                    onClick={advance}>
                                    {demo.step === 4 ? (ar ? 'إتمام الشراء التجريبي دون دفع' : 'Complete demo checkout (no charge)')
                                        : demo.step === 5 ? (ar ? 'تتبع الشحنة التجريبية' : 'Track simulated shipment')
                                            : (ar ? 'متابعة المرحلة التالية' : 'Continue to next stage')}
                                </button>}
                                {demo.step === 9 && <button type="button" className="btn btn-secondary" onClick={reset}>
                                    {ar ? 'بدء تجربة جديدة' : 'Restart demo'}
                                </button>}
                            </div>
                        </div></div>
                    )}
                    <p className="text-muted small">{ar
                        ? 'يحفظ تقدم هذا المثال في جلسة المتصفح فقط. لا تُحفظ بيانات شخصية ولا يرسل أي طلب إلى Odoo أو شركات الدفع أو الشحن.'
                        : 'This demo progress is stored only in the browser session. No personal data and no requests to Odoo, payment processors or carriers.'}</p>
                </React.Fragment>
            )}
        </section>
    );
}
