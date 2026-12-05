import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { useRouter } from 'next/router';

// Self-contained, zero-charge demo. Never calls Odoo or a payment provider.
const KEY = 'autogate-audi-brake-demo-v2';
const DEMO_REF = 'DEMO-AUDI-0000212';
// Display-only sample identity requested for the demo. Never persist, authenticate, email or send to Odoo.
const DEMO_CUSTOMER_NAME = 'Hassan Goda';
const DEMO_CUSTOMER_EMAIL = 'masrnet2030@gmail.com';
const stages = [
    ['الدولة والعملة', 'Country and currency'],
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
type Demo = { registered: boolean; demoAccountType: 'individual' | 'business'; step: number; qty: number; market: 'SA' | 'EG'; city: string; payment: string; consent: boolean };
const defaultDemo: Demo = { registered: false, demoAccountType: 'individual', step: 0, qty: 1, market: 'SA', city: '', payment: '', consent: false };
function readDemo(): Demo {
    if (typeof window === 'undefined') return defaultDemo;
    try {
        const d = JSON.parse(window.sessionStorage.getItem(KEY) || '{}');
        return {
            registered: d.registered === true,
            demoAccountType: d.demoAccountType === 'business' ? 'business' : 'individual',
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
    const [demoAccessMode, setDemoAccessMode] = useState<'register' | 'login'>('register');
    const [registrationStep, setRegistrationStep] = useState<0 | 1 | 2>(0);
    const [agreedToTest, setAgreedToTest] = useState(false);
    const [demoOtp, setDemoOtp] = useState('');
    const [registrationError, setRegistrationError] = useState(false);
    useEffect(() => { setDemo(readDemo()); setHydrated(true); }, []);
    const save = (next: Demo) => {
        setDemo(next);
        try { window.sessionStorage.setItem(KEY, JSON.stringify(next)); } catch (_) { /* optional */ }
    };
    const changeMarket = (market: 'SA' | 'EG') => save({ ...demo, market, payment: '', city: '' });
    const methods = demo.market === 'SA' ? methodsSA : methodsEG;
    const advance = () => {
        if (demo.step === 4 && !demo.city) return;
        if (demo.step === 5 && (!demo.payment || !demo.consent)) return;
        if (demo.step >= stages.length - 1) return;
        const next = Math.min(stages.length - 1, demo.step + 1);
        save({ ...demo, step: next });
        if (next === 7) router.push('/track-order?demo=audi-brakes');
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
                <h2 className="h5">{ar ? 'المرحلة 1 من 12: تسجيل عميل جديد / الدخول' : 'Stage 1 of 12: New customer registration / login'}</h2>
                <p className="alert alert-warning" role="status">
                    {ar ? 'هذه محاكاة لتسجيل عميل جديد: الاسم والبريد للعرض التجريبي بطلب مالك المشروع وبقية البيانات افتراضية، ولا يتم إنشاء حساب في Odoo أو إرسال بريد أو رسالة SMS. لا تدخل بيانات جديدة أو كلمة مرور حقيقية؛ لا يُرسل أي بريد فعلي.'
                        : 'Demo registration with a specified display-only name/email and synthetic remaining details. No Odoo account, email or SMS is created. Do not submit additional personal information or passwords.'}
                </p>
                <div className="btn-group mb-3" role="group" aria-label={ar ? 'نوع العملية' : 'Account action'}>
                    <button type="button" className={'btn ' + (demoAccessMode === 'register' ? 'btn-primary' : 'btn-secondary')}
                        aria-pressed={demoAccessMode === 'register'}
                        onClick={() => { setDemoAccessMode('register'); setRegistrationStep(0); setRegistrationError(false); }}>
                        {ar ? 'عميل جديد' : 'New customer'}
                    </button>
                    <button type="button" className={'btn ' + (demoAccessMode === 'login' ? 'btn-primary' : 'btn-secondary')}
                        aria-pressed={demoAccessMode === 'login'}
                        onClick={() => { setDemoAccessMode('login'); setRegistrationError(false); }}>
                        {ar ? 'لدي حساب' : 'Existing customer'}
                    </button>
                </div>
                {demoAccessMode === 'register' ? <React.Fragment>
                    <div className="d-flex flex-wrap mb-3" style={{ gap: 8 }}>
                        {([0, 1, 2] as const).map((n) => <span key={n} className={'badge ' + (registrationStep === n ? 'badge-primary' : 'badge-secondary')}>
                            {n + 1}. {n === 0 ? (ar ? 'البيانات' : 'Details') : n === 1 ? (ar ? 'التحقق' : 'Verification') : (ar ? 'التفعيل التجريبي' : 'Demo activation')}
                        </span>)}
                    </div>
                    {registrationStep === 0 && <React.Fragment>
                        <p className="small text-muted">{ar ? 'اسم وبريد العميل محددان مسبقًا للعرض فقط، وبقية الحقول تجريبية. لن يُرسل بريد للتحقق ولن تُنشأ بيانات في Odoo.' : 'Read-only display name and email are supplied for the demo; all other fields are fictional. No verification email or Odoo account is created.'}</p>
                        <div className="form-group">
                            <label htmlFor="audi-demo-reg-name">{ar ? 'اسم العميل' : 'Customer name'}</label>
                            <input id="audi-demo-reg-name" className="form-control" value={DEMO_CUSTOMER_NAME} readOnly />
                        </div>
                        <div className="form-group">
                            <label htmlFor="audi-demo-reg-email">{ar ? 'البريد الإلكتروني' : 'Email address'}</label>
                            <input id="audi-demo-reg-email" type="email" className="form-control" value={DEMO_CUSTOMER_EMAIL} readOnly />
                        </div>
                        <div className="form-group">
                            <label htmlFor="audi-demo-reg-phone">{ar ? 'رقم الجوال' : 'Mobile phone'}</label>
                            <input id="audi-demo-reg-phone" className="form-control" value={ar ? 'يُطلب بعد الربط الحقيقي بـ Odoo' : 'Required after Odoo integration'} readOnly />
                        </div>
                        <div className="form-group">
                            <label htmlFor="audi-demo-reg-pass">{ar ? 'كلمة المرور' : 'Password'}</label>
                            <input id="audi-demo-reg-pass" className="form-control" value={ar ? 'لا تجمع كلمة المرور في الوضع التجريبي' : 'No passwords in demo mode'} readOnly />
                        </div>
                        <div className="form-group">
                            <label htmlFor="demo-customer-type">{ar ? 'نوع العميل' : 'Customer type'}</label>
                            <select id="demo-customer-type" className="form-control" value={demo.demoAccountType}
                                onChange={(e) => save({ ...demo, demoAccountType: e.target.value === 'business' ? 'business' : 'individual' })}>
                                <option value="individual">{ar ? 'فرد (B2C)' : 'Individual (B2C)'}</option>
                                <option value="business">{ar ? 'شركة (B2B)' : 'Business (B2B)'}</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label htmlFor="demo-customer-country">{ar ? 'الدولة' : 'Country'}</label>
                            <select id="demo-customer-country" className="form-control" value={demo.market}
                                onChange={(e) => changeMarket(e.target.value === 'EG' ? 'EG' : 'SA')}>
                                <option value="SA">{ar ? 'السعودية - SAR' : 'Saudi Arabia - SAR'}</option>
                                <option value="EG">{ar ? 'مصر - EGP' : 'Egypt - EGP'}</option>
                            </select>
                        </div>
                        {demo.demoAccountType === 'business' && <p className="alert alert-info">
                            {ar ? 'حسابات الشركات تحتاج اعتمادًا وبيانات سجل تجاري/ضريبي لدى Odoo قبل إظهار أسعار الجملة. هذه محاكاة دون صلاحيات B2B.'
                                : 'Business accounts require Odoo approval and company/tax details before wholesale pricing. This demo grants no B2B privileges.'}
                        </p>}
                        <label className="d-block mb-3">
                            <input type="checkbox" checked={agreedToTest}
                                onChange={(e) => setAgreedToTest(e.target.checked)} />{' '}
                            {ar ? 'أوافق على متابعة محاكاة التسجيل دون حساب أو بيانات فعلية.' : 'I agree to continue a simulated registration without a real account or personal data.'}
                        </label>
                        <button type="button" className="btn btn-primary" disabled={!agreedToTest}
                            onClick={() => { setRegistrationStep(1); setRegistrationError(false); }}>
                            {ar ? 'إنشاء حساب تجريبي – التحقق' : 'Create demo account – verify'}
                        </button>
                    </React.Fragment>}
                    {registrationStep === 1 && <React.Fragment>
                        <p>{ar ? 'محاكاة رمز التحقق OTP (لم يُرسل بريد أو SMS): أدخل الرمز الموضح 123456.' : 'Simulated OTP (no email or SMS sent). Enter the displayed demo code: 123456.'}</p>
                        <div className="form-group">
                            <label htmlFor="audi-demo-otp">{ar ? 'رمز التحقق التجريبي' : 'Demo verification code'}</label>
                            <input id="audi-demo-otp" className="form-control" inputMode="numeric"
                                maxLength={6} autoComplete="off" value={demoOtp}
                                onChange={(e) => { setDemoOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 6)); setRegistrationError(false); }} />
                        </div>
                        {registrationError && <p className="text-danger" role="alert">{ar ? 'الرمز التجريبي غير صحيح.' : 'Incorrect demo code.'}</p>}
                        <button type="button" className="btn btn-secondary mr-2 ml-2" onClick={() => setRegistrationStep(0)}>
                            {ar ? 'رجوع' : 'Back'}
                        </button>
                        <button type="button" className="btn btn-primary" onClick={() => {
                            if (demoOtp !== '123456') { setRegistrationError(true); return; }
                            setRegistrationStep(2);
                        }}>
                            {ar ? 'تحقق من الرمز' : 'Verify code'}
                        </button>
                    </React.Fragment>}
                    {registrationStep === 2 && <React.Fragment>
                        <div className="alert alert-info" role="status">
                            <strong>{ar ? 'اكتملت محاكاة تسجيل العميل الجديد' : 'New customer registration simulated'}</strong>
                            <p className="mb-0">{ar ? 'الهوية التجريبية: Hassan Goda. لا يوجد حساب Odoo أو تأكيد بريد حقيقي. اضغط متابعة لتجربة شراء فرامل Audi.'
                                : 'Demo identity: Hassan Goda. No real Odoo account or verified email. Continue to the Audi brakes purchase demo.'}</p>
                        </div>
                        <button type="button" className="btn btn-primary" onClick={() => save({ ...demo, registered: true })}>
                            {ar ? 'الدخول للتجربة واختيار Audi' : 'Enter demo and select Audi'}
                        </button>
                    </React.Fragment>}
                </React.Fragment> : <React.Fragment>
                    <div className="alert alert-info">
                        {ar ? 'تسجيل دخول تجريبي لهوية Hassan Goda فقط، دون كلمة مرور أو مصادقة حقيقية مع Odoo. إن لم يكن لديك حساب، اختر «عميل جديد» أعلاه.'
                            : 'Demo sign-in under the display-only Hassan Goda identity. No password and no real Odoo authentication. New customers should use the registration steps above.'}
                    </div>
                    <button type="button" className="btn btn-primary" onClick={() => save({ ...demo, registered: true })}>
                        {ar ? 'دخول تجريبي دون كلمة مرور' : 'Demo sign-in without password'}
                    </button>
                </React.Fragment>}
            </div></div>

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
                    {isTracking && demo.step < 7 ? (
                        <div className="alert alert-info">
                            {ar ? 'لم تُكمل المحاكاة مرحلة تأكيد الشراء. ابدأ من السلة أولًا.' : 'Complete the demo checkout from the cart first.'}
                            <div className="mt-2"><a className="btn btn-primary" href="/cart?demo=audi-brakes">
                                {ar ? 'إلى تجربة السلة' : 'Go to demo cart'}
                            </a></div>
                        </div>
                    ) : (
                        <div className="card mb-3"><div className="card-body">
                            <h2 className="h5">{label(stages[demo.step])}</h2>
                            {demo.step === 0 && <div className="form-group">
                                <h3 className="h6">{ar ? 'المرحلة الثانية من 12: اختيار السوق والعملة' : 'Step 2 of 12: Select market and currency'}</h3>
                                <label htmlFor="audi-demo-market-stage2">{ar ? 'دولة البيع والتوصيل' : 'Sales and delivery market'}</label>
                                <select id="audi-demo-market-stage2" className="form-control" value={demo.market}
                                    onChange={(e) => changeMarket(e.target.value === 'EG' ? 'EG' : 'SA')}>
                                    <option value="SA">{ar ? 'السعودية — ريال سعودي (SAR)' : 'Saudi Arabia — Saudi riyal (SAR)'}</option>
                                    <option value="EG">{ar ? 'مصر — جنيه مصري (EGP)' : 'Egypt — Egyptian pound (EGP)'}</option>
                                </select>
                                <p className="alert alert-info mt-3" role="status">
                                    {demo.market === 'SA'
                                        ? (ar ? 'تم اختيار السوق السعودي: العملة SAR. خيارات الدفع والتوصيل السعودية تظهر في الخطوات اللاحقة، والتسعير الحقيقي ينتظر Odoo.'
                                            : 'Saudi Arabia selected: SAR. Local payment/shipping choices follow; real pricing requires Odoo.')
                                        : (ar ? 'تم اختيار مصر: العملة EGP. يلزم قائمة أسعار معتمدة بالجنيه المصري من Odoo؛ لا نحول الأسعار من الريال تلقائيًا.'
                                            : 'Egypt selected: EGP. An Odoo-approved EGP price list is required; we do not calculate an invented SAR exchange rate.')}
                                </p>
                                <p className="small text-muted">{ar ? 'اختيار الدولة لا ينشئ طلبًا أو يفعل الدفع.' : 'Market selection does not create an order or activate charging.'}</p>
                            </div>}
                            {demo.step === 1 && <p>{ar
                                ? 'السيارة المختارة للمحاكاة: Audi A8 — 2023. لا تمثل هذه الخطوة تحقق VIN أو توافق فني.'
                                : 'Demo vehicle: Audi A8 — 2023. This is not VIN or technical fitment verification.'}</p>}
                            {demo.step === 2 && <div>
                                <strong>{ar ? 'قطعة فرامل افتراضية — رقم 0000212' : 'Illustrative brake part — reference 0000212'}</strong>
                                <p>{ar ? 'سعر نموذجي افتراضي 50 ر.س؛ لا يُعتبر سعر Odoo معتمدًا ولا تأكيدًا للتوافق.' : 'Illustrative 50 SAR price; not an Odoo quotation or fitment confirmation.'}</p>
                            </div>}
                            {demo.step === 4 && <div className="form-group">
                                <label htmlFor="audi-demo-qty">{ar ? 'الكمية في السلة التجريبية' : 'Demo cart quantity'}</label>
                                <select id="audi-demo-qty" className="form-control" style={{ maxWidth: 110 }}
                                    value={demo.qty} onChange={(e) => save({ ...demo, qty: Number(e.target.value) })}>
                                    {[1, 2, 3, 4, 5].map((q) => <option value={q} key={q}>{q}</option>)}
                                </select>
                                <p className="mt-2">{ar ? 'إجمالي توضيحي للقطعة قبل الضريبة والشحن: ' : 'Illustrative item subtotal before tax/shipping: '}
                                    {demo.market === 'SA' ? (50 * demo.qty) + ' SAR' : (ar ? 'يلزم سعر EGP معتمد من Odoo' : 'Verified Odoo EGP quote required')}</p>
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
                            {demo.step === 5 && <div>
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
                            {demo.step === 6 && <div className="alert alert-info">
                                <strong>{ar ? 'تمت محاكاة الشراء فقط' : 'Checkout simulated successfully'}</strong>
                                <p className="mb-0">{ar ? 'لم تُنشأ فاتورة أو أمر بيع في Odoo ولم يُخصم أي مبلغ. اضغط متابعة لعرض تتبع الشحنة الافتراضي.' :
                                    'No invoice or Odoo sales order was created and no money was charged. Continue to the simulated shipment timeline.'}</p>
                            </div>}
                            {demo.step >= 7 && <div className="alert alert-info">
                                <strong>{ar ? 'حالة شحن تمثيلية لا تعكس شركة نقل حقيقية' : 'Illustrative shipment state; not a carrier event'}</strong>
                                <p className="mb-0">{demo.step === 10
                                    ? (ar ? 'اكتملت الرحلة التجريبية حتى الاستلام الافتراضي.' : 'The demo journey has reached simulated delivery.')
                                    : (ar ? 'يمكن متابعة المراحل يدويًا للاختبار فقط.' : 'Advance manually to preview later delivery stages.')}</p>
                            </div>}
                            <div className="d-flex flex-wrap mt-3" style={{ gap: 8 }}>
                                {demo.step < stages.length - 1 && <button type="button" className="btn btn-primary"
                                    disabled={(demo.step === 4 && !demo.city) || (demo.step === 5 && (!demo.payment || !demo.consent))}
                                    onClick={advance}>
                                    {demo.step === 5 ? (ar ? 'إتمام الشراء التجريبي دون دفع' : 'Complete demo checkout (no charge)')
                                        : demo.step === 6 ? (ar ? 'تتبع الشحنة التجريبية' : 'Track simulated shipment')
                                            : (ar ? 'متابعة المرحلة التالية' : 'Continue to next stage')}
                                </button>}
                                {demo.step === 10 && <button type="button" className="btn btn-secondary" onClick={reset}>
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
