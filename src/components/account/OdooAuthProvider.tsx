import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

type AuthState = { name: string | null; checking: boolean; refresh: () => Promise<void> };
const AuthContext = createContext<AuthState>({ name: null, checking: true, refresh: async () => {} });

export function OdooAuthProvider({ children }: { children: React.ReactNode }) {
    const [name, setName] = useState<string | null>(null);
    const [checking, setChecking] = useState(true);
    const refresh = useCallback(async () => {
        try {
            const response = await fetch('/api/customer/session', { credentials: 'same-origin', cache: 'no-store' });
            if (!response.ok) {
                // 502/503 are transient outages: do not assert a valid login or display cached identity.
                setName(null);
                return;
            }
            const result = await response.json();
            setName(result.status === 'success' && typeof result.user?.name === 'string'
                ? result.user.name : null);
        } catch (_) { setName(null); }
        finally { setChecking(false); }
    }, []);
    useEffect(() => {
        refresh();
        const onAuthChanged = () => { refresh(); };
        const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
        window.addEventListener('autogate-auth-changed', onAuthChanged);
        document.addEventListener('visibilitychange', onVisible);
        return () => {
            window.removeEventListener('autogate-auth-changed', onAuthChanged);
            document.removeEventListener('visibilitychange', onVisible);
        };
    }, [refresh]);
    return <AuthContext.Provider value={{ name, checking, refresh }}>{children}</AuthContext.Provider>;
}
export const useOdooAuth = () => useContext(AuthContext);
