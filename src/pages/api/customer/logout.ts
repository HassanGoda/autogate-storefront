import { NextApiRequest, NextApiResponse } from 'next';
import { configuredOdoo, odooCall, readSession, safeMutation, sessionCookie, identityCookie } from './_odoo';

export default async function logout(req: NextApiRequest, res: NextApiResponse) {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST') return res.status(405).json({ status: 'method_not_allowed' });
    if (!safeMutation(req)) return res.status(403).json({ status: 'origin_rejected' });
    const cookie = readSession(req);
    const base = configuredOdoo();
    // Always clear the local cookie, even when the Odoo service is unavailable.
    res.setHeader('Set-Cookie', [sessionCookie('', true), identityCookie('', '', true)]);
    if (base && cookie) {
        try { await odooCall(base, '/api/v1/user/logout', {}, cookie); }
        catch (_) { return res.status(200).json({ status: 'local_signed_out', remoteLogoutConfirmed: false }); }
    }
    return res.status(200).json({ status: 'success', remoteLogoutConfirmed: !!(base && cookie) });
}
