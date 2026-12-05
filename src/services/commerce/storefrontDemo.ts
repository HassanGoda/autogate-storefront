// Browser-only executive QA scenario spanning the ACTUAL AutoGate storefront pages.
// No real registration, Odoo order, payment, inventory reservation, shipping or legal invoice.
export const STORE_DEMO_KEY = 'autogate-store-purchase-demo-v1';
export const STORE_DEMO_CHANGED = 'autogate-store-demo-changed';
export const DEMO_NAME = 'Hassan Goda';
export const DEMO_EMAIL = 'masrnet2030@gmail.com';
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
    ordered: boolean;
    deliveryStep: number;
}
const initial: StoreDemo = {
    registered: false, market: 'SA', quantity: 1, added: false,
    city: '', shipping: 'standard', payment: '', ordered: false, deliveryStep: 0,
};
export function readStoreDemo(): StoreDemo {
    if (typeof window === 'undefined') return { ...initial };
    try {
        const raw = JSON.parse(window.sessionStorage.getItem(STORE_DEMO_KEY) || '{}');
        return {
            registered: raw.registered === true,
            market: raw.market === 'EG' ? 'EG' : 'SA',
            quantity: Number.isSafeInteger(raw.quantity) && raw.quantity >= 1 && raw.quantity <= 5 ? raw.quantity : 1,
            added: raw.added === true,
            city: typeof raw.city === 'string' && raw.city.length <= 40 ? raw.city : '',
            shipping: raw.shipping === 'express' ? 'express' : 'standard',
            payment: typeof raw.payment === 'string' && raw.payment.length <= 40 ? raw.payment : '',
            ordered: raw.ordered === true,
            deliveryStep: Number.isSafeInteger(raw.deliveryStep) && raw.deliveryStep >= 0 && raw.deliveryStep <= 4 ? raw.deliveryStep : 0,
        };
    } catch (_) { return { ...initial }; }
}
export function writeStoreDemo(value: StoreDemo) {
    if (typeof window === 'undefined') return;
    window.sessionStorage.setItem(STORE_DEMO_KEY, JSON.stringify(value));
    window.dispatchEvent(new Event(STORE_DEMO_CHANGED));
}
export function resetStoreDemo() {
    if (typeof window === 'undefined') return;
    window.sessionStorage.removeItem(STORE_DEMO_KEY);
    window.dispatchEvent(new Event(STORE_DEMO_CHANGED));
}
export function updateStoreDemo(change: Partial<StoreDemo>) {
    writeStoreDemo({ ...readStoreDemo(), ...change });
}
export function money(value: number, market: Market, ar: boolean) {
    return new Intl.NumberFormat(ar ? 'ar-SA' : 'en-US', {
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
