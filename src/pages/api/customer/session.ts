import { NextApiRequest, NextApiResponse } from 'next';
import { configuredOdoo, odooCall, readSession, sessionCookie, readIdentity, identityCookie, unsupported } from './_odoo';

export default async function session(req: NextApiRequest, res: NextApiResponse) {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'GET') return res.status(405).json({ status: 'method_not_allowed' });
    const cookie = readSession(req);
    if (!cookie) return res.status(401).json({ status: 'session_expired' });
    const base = configuredOdoo();
    if (!base) return unsupported(res);
    try {
        const response = await odooCall(base, '/api/v1/orders', { page: 1 }, cookie);
        const result = response.result || {};
        if (result.status === 'session_expired') {
            res.setHeader('Set-Cookie', [sessionCookie('', true), identityCookie('', '', true)]);
            return res.status(401).json({ status: 'session_expired' });
        }
        if (result.status !== 'success') return res.status(502).json({ status: 'odoo_error' });
        return res.status(200).json({
            status: 'success',
            user: { name: readIdentity(req, cookie) },
            orders: { total: Number.isInteger(result.total) ? result.total : 0,
                // Never return potentially sensitive order records as part of a login health check.
            },
        });
    } catch (_) { return res.status(502).json({ status: 'odoo_unreachable' }); }
}
