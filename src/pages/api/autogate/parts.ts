import type { NextApiRequest, NextApiResponse } from 'next';
import http from 'http';
import https from 'https';

const endpoint = process.env.ODOO_PARTS_API_URL || 'http://135.181.43.43:8069/api/v1/products/parts';

function postJson(url: string, body: object): Promise<any> {
    return new Promise((resolve, reject) => {
        const target = new URL(url);
        if (!['http:', 'https:'].includes(target.protocol)) {
            reject(new Error('Unsupported backend protocol'));
            return;
        }
        const payload = JSON.stringify(body);
        const transport = target.protocol === 'https:' ? https : http;
        const request = transport.request(target, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
                Accept: 'application/json',
            },
            timeout: 12000,
        }, (response) => {
            const chunks: Buffer[] = [];
            let size = 0;
            response.on('data', (chunk: Buffer) => {
                size += chunk.length;
                if (size > 4 * 1024 * 1024) {
                    request.destroy(new Error('Backend response too large'));
                    return;
                }
                chunks.push(chunk);
            });
            response.on('end', () => {
                if (!response.statusCode || response.statusCode < 200 || response.statusCode >= 300) {
                    reject(new Error('Backend returned HTTP ' + response.statusCode));
                    return;
                }
                try {
                    resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
                } catch (_) {
                    reject(new Error('Invalid backend JSON'));
                }
            });
            response.on('error', reject);
        });
        request.on('timeout', () => request.destroy(new Error('Backend request timed out')));
        request.on('error', reject);
        request.end(payload);
    });
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');
        return res.status(405).json({ error: 'method_not_allowed' });
    }
    const rawPage = Array.isArray(req.query.page) ? req.query.page[0] : req.query.page;
    const page = Number(rawPage || 1);
    if (!Number.isSafeInteger(page) || page < 1 || page > 100000) {
        return res.status(400).json({ error: 'invalid_page' });
    }
    // Server-side search is enabled only after Odoo confirms the filtered API.
    const filtering = process.env.ODOO_PARTS_FILTERS_ENABLED === '1';
    const keys = ['query', 'make', 'model', 'year', 'engine'] as const;
    const filters: Record<string, string | number> = {};
    for (const key of keys) {
        const raw = req.query[key];
        if (raw !== undefined && (typeof raw !== 'string' || raw.length > 120)) {
            return res.status(400).json({ error: 'invalid_filter' });
        }
        const value = typeof raw === 'string' ? raw.trim() : '';
        if (value) {
            if (key === 'year') {
                const n = Number(value);
                if (!Number.isInteger(n) || n < 1900 || n > 2100) return res.status(400).json({ error: 'invalid_year' });
                filters[key] = n;
            } else {
                filters[key] = value;
            }
        }
    }
    try {
        const response = await postJson(endpoint, {
            jsonrpc: '2.0', params: filtering ? { page, ...filters } : { page },
        });
        if (response.error || !response.result || !Array.isArray(response.result.data)) {
            return res.status(502).json({ error: 'invalid_backend_response' });
        }
        res.setHeader('Cache-Control', 'private, no-store');
        return res.status(200).json({ ...response.result, search_mode: filtering ? 'server' : 'page' });
    } catch (error) {
        // Do not expose internal backend details or network addresses to browsers.
        return res.status(502).json({ error: 'backend_unavailable' });
    }
}
