import { NextApiRequest, NextApiResponse } from 'next';
import { createHmac, timingSafeEqual } from 'crypto';

// Never expose the Odoo server session to browser JavaScript.
const IDENTITY_COOKIE = 'ag_odoo_identity';

// Display-only name signed using the private server-side Odoo session.
// The signature prevents a user-supplied cookie from being treated as an Odoo name.
export function identityCookie(name: string, session: string, clear = false): string {
    const value = clear ? '' : Buffer.from(name.slice(0, 120), 'utf8').toString('base64url');
    const signature = clear ? '' : createHmac('sha256', session).update(value).digest('hex');
    return [IDENTITY_COOKIE + '=' + (clear ? '' : value + '.' + signature),
        'Path=/api/customer', 'HttpOnly', 'Secure', 'SameSite=Strict',
        'Max-Age=' + (clear ? '0' : '28800')].join('; ');
}

export function readIdentity(req: NextApiRequest, session: string): string | null {
    const raw = req.cookies[IDENTITY_COOKIE];
    if (!raw || typeof raw !== 'string' || raw.length > 600) return null;
    const [value, sig, extra] = raw.split('.');
    if (extra || !value || !sig || !/^[A-Za-z0-9_-]+$/.test(value) || !/^[a-f0-9]{64}$/.test(sig)) return null;
    const expected = createHmac('sha256', session).update(value).digest('hex');
    if (!timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(sig, 'hex'))) return null;
    try { const name = Buffer.from(value, 'base64url').toString('utf8').trim(); return name.length >= 2 && name.length <= 120 ? name : null; }
    catch (_) { return null; }
}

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
