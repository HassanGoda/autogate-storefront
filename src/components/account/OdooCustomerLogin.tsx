import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

type User = { id?: number; partner_id?: number; name: string };
type Result = { status: string; user?: User; orders?: { total: number } };
export default function OdooCustomerLogin() {
    const { locale } = useRouter();
    const ar = locale === 'ar';
    const label = (a: string, e: string) => ar ? a : e;
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [user, setUser] = useState<User | null>(null);
    const [orders, setOrders] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [notice, setNotice] = useState('');
    useEffect(() => {
        let active = true;
        fetch('/api/customer/session', { credentials: 'same-origin', cache: 'no-store' })
            .then(r => r.json()).then((data: Result) => {
                if (active && data.status === 'success') {
                    setUser({ name: typeof data.user?.name === 'string' ? data.user.name : label('عميل AutoGate', 'AutoGate customer') });
                    setOrders(data.orders?.total || 0);
                }
            }).catch(() => {});
        return () => { active = false; };
    }, []);
    const signIn = async (event: React.FormEvent) => {
        event.preventDefault();
        if (loading) return;
        setLoading(true);
        setNotice('');
        try {
            const response = await fetch('/api/customer/login', {
                method: 'POST', credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ login: login.trim(), password }),
            });
            const result: Result = await response.json();
            if (response.ok && result.status === 'success' && result.user) {
                setUser(result.user);
                window.dispatchEvent(new Event('autogate-auth-changed'));
                setPassword('');
                setNotice(label('تم تسجيل الدخول بنجاح إلى Odoo.', 'Signed in successfully to Odoo.'));
                const sessionResponse = await fetch('/api/customer/session', { credentials: 'same-origin', cache: 'no-store' });
                const check: Result = await sessionResponse.json();
                if (check.status === 'success') setOrders(check.orders?.total || 0);
            } else {
                setNotice(result.status === 'invalid_credentials'
                    ? label('البريد الإلكتروني أو كلمة المرور غير صحيحة.', 'Invalid login or password.')
                    : label('تعذر تسجيل الدخول إلى Odoo. حاول مرة أخرى.', 'Could not sign in to Odoo.'));
            }
        } catch (_) { setNotice(label('تعذر الاتصال بخدمة الدخول.', 'Login service unavailable.')); }
        finally { setLoading(false); }
    };
    const signOut = async () => {
        if (loading) return;
        setLoading(true);
        try {
            const response = await fetch('/api/customer/logout', {
                method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
                body: '{}',
            });
            const result: Result = await response.json();
            if (!response.ok) throw new Error('logout_failed');
            setUser(null); setOrders(null);
            window.dispatchEvent(new Event('autogate-auth-changed')); setNotice(label('تم تسجيل الخروج.', 'Signed out.'));
            if (result.status === 'local_signed_out') {
                setNotice(label('تم إنهاء الجلسة في AutoGate؛ تعذر تأكيد إنهائها في Odoo.', 'Signed out locally; remote Odoo logout could not be confirmed.'));
            }
        } catch (_) { setNotice(label('تعذر تسجيل الخروج. حاول مرة أخرى.', 'Could not sign out. Try again.')); }
        finally { setLoading(false); }
    };
    return <div id="odoo-customer-login">
        {notice && <div role="status" className="alert alert-info">{notice}</div>}
        {user ? <div>
            <div className="alert alert-success">{label('الحساب متصل بـ Odoo', 'Odoo account connected')}</div>
            <p><strong>{user.name}</strong></p>
            {orders !== null && <p>{label('عدد الطلبات الحالية:', 'Current orders:')} {orders}</p>}
            <p className="small text-muted">{label('الخطوة الأولى: تسجيل الحساب والدخول والتحقق من الجلسة.', 'Step 1: registration, login and session verification.')}</p>
            <button type="button" className="btn btn-primary" onClick={signOut} disabled={loading} id="odoo-logout">
                {label('تسجيل الخروج', 'Sign out')}
            </button>
        </div> : <form onSubmit={signIn}>
            <div className="form-group">
                <label htmlFor="odoo-login-email">{label('البريد الإلكتروني أو الجوال', 'Email or mobile')}</label>
                <input id="odoo-login-email" className="form-control" autoComplete="username"
                    required value={login} onChange={e => setLogin(e.target.value)} />
            </div>
            <div className="form-group">
                <label htmlFor="odoo-login-password">{label('كلمة المرور', 'Password')}</label>
                <input id="odoo-login-password" className="form-control" type="password" autoComplete="current-password"
                    required value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <button id="odoo-login-submit" className="btn btn-primary mt-3" disabled={loading} type="submit">
                {loading ? label('جارٍ التحقق...', 'Signing in...') : label('تسجيل الدخول', 'Sign in')}
            </button>
        </form>}
    </div>;
}
