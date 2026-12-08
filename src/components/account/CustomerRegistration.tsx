import React, { useState } from 'react';
import { useRouter } from 'next/router';

type RegistrationFields = { name: string; login: string; mobile: string; password: string; confirm: string; lang: 'ar_001' | 'en_US' };
const initial: RegistrationFields = { name: '', login: '', mobile: '', password: '', confirm: '', lang: 'ar_001' };
const normalizeSaudiMobile = (input: string) => {
    const digits = input.replace(/[^0-9]/g, '');
    if (/^05\d{8}$/.test(digits)) return '+966' + digits.slice(1);
    if (/^5\d{8}$/.test(digits)) return '+966' + digits;
    if (/^9665\d{8}$/.test(digits)) return '+' + digits;
    return null;
};

export default function CustomerRegistration() {
    const router = useRouter();
    const ar = router.locale === 'ar';
    const isHttpTest = process.env.NEXT_PUBLIC_ODOO_HTTP_TEST === '1';
    const minimumPasswordLength = 8;
    const strongPassword = (value: string) => value.length >= 8 && /[a-z]/.test(value)
        && /[A-Z]/.test(value) && /[0-9]/.test(value) && /[^a-zA-Z0-9 ]/.test(value);
    const [values, setValues] = useState<RegistrationFields>({ ...initial, lang: ar ? 'ar_001' : 'en_US' });
    const [accepted, setAccepted] = useState(false);
    const [pending, setPending] = useState(false);
    const [message, setMessage] = useState('');
    const [success, setSuccess] = useState(false);
    const update = (key: keyof RegistrationFields, value: string) => setValues(previous => ({ ...previous, [key]: value }));
    const label = (arabic: string, english: string) => ar ? arabic : english;
    const submit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setMessage('');
        if (pending) return;
        const mobile = normalizeSaudiMobile(values.mobile);
        if (!values.name.trim() || values.name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.login.trim())
            || !mobile || !strongPassword(values.password) || values.password !== values.confirm || !accepted) {
            setMessage(label('تحقق من الاسم والبريد والجوال السعودي وكلمة المرور (8 أحرف مع حرف كبير وصغير ورقم ورمز خاص) وتطابقها والموافقة على الشروط.',
                'Check name, email, Saudi mobile, password (8 characters, upper/lowercase, digit and symbol), matching confirmation and terms.'));
            return;
        }
        setPending(true);
        try {
            const response = await fetch('/api/customer/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: values.name.trim(), login: values.login.trim(), password: values.password,
                    mobile, country_code: 'SA', lang: values.lang }),
            });
            const result: { status?: string; message?: string } = await response.json();
            if (response.ok && result.status === 'success') {
                setSuccess(true);
                // A newly registered customer is signed in via the same Odoo
                // authentication endpoint, never by trusting registration alone.
                try {
                const authResponse = await fetch('/api/customer/login', {
                    method: 'POST', credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ login: values.login.trim(), password: values.password }),
                });
                const authResult: { status?: string } = await authResponse.json();
                setValues(previous => ({ ...previous, password: '', confirm: '' }));
                if (authResponse.ok && authResult.status === 'success') {
                    window.dispatchEvent(new Event('autogate-auth-changed'));
                    setMessage(label('تم إنشاء الحساب وتسجيل الدخول تلقائيًا. مرحبًا بك في AutoGate.',
                        'Your account was created and you are now signed in. Welcome to AutoGate.'));
                } else {
                    setMessage(label('تم إنشاء الحساب، ولكن تعذر الدخول تلقائيًا. يرجى تسجيل الدخول من النموذج المجاور.',
                        'Your account was created, but automatic sign-in was unavailable. Please sign in using the adjacent form.'));
                }
                } catch (_) {
                    setValues(previous => ({ ...previous, password: '', confirm: '' }));
                    setMessage(label('تم إنشاء الحساب. يرجى تسجيل الدخول من النموذج المجاور.',
                        'Account created. Please sign in using the adjacent form.'));
                }
            } else if (result.status === 'duplicate_account') {
                setMessage(label('البريد الإلكتروني أو الجوال مسجل مسبقًا.', 'This email or mobile is already registered.'));
            } else if (result.status === 'odoo_connection_failed' || result.status === 'odoo_timeout') {
                setMessage(label('تعذر الاتصال بخادم Odoo أو انتهت مهلة الاتصال. يلزم فحص المنفذ 8069 وجدار الحماية من جهة الخادم.',
                    'Odoo server is unreachable or timed out. Check port 8069 and server firewall.'));
            } else if (result.status === 'odoo_rpc_error') {
                setMessage(label('وصل الطلب إلى Odoo لكنه أعاد خطأ في معالجة التسجيل. يرجى مراجعة سجلات Odoo لدى المبرمج.',
                    'Odoo returned a registration processing error. The backend developer should inspect Odoo logs.'));
            } else if (result.status === 'odoo_http_error' || result.status === 'odoo_unexpected_response') {
                setMessage(label('استجابة Odoo غير متوقعة. يلزم مراجعة إعدادات مسار API وإصدار الخادم.',
                    'Unexpected Odoo response. Check the API route and server version.'));
            } else if (result.status === 'unavailable') {
                setMessage(label('إنشاء الحساب غير متاح حاليًا حتى يتم إعداد خادم Odoo الآمن.',
                    'Registration is unavailable until the secure Odoo server is configured.'));
            } else {
                setMessage(label('تعذر إنشاء الحساب. حاول لاحقًا.', 'Could not create account. Try again later.'));
            }
        } catch (_) {
            setMessage(label('تعذر الاتصال بخدمة التسجيل. حاول لاحقًا.', 'Could not reach registration service. Try later.'));
        } finally {
            setPending(false);
        }
    };
    return (
        <section id="customer-registration" aria-label={label('تسجيل عميل جديد', 'New customer registration')}>
            <h3 className="card-title">{label('تسجيل عميل جديد', 'Create a new customer account')}</h3>
            <p className="text-muted">{label('حساب أفراد - المملكة العربية السعودية', 'Individual customer - Saudi Arabia')}</p>
            {isHttpTest && <p className="alert alert-warning" role="note">{label('اختبار الربط: الاتصال بين AutoGate وOdoo عبر HTTP غير مشفّر، وقد تُكشف البيانات وكلمة المرور أثناء النقل. يمكنك إدخال بيانات الاختبار التي تختارها؛ لا تستخدم كلمة مرور لحساب آخر.',
                'Integration test: AutoGate to Odoo uses unencrypted HTTP; details and passwords may be intercepted. You may use your own test details, but never reuse a password from another account.')}</p>}
            {message && <div role="status" className={success ? 'alert alert-success' : 'alert alert-warning'}>{message}</div>}
            {!success && <form onSubmit={submit}>
                <div className="form-group">
                    <label htmlFor="customer-name">{label('الاسم الكامل *', 'Full name *')}</label>
                    <input id="customer-name" className="form-control" autoComplete="name" required minLength={2} maxLength={120}
                        value={values.name} onChange={event => update('name', event.target.value)} />
                </div>
                <div className="form-group">
                    <label htmlFor="customer-email">{label('البريد الإلكتروني *', 'Email address *')}</label>
                    <input id="customer-email" type="email" className="form-control" autoComplete="email" required maxLength={254}
                        value={values.login} onChange={event => update('login', event.target.value)} />
                </div>
                <div className="form-group">
                    <label htmlFor="customer-mobile">{label('رقم الجوال السعودي *', 'Saudi mobile number *')}</label>
                    <input id="customer-mobile" type="tel" className="form-control" autoComplete="tel" required
                        inputMode="tel" placeholder="+9665XXXXXXXX" maxLength={18}
                        value={values.mobile} onChange={event => update('mobile', event.target.value)} />
                    <small className="form-text text-muted">{label('مثال: 05XXXXXXXX أو +9665XXXXXXXX', 'Example: 05XXXXXXXX or +9665XXXXXXXX')}</small>
                </div>
                <div className="form-group">
                    <label htmlFor="customer-password">{label('كلمة المرور *', 'Password *')}</label>
                    <input id="customer-password" type="password" className="form-control" autoComplete="new-password" required
                        minLength={minimumPasswordLength} maxLength={128} value={values.password} onChange={event => update('password', event.target.value)} />
                </div>
                <small className="form-text text-muted mb-2">{label('8 أحرف على الأقل، حرف كبير وحرف صغير ورقم ورمز خاص.', 'At least 8 characters, uppercase, lowercase, number and symbol.')}</small>
                <div className="form-group">
                    <label htmlFor="customer-confirm">{label('تأكيد كلمة المرور *', 'Confirm password *')}</label>
                    <input id="customer-confirm" type="password" className="form-control" autoComplete="new-password" required
                        minLength={minimumPasswordLength} maxLength={128} value={values.confirm} onChange={event => update('confirm', event.target.value)} />
                </div>
                <div className="form-group">
                    <label htmlFor="customer-country">{label('الدولة', 'Country')}</label>
                    <input id="customer-country" className="form-control" value={label('المملكة العربية السعودية', 'Saudi Arabia')} readOnly />
                </div>
                <div className="form-group">
                    <label htmlFor="customer-lang">{label('اللغة', 'Language')}</label>
                    <select id="customer-lang" className="form-control" value={values.lang}
                        onChange={event => update('lang', event.target.value)}>
                        <option value="ar_001">العربية</option>
                        <option value="en_US">English</option>
                    </select>
                </div>
                <label className="d-block mb-3" htmlFor="customer-consent">
                    <input id="customer-consent" type="checkbox" checked={accepted} onChange={event => setAccepted(event.target.checked)} />{' '}
                    {label('أوافق على استخدام بياناتي لإنشاء حساب AutoGate.', 'I consent to using my details to create an AutoGate account.')}
                </label>
                <button type="submit" className="btn btn-primary" disabled={pending || !accepted}>
                    {pending ? label('جارٍ إنشاء الحساب...', 'Creating account...') : label('إنشاء حساب', 'Create account')}
                </button>
                <p className="small text-muted mt-3">{label('لم يتم تفعيل التحقق عبر SMS بعد؛ يجري إرسال التسجيل إلى Odoo عبر اتصال HTTP مؤقت غير مشفّر.',
                    'SMS verification is not yet supported; registration requires the Odoo service.')}</p>
            </form>}
        </section>
    );
}
