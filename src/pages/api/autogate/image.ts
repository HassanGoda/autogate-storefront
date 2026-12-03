import type { NextApiRequest, NextApiResponse } from 'next';
import http from 'http';
import https from 'https';

// Only permit images hosted on the configured Odoo origin.
// Never proxy arbitrary user-supplied external URLs.
const backend = process.env.ODOO_PARTS_API_URL || 'http://135.181.43.43:8069/api/v1/products/parts';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');
        return res.status(405).end();
    }
    const raw = req.query.url;
    if (typeof raw !== 'string' || raw.length > 2048) return res.status(400).end();

    let target: URL;
    let allowed: URL;
    try {
        target = new URL(raw);
        allowed = new URL(backend);
    } catch (_) {
        return res.status(400).end();
    }
    if (target.origin !== allowed.origin
        || !['http:', 'https:'].includes(target.protocol)
        || !target.pathname.startsWith('/web/image/')
        || !Number.isSafeInteger(Number(target.pathname.slice('/web/image/'.length)))
        || target.username || target.password) {
        return res.status(400).end();
    }
    const transport = target.protocol === 'https:' ? https : http;
    const request = transport.get(target, {
        timeout: 10000,
        headers: { Accept: 'image/*' },
    }, (upstream) => {
        const mime = String(upstream.headers['content-type'] || '').split(';')[0].toLowerCase();
        if (upstream.statusCode !== 200 || !['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'].includes(mime)) {
            upstream.resume();
            res.status(502).end();
            return;
        }
        const maxBytes = 5 * 1024 * 1024;
        let length = 0;
        const chunks: Buffer[] = [];
        upstream.on('data', (chunk: Buffer) => {
            length += chunk.length;
            if (length > maxBytes) {
                request.destroy();
                if (!res.writableEnded) res.status(502).end();
                return;
            }
            chunks.push(chunk);
        });
        upstream.on('end', () => {
            if (res.writableEnded) return;
            res.setHeader('Content-Type', mime);
            res.setHeader('Cache-Control', 'private, max-age=300');
            res.setHeader('X-Content-Type-Options', 'nosniff');
            res.status(200).send(Buffer.concat(chunks));
        });
        upstream.on('error', () => {
            if (!res.writableEnded) res.status(502).end();
        });
    });
    request.on('timeout', () => request.destroy());
    request.on('error', () => {
        if (!res.writableEnded) res.status(502).end();
    });
}
