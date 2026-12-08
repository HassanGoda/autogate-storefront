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
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const signOut = async () => {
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
        {checking ? <p className="p-3">{label('جارٍ التحقق من الحساب...', 'Checking your account...')}</p>
            : name ? <div className="p-3">
                <p className="mb-3"><strong>{label('مرحبًا، ', 'Welcome, ')}{name}</strong></p>
                <AppLink href={url.signUp()} onClick={onCloseMenu}>
                    {label('حسابي والطلبات', 'My account and orders')}
                </AppLink>
                <div className="mt-3">
                    <button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={signOut}>
                        {label('تسجيل الخروج', 'Sign out')}
                    </button>
                </div>
            </div> : <div className="p-3">
                <p>{label('مرحبًا بك في أوتوجيت', 'Welcome to AutoGate')}</p>
                <AppLink href={url.signUp()} onClick={onCloseMenu}>
                    {label('تسجيل الدخول أو إنشاء حساب', 'Sign in or create an account')}
                </AppLink>
            </div>}
        {error && <p role="alert" className="alert alert-warning">{error}</p>}
    </div>;
}
