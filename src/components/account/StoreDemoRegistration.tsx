import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import StoreDemoApiStep from '~/components/shop/StoreDemoApiStep';
import { DEMO_EMAIL, DEMO_NAME, demoSearchUrl, readStoreDemo, updateStoreDemo, activateHassanDemo } from '~/services/commerce/storefrontDemo';

// Test-only form inside existing /account/login page; no password, SMS or backend request.
export default function StoreDemoRegistration() {
    const router = useRouter();
    const ar = router.locale === 'ar';
    const [code, setCode] = useState('');
    const [stage, setStage] = useState<'details' | 'verify' | 'done'>(
        readStoreDemo().registered ? 'done' : 'details',
    );
    const [error, setError] = useState(false);
    const [consent, setConsent] = useState(false);
    const [showMarketHandoff, setShowMarketHandoff] = useState(false);
    useEffect(() => { activateHassanDemo(); }, []);
    return (
        <section className="card mb-4" aria-label={ar ? 'التسجيل التجريبي على الموقع' : 'Storefront test registration'}>
            <div className="card-body">
                <h3 className="card-title">{ar ? 'إنشاء حساب عميل — تجربة شراء عبر صفحات الموقع' : 'Create a customer account — storefront purchase test'}</h3>
                <p className="alert alert-warning" role="status">
                    {ar ? 'وضع الاختبار فقط. هوية حسن جودة معروضة للتجربة، ولا تُنشأ حسابات حقيقية أو ترسل رسائل أو تُجمع كلمات مرور.'
                        : 'TEST MODE. Hassan Goda is a preset display identity; no real account, message or password is created.'}
                </p>
                {stage === 'details' && <React.Fragment>
                    <div className="form-group">
                        <label htmlFor="store-demo-name">{ar ? 'اسم العميل التجريبي' : 'Demo customer name'}</label>
                        <input id="store-demo-name" className="form-control" value={DEMO_NAME} readOnly />
                    </div>
                    <div className="form-group">
                        <label htmlFor="store-demo-email">{ar ? 'البريد الإلكتروني التجريبي' : 'Demo email'}</label>
                        <input id="store-demo-email" className="form-control" type="email" value={DEMO_EMAIL} readOnly />
                    </div>
                    <div className="form-group">
                        <label htmlFor="store-demo-market">{ar ? 'بلد العميل' : 'Customer market'}</label>
                        <select id="store-demo-market" className="form-control" defaultValue={readStoreDemo().market}
                            onChange={(e) => updateStoreDemo({ market: e.target.value === 'EG' ? 'EG' : 'SA' })}>
                            <option value="SA">{ar ? 'السعودية (SAR)' : 'Saudi Arabia (SAR)'}</option>
                            <option value="EG">{ar ? 'مصر (EGP)' : 'Egypt (EGP)'}</option>
                        </select>
                    </div>
                    <label className="d-block mb-3">
                        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />{' '}
                        {ar ? 'أوافق على إنشاء هوية تجريبية محلية دون طلب شراء حقيقي.' : 'I agree to create only a local test identity.'}
                    </label>
                    <button type="button" className="btn btn-primary" disabled={!consent} onClick={() => setStage('verify')}>
                        {ar ? 'تسجيل جديد — إرسال رمز تحقق تجريبي' : 'Register — simulate verification'}
                    </button>
                </React.Fragment>}
                {stage === 'verify' && <React.Fragment>
                    <p>{ar ? 'رمز اختبار ثابت، لم يُرسل عبر البريد أو الجوال: 123456' : 'Visible test code, not sent to email or SMS: 123456'}</p>
                    <label htmlFor="store-demo-otp">{ar ? 'رمز التحقق' : 'Verification code'}</label>
                    <input id="store-demo-otp" className="form-control mb-2" inputMode="numeric"
                        value={code} maxLength={6}
                        onChange={(e) => { setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(false); }} />
                    {error && <p className="text-danger" role="alert">{ar ? 'رمز غير صحيح' : 'Incorrect code'}</p>}
                    <button type="button" className="btn btn-primary" onClick={() => {
                        if (code !== '123456') { setError(true); return; }
                        updateStoreDemo({ registered: true });
                        setStage('done');
                    }}>{ar ? 'تفعيل حساب الاختبار' : 'Activate test account'}</button>
                </React.Fragment>}
                {stage === 'done' && <React.Fragment>
                    <p className="alert alert-success">{ar ? 'تم تفعيل هوية حسن جودة التجريبية داخل المتصفح. ابدأ البحث عن الفرامل عبر صفحة الكتالوج الأصلية.' : 'Hassan Goda demo identity active in browser. Continue to the original storefront catalog.'}</p>
                    <StoreDemoApiStep step={1} completed onContinue={() => setShowMarketHandoff(true)} />
                    {showMarketHandoff && <StoreDemoApiStep step={2} completed
                        onContinue={() => router.push(demoSearchUrl)} />}
                    <button type="button" className="btn btn-primary" onClick={() => router.push(demoSearchUrl)}>
                        {ar ? 'البحث عن فرامل Audi A8 2023' : 'Search Audi A8 2023 brake pads'}
                    </button>
                </React.Fragment>}
            </div>
        </section>
    );
}
