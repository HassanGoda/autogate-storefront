import { NextApiRequest, NextApiResponse } from 'next';

// Never expose the Odoo server session to browser JavaScript.
export const SESSION_COOKIE = 'ag_odoo_session';

export function configuredOdoo(): URL | null {
    try {
        const host = process.env.ODOO_API_BASE_URL;
        if (!host) return null;
        const base = new URL(host);
        const testHttp = (process.env.VERCEL_ENV === 'production' || process.env.VERCEL_ENV === 'preview')
            && process.env.ODOO_ALLOW_INSECURE_TEST_HTTP === '1'
            && base.protocol === 'http:'
            && base.hostname === '135.181.43.43'
            && base.port === '8069';
        if ((base.protocol !== 'https:' && !testHttp) || base.username || base.password
            || base.search || base.hash || base.pathname !== '/') return null;
        return base;
    } catch (_) { return null; }
}

export function readSession(req: NextApiRequest): string | null {
    const session = req.cookies[SESSION_COOKIE];
    return typeof session === 'string' && /^[a-zA-Z0-9_-]{16,256}$/.test(session) ? session : null;
}

export function sessionCookie(session: string, clear = false) {
    return [
        SESSION_COOKIE + '=' + (clear ? '' : encodeURIComponent(session)),
        'Path=/api/customer',
        'HttpOnly', 'Secure', 'SameSite=Strict',
        'Max-Age=' + (clear ? '0' : '28800'),
    ].join('; ');
}

export function safeMutation(req: NextApiRequest): boolean {
    const origin = req.headers.origin;
    const host = req.headers.host;
    if (!origin || !host) return false;
    try {
        const url = new URL(origin);
        return url.protocol === 'https:' && url.host === host;
    } catch (_) { return false; }
}

export async function odooCall(base: URL, route: string, params: object, session?: string) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
        const response = await fetch(new URL(route, base).toString(), {
            method: 'POST',
            redirect: 'error',
            headers: {
                'Content-Type': 'application/json', Accept: 'application/json',
                ...(session ? { Cookie: 'session_id=' + session } : {}),
            },
            body: JSON.stringify({ jsonrpc: '2.0', params }),
            signal: controller.signal,
        });
        if (!response.ok) throw new Error('upstream_http');
        return await response.json();
    } finally { clearTimeout(timer); }
}

export function unsupported(res: NextApiResponse) {
    return res.status(503).json({ status: 'unavailable' });
}
