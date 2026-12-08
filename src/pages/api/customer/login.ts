import { NextApiRequest, NextApiResponse } from 'next';
import { configuredOdoo, odooCall, safeMutation, sessionCookie, identityCookie, unsupported } from './_odoo';

export default async function login(req: NextApiRequest, res: NextApiResponse) {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST') return res.status(405).json({ status: 'method_not_allowed' });
    if (!safeMutation(req)) return res.status(403).json({ status: 'origin_rejected' });
    const base = configuredOdoo();
    if (!base) return unsupported(res);
    const data = req.body || {};
    const loginValue = typeof data.login === 'string' ? data.login.trim() : '';
    const password = typeof data.password === 'string' ? data.password : '';
    if (loginValue.length < 3 || loginValue.length > 254 || !password || password.length > 128) {
        return res.status(400).json({ status: 'invalid_input' });
    }
    try {
        const answer = await odooCall(base, '/api/v1/user/login', { login: loginValue, password });
        const result = answer.result || {};
        if (result.status === 'invalid_credentials') return res.status(401).json({ status: 'invalid_credentials' });
        const session = result.data?.session_id;
        if (result.status !== 'success' || typeof session !== 'string' || !/^[a-zA-Z0-9_-]{16,256}$/.test(session)
            || !Number.isInteger(result.data?.user_id) || !Number.isInteger(result.data?.partner_id)) {
            return res.status(502).json({ status: 'odoo_error' });
        }
        const displayName = typeof result.data.name === 'string' && result.data.name.trim()
            ? result.data.name.trim() : loginValue;
        res.setHeader('Set-Cookie', [sessionCookie(session), identityCookie(displayName, session)]);
        return res.status(200).json({
            status: 'success',
            user: { id: result.data.user_id, partner_id: result.data.partner_id,
                name: displayName },
        });
    } catch (_) {
        return res.status(502).json({ status: 'odoo_unreachable' });
    }
}
