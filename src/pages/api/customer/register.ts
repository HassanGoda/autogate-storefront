import { NextApiRequest, NextApiResponse } from 'next';

type Response = { status: string; message?: string };
const normalizeMobile = (value: string): string | null => {
    const digits = value.replace(/[^0-9]/g, '');
    if (/^05\d{8}$/.test(digits)) return '+966' + digits.slice(1);
    if (/^5\d{8}$/.test(digits)) return '+966' + digits;
    if (/^9665\d{8}$/.test(digits)) return '+' + digits;
    return null;
};
export default async function register(req: NextApiRequest, res: NextApiResponse<Response>) {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ status: 'method_not_allowed' });
    }
    const configuredHost = process.env.ODOO_API_BASE_URL;
    if (!configuredHost) return res.status(503).json({ status: 'unavailable' });
    let base: URL;
    try {
        base = new URL(configuredHost);
        const insecureTestAllowed = (process.env.VERCEL_ENV === 'preview' || process.env.VERCEL_ENV === 'production')
            && process.env.ODOO_ALLOW_INSECURE_TEST_HTTP === '1'
            && base.protocol === 'http:'
            && base.hostname === '135.181.43.43'
            && base.port === '8069';
        if ((base.protocol !== 'https:' && !insecureTestAllowed) || base.username || base.password
            || base.search || base.hash || base.pathname !== '/') {
            return res.status(503).json({ status: 'unavailable' });
        }
    } catch (_) { return res.status(503).json({ status: 'unavailable' }); }
    const data = req.body || {};
    const name = typeof data.name === 'string' ? data.name.trim() : '';
    const login = typeof data.login === 'string' ? data.login.trim().toLowerCase() : '';
    const password = typeof data.password === 'string' ? data.password : '';
    const mobile = typeof data.mobile === 'string' ? normalizeMobile(data.mobile) : null;
    const lang = data.lang;
    if (name.length < 2 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(login)
        || login.length > 254 || password.length < (base.protocol === 'http:' ? 1 : 8) || password.length > 128 || !mobile
        || data.country_code !== 'SA' || (lang !== 'ar_001' && lang !== 'en_US')) {
        return res.status(400).json({ status: 'invalid_input' });
    }
    // Non-TLS integration is explicitly restricted to synthetic staging identities.
    // Never forward real customer credentials over HTTP.
    if (base.protocol === 'http:' && (!login.endsWith('@example.test') || !/^\+966500000\d{3}$/.test(mobile) || !/^test\b/i.test(name))) {
        return res.status(400).json({ status: 'test_email_required' });
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
        const upstream = await fetch(new URL('/api/v1/user/create', base).toString(), {
            method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ jsonrpc: '2.0', params: { name, login, password, mobile, country_code: 'SA', lang } }),
            signal: controller.signal,
            redirect: 'error',
        });
        if (!upstream.ok) return res.status(502).json({ status: 'upstream_error' });
        const body = await upstream.json();
        if (body.result?.status === 'success' && Number.isInteger(body.result?.data?.user_id)
            && Number.isInteger(body.result?.data?.partner_id)) {
            return res.status(201).json({ status: 'success' });
        }
        if (body.result?.status === 'duplicate_account') return res.status(409).json({ status: 'duplicate_account' });
        return res.status(502).json({ status: 'upstream_error' });
    } catch (_) {
        return res.status(502).json({ status: 'upstream_unreachable' });
    } finally { clearTimeout(timeout); }
}
