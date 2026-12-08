// Stage 5: a payment METHOD preference only, never a payment instruction.
// Do not collect PAN, CVV, OTP, card expiry, Apple Pay tokens or credentials.
export type SaudiPaymentMethod = 'mada' | 'visa_mastercard' | 'apple_pay';
export const ODOO_PAYMENT_DRAFT_KEY = 'autogate.stage5.payment.session.v1';
export interface OdooPaymentDraft {
    method: SaudiPaymentMethod | '';
    reviewed: boolean;
    reviewSignature: string;
}
export const emptyOdooPaymentDraft: OdooPaymentDraft = { method: '', reviewed: false, reviewSignature: '' };
export const SAUDI_PAYMENT_METHODS: Array<{ value: SaudiPaymentMethod; ar: string; en: string }> = [
    { value: 'mada', ar: 'مدى — الدفع الإلكتروني', en: 'mada — online payment' },
    { value: 'visa_mastercard', ar: 'فيزا / ماستركارد — الدفع الإلكتروني', en: 'Visa / Mastercard — online payment' },
    { value: 'apple_pay', ar: 'Apple Pay — بعد تأكيد تفعيله في بوابة الدفع', en: 'Apple Pay — subject to gateway activation' },
];
export function isSaudiPaymentMethod(method: unknown): method is SaudiPaymentMethod {
    return method === 'mada' || method === 'visa_mastercard' || method === 'apple_pay';
}
export function readOdooPaymentDraft(): OdooPaymentDraft {
    if (typeof window === 'undefined') return { ...emptyOdooPaymentDraft };
    try {
        const x: unknown = JSON.parse(window.sessionStorage.getItem(ODOO_PAYMENT_DRAFT_KEY) || 'null');
        if (!x || typeof x !== 'object' || Array.isArray(x)) return { ...emptyOdooPaymentDraft };
        const d = x as Record<string, unknown>;
        return {
            method: isSaudiPaymentMethod(d.method) ? d.method : '',
            reviewed: d.reviewed === true,
            reviewSignature: typeof d.reviewSignature === 'string' ? d.reviewSignature.slice(0, 250) : '',
        };
    } catch (_) { return { ...emptyOdooPaymentDraft }; }
}
export function saveOdooPaymentDraft(draft: OdooPaymentDraft): boolean {
    if (typeof window === 'undefined') return false;
    if (draft.method !== '' && !isSaudiPaymentMethod(draft.method)) return false;
    try { window.sessionStorage.setItem(ODOO_PAYMENT_DRAFT_KEY, JSON.stringify(draft)); return true; }
    catch (_) { return false; }
}
export function clearOdooPaymentDraft(): boolean {
    if (typeof window === 'undefined') return false;
    try { window.sessionStorage.removeItem(ODOO_PAYMENT_DRAFT_KEY); return true; }
    catch (_) { return false; }
}
// Non-cryptographic change detector, not a signature, authorization, or order ID.
// Keep personally identifiable address content out of the stored payment draft.
export function stage5ReviewSignature(basketSignature: string, address: {
    recipient: string; mobile: string; city: string; district: string; street: string;
    building: string; postalCode: string; additionalNumber: string; unit: string;
    instructions: string; delivery: string; pickupCity: string;
}): string {
    const fields = [
        basketSignature, address.recipient, address.mobile, address.city, address.district,
        address.street, address.building, address.postalCode, address.additionalNumber,
        address.unit, address.instructions, address.delivery, address.pickupCity,
    ];
    const data = JSON.stringify(fields);
    let hash = 2166136261;
    for (let i = 0; i < data.length; i += 1) {
        hash ^= data.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16).padStart(8, '0');
}
