// Stage 4: private, session-only customer address and delivery preference.
// Never submit to Odoo, calculate fictitious delivery fees, or create orders.
export const ODOO_CHECKOUT_DRAFT_KEY = 'autogate.stage4.checkout.session.v1';

export type DeliveryPreference = 'autogate_delivery' | 'pickup' | 'spl' | 'smsa' | 'aramex';
export interface OdooCheckoutDraft {
    recipient: string;
    mobile: string;
    city: string;
    district: string;
    street: string;
    building: string;
    postalCode: string;
    additionalNumber: string;
    unit: string;
    instructions: string;
    delivery: DeliveryPreference;
    pickupCity: string; // Optional preference; never a confirmed nearest branch assignment.
    reviewed: boolean;
    fingerprint: string;
}
export const blankOdooCheckout: OdooCheckoutDraft = {
    recipient: '', mobile: '', city: '', district: '', street: '', building: '',
    postalCode: '', additionalNumber: '', unit: '', instructions: '',
    delivery: 'autogate_delivery', pickupCity: '', reviewed: false, fingerprint: '',
};
export function readOdooCheckoutDraft(): OdooCheckoutDraft {
    if (typeof window === 'undefined') return { ...blankOdooCheckout };
    try {
        const parsed: unknown = JSON.parse(window.sessionStorage.getItem(ODOO_CHECKOUT_DRAFT_KEY) || 'null');
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { ...blankOdooCheckout };
        const x = parsed as Record<string, unknown>;
        const value: OdooCheckoutDraft = { ...blankOdooCheckout };
        const fields: Array<'recipient' | 'mobile' | 'city' | 'district' | 'street' | 'building' | 'postalCode' | 'additionalNumber' | 'unit' | 'instructions' | 'pickupCity'> = [
            'recipient', 'mobile', 'city', 'district', 'street', 'building',
            'postalCode', 'additionalNumber', 'unit', 'instructions', 'pickupCity',
        ];
        for (const field of fields) {
            if (typeof x[field] === 'string') value[field] = String(x[field]).slice(0, 400);
        }
        if (x.delivery === 'pickup' || x.delivery === 'spl' || x.delivery === 'smsa' || x.delivery === 'aramex') value.delivery = x.delivery;
        // Migrate pre-policy drafts to AutoGate's own delivery; express is no longer offered.
        else if (x.delivery === 'standard' || x.delivery === 'express' || x.delivery === 'autogate_delivery') value.delivery = 'autogate_delivery';
        value.reviewed = x.reviewed === true;
        value.fingerprint = typeof x.fingerprint === 'string' ? x.fingerprint.slice(0, 4000) : '';
        return value;
    } catch (_) { return { ...blankOdooCheckout }; }
}
export function saveOdooCheckoutDraft(value: OdooCheckoutDraft): boolean {
    if (typeof window === 'undefined') return false;
    try { window.sessionStorage.setItem(ODOO_CHECKOUT_DRAFT_KEY, JSON.stringify(value)); return true; }
    catch (_) { return false; }
}
export function clearOdooCheckoutDraft(): boolean {
    if (typeof window === 'undefined') return false;
    try { window.sessionStorage.removeItem(ODOO_CHECKOUT_DRAFT_KEY); return true; }
    catch (_) { return false; }
}
export function isSaudiMobile(value: string): boolean {
    const normalized = value.replace(/[\s()-]/g, '');
    return /^(?:05[0-9]{8}|\+9665[0-9]{8}|9665[0-9]{8})$/.test(normalized);
}
export function validateOdooAddress(d: OdooCheckoutDraft): string[] {
    const problems: string[] = [];
    for (const field of ['recipient', 'city', 'district', 'street', 'building'] as const) {
        if (!d[field].trim()) problems.push(field);
    }
    if (!isSaudiMobile(d.mobile)) problems.push('mobile');
    if (!/^[0-9]{5}$/.test(d.postalCode.trim())) problems.push('postalCode');
    if (d.additionalNumber && !/^[0-9]{4}$/.test(d.additionalNumber.trim())) problems.push('additionalNumber');
    if (!['autogate_delivery', 'pickup', 'spl', 'smsa', 'aramex'].includes(d.delivery)) problems.push('delivery');
    if (d.delivery === 'pickup' && d.pickupCity && !['Buraydah', 'Riyadh', 'Dammam', 'Jeddah'].includes(d.pickupCity)) problems.push('pickupCity');
    return problems;
}
// Snapshot of basket id+quantity+price to invalidate approval when the cart changes.
// This is not an order reference or cryptographic signature.
export function odooBasketFingerprint(items: Array<{ id: number; quantity: number; unit_price: number }>): string {
    return JSON.stringify(items.map(({ id, quantity, unit_price }) => [id, quantity, unit_price]).sort((a, b) => a[0] - b[0]));
}
