// Browser-only executive QA scenario spanning the ACTUAL AutoGate storefront pages.
// No real registration, Odoo order, payment, inventory reservation, shipping or legal invoice.
export const STORE_DEMO_KEY = 'autogate-store-purchase-demo-sa-v2';
export const STORE_DEMO_CHANGED = 'autogate-store-demo-changed';
const TEST_ACCESS_KEY = 'autogate-hassan-demo-active-v1';
// Explicit temporary test route; this is NOT a credential or authentication control.
export const HASSAN_DEMO_ENTRY = '/account/login?hassan-demo=1';
export function isHassanDemoActive(): boolean {
    if (typeof window === 'undefined') return false;
    try { return window.sessionStorage.getItem(TEST_ACCESS_KEY) === '1'; }
    catch (_) { return false; }
}
export function activateHassanDemo(): void {
    if (typeof window === 'undefined') return;
    try { window.sessionStorage.setItem(TEST_ACCESS_KEY, '1'); } catch (_) { /* No persistence */ }
    window.dispatchEvent(new Event(STORE_DEMO_CHANGED));
}
export function deactivateHassanDemo(): void {
    if (typeof window === 'undefined') return;
    try { window.sessionStorage.removeItem(TEST_ACCESS_KEY); } catch (_) { /* No persistence */ }
    window.dispatchEvent(new Event(STORE_DEMO_CHANGED));
}
export const DEMO_NAME = 'Hassan Goda';
export const DEMO_EMAIL = 'hassan.goda@example.test';
export const DEMO_SKU = 'DEMO-BRAKE-A8-2023';
export const DEMO_ORDER = 'DEMO-STORE-AUDI-0000212';
export const DEMO_TRACKING = 'DEMO-TRACK-AUDI-0000212';
export const DEMO_INVOICE = 'DEMO-INV-AUDI-0000212';
export const DEMO_STOCK = 12;
export type Market = 'SA' | 'EG';
export interface StoreDemo {
    registered: boolean;
    market: Market;
    quantity: number;
    added: boolean;
    city: string;
    shipping: 'standard' | 'express';
    payment: string;
    simulatedPaidAmount: number;
    ordered: boolean;
    deliveryStep: number;
}
const initial: StoreDemo = {
    registered: false, market: 'SA', quantity: 1, added: false,
    city: '', shipping: 'standard', payment: '', simulatedPaidAmount: 0, ordered: false, deliveryStep: 0,
};
export function readStoreDemo(): StoreDemo {
    if (typeof window === 'undefined') return { ...initial };
    try {
        const raw = JSON.parse(window.sessionStorage.getItem(STORE_DEMO_KEY) || '{}');
        return {
            registered: raw.registered === true,
            market: 'SA',
            quantity: Number.isSafeInteger(raw.quantity) && raw.quantity >= 1 && raw.quantity <= 5 ? raw.quantity : 1,
            added: raw.added === true,
            city: typeof raw.city === 'string' && raw.city.length <= 40 ? raw.city : '',
            shipping: raw.shipping === 'express' ? 'express' : 'standard',
            payment: typeof raw.payment === 'string' && raw.payment.length <= 40 ? raw.payment : '',
            simulatedPaidAmount: typeof raw.simulatedPaidAmount === 'number' && Number.isFinite(raw.simulatedPaidAmount)
                && raw.simulatedPaidAmount >= 0 ? raw.simulatedPaidAmount : 0,
            ordered: raw.ordered === true,
            deliveryStep: Number.isSafeInteger(raw.deliveryStep) && raw.deliveryStep >= 0 && raw.deliveryStep <= 4 ? raw.deliveryStep : 0,
        };
    } catch (_) { return { ...initial }; }
}
export function writeStoreDemo(value: StoreDemo) {
    if (typeof window === 'undefined') return;
    window.sessionStorage.setItem(STORE_DEMO_KEY, JSON.stringify({ ...value, market: 'SA' }));
    window.dispatchEvent(new Event(STORE_DEMO_CHANGED));
}
export function resetStoreDemo() {
    if (typeof window === 'undefined') return;
    window.sessionStorage.removeItem(STORE_DEMO_KEY);
    deactivateHassanDemo();
    window.dispatchEvent(new Event(STORE_DEMO_CHANGED));
}
export function updateStoreDemo(change: Partial<StoreDemo>) {
    writeStoreDemo({ ...readStoreDemo(), ...change });
}
export function money(value: number, market: Market, ar: boolean) {
    return new Intl.NumberFormat(ar ? 'ar-SA-u-nu-latn' : 'en-US', {
        style: 'currency', currency: market === 'SA' ? 'SAR' : 'EGP',
    }).format(value);
}
export function mockQuote(demo: StoreDemo) {
    const item = (demo.market === 'SA' ? 50 : 350) * demo.quantity;
    const tax = Math.round(item * (demo.market === 'SA' ? 0.15 : 0.14) * 100) / 100;
    const freight = (demo.market === 'SA' ? 20 : 55)
        + (demo.shipping === 'express' ? (demo.market === 'SA' ? 15 : 25) : 0);
    return { item, tax, freight, total: item + tax + freight };
}
export const demoSearchUrl = '/catalog/products?filter_query=DEMO-BRAKE-A8-2023&vehicle_make=Audi&vehicle_model=A8&vehicle_year=2023';

// Saudi-only online full-prepayment policy. These are candidate method labels, not live PSP integrations.
export const SA_FULL_ONLINE_METHODS = [
    { value: 'mada', label: 'mada / مدى — TEST' },
    { value: 'visa', label: 'Visa — TEST' },
    { value: 'mastercard', label: 'Mastercard — TEST' },
    { value: 'applepay', label: 'Apple Pay — TEST' },
    { value: 'stcpay', label: 'STC Pay — TEST' },
];
export function isSaudiOnlineFullPaymentAllowed(method: string): boolean {
    return SA_FULL_ONLINE_METHODS.some(item => item.value === method);
}
export function isSimulatedFullPayment(demo: StoreDemo): boolean {
    return demo.market === 'SA'
        && isSaudiOnlineFullPaymentAllowed(demo.payment)
        && demo.simulatedPaidAmount > 0
        && demo.simulatedPaidAmount === mockQuote(demo).total;
}
