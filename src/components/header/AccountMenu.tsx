import React, { useState } from 'react';
import { useRouter } from 'next/router';
import AppLink from '~/components/shared/AppLink';
import url from '~/services/url';
import { useOdooAuth } from '~/components/account/OdooAuthProvider';

interface Props { onCloseMenu: () => void }

export default function AccountMenu({ onCloseMenu }: Props) {
    const { locale } = useRouter();
    const ar = locale === 'ar';
    const label = (a: string, e: string) => ar ? a : e;
    const { name, checking, refresh } = useOdooAuth();
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const signIn = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            const response = await fetch('/api/customer/login', {
                method: 'POST', credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ login: login.trim(), password }),
            });
            const result = await response.json();
            if (!response.ok || result.status !== 'success') {
                setError(result.status === 'invalid_credentials'
                    ? label('البريد الإلكتروني أو كلمة المرور غير صحيحة.', 'Invalid email or password.')
                    : label('تعذر تسجيل الدخول إلى Odoo.', 'Could not sign in to Odoo.'));
                return;
            }
            setPassword('');
            await refresh();
            window.dispatchEvent(new Event('autogate-auth-changed'));
            onCloseMenu();
        } catch (_) { setError(label('تعذر الاتصال بخدمة الدخول.', 'Sign-in service unavailable.')); }
        finally { setBusy(false); }
    };
    const signOut = async () => {
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            const response = await fetch('/api/customer/logout', {
                method: 'POST', credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' }, body: '{}',
            });
            if (!response.ok) throw new Error('logout_failed');
            await refresh();
            window.dispatchEvent(new Event('autogate-auth-changed'));
            onCloseMenu();
        } catch (_) { setError(label('تعذر تسجيل الخروج.', 'Could not sign out.')); }
        finally { setBusy(false); }
    };
    return <div className="account-menu">
        {checking ? <p className="p-3">{label('جارٍ التحقق من الحساب...', 'Checking account...')}</p>
            : name ? <div className="p-3">
                <p className="mb-3"><strong>{label('مرحبًا، ', 'Welcome, ')}{name}</strong></p>
                <AppLink href={url.signIn()} onClick={onCloseMenu}>
                    {label('حسابي والطلبات', 'My account and orders')}
                </AppLink>
                <div className="mt-3">
                    <button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={signOut}>
                        {label('تسجيل الخروج', 'Sign out')}
                    </button>
                </div>
            </div> : <form className="account-menu__form" onSubmit={signIn}>
                <div className="account-menu__form-title">{label('تسجيل الدخول إلى حسابك', 'Sign in to your account')}</div>
                {error && <div role="alert" className="alert alert-xs alert-danger">{error}</div>}
                <div className="form-group">
                    <label className="sr-only" htmlFor="header-odoo-email">{label('البريد الإلكتروني أو الجوال', 'Email or mobile')}</label>
                    <input id="header-odoo-email" type="text" className="form-control form-control-sm"
                        autoComplete="username" placeholder={label('البريد الإلكتروني أو الجوال', 'Email or mobile')}
                        value={login} onChange={e => setLogin(e.target.value)} required maxLength={254}/>
                </div>
                <div className="form-group">
                    <label className="sr-only" htmlFor="header-odoo-password">{label('كلمة المرور', 'Password')}</label>
                    <div className="account-menu__form-forgot">
                        <input id="header-odoo-password" type="password" className="form-control form-control-sm"
                            autoComplete="current-password" placeholder={label('كلمة المرور', 'Password')}
                            value={password} onChange={e => setPassword(e.target.value)} required/>
                    </div>
                </div>
                <div className="form-group account-menu__form-button">
                    <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                        {busy ? label('جارٍ الدخول...', 'Signing in...') : label('تسجيل الدخول', 'Sign in')}
                    </button>
                </div>
                <div className="account-menu__form-link">
                    <AppLink href={url.signUp()} onClick={onCloseMenu}>{label('إنشاء حساب جديد', 'Create account')}</AppLink>
                </div>
            </form>}
        {error && name && <p role="alert" className="alert alert-warning">{error}</p>}
    </div>;
}
