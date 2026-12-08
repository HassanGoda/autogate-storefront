// Browser-local basket for real Odoo catalog products.
// No stock reservations, server cart, orders, payment, or mock Odoo data.
export const ODOO_CART_KEY = 'autogate.odoo.cart.v1';
export const ODOO_CART_CHANGED = 'autogate:odoo-cart-changed';
export const ODOO_CART_MODE_KEY = 'autogate.odoo.cart.active.v1';

export function isOdooCartActive(): boolean {
    if (typeof window === 'undefined') return false;
    try { return window.localStorage.getItem(ODOO_CART_MODE_KEY) === '1'; }
    catch (_) { return false; }
}

export interface OdooBasketItem {
    id: number;
    name_ar: string;
    name_en: string;
    sku: string;
    unit_price: number;
    quantity: number;
    image_url: string | null;
    source_page: number;
}
const valid = (item: OdooBasketItem): boolean => Number.isSafeInteger(item.id) && item.id > 0
    && Number.isFinite(item.unit_price) && item.unit_price >= 0
    && Number.isSafeInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 99
    && Number.isSafeInteger(item.source_page) && item.source_page >= 1
    && typeof item.name_ar === 'string' && typeof item.name_en === 'string'
    && typeof item.sku === 'string'
    && (item.image_url === null || typeof item.image_url === 'string');

export function readOdooCart(): OdooBasketItem[] {
    if (typeof window === 'undefined') return [];
    try {
        const data: unknown = JSON.parse(window.localStorage.getItem(ODOO_CART_KEY) || '[]');
        return Array.isArray(data) ? (data as OdooBasketItem[]).filter(valid).slice(0, 100) : [];
    } catch (_) { return []; }
}
function save(items: OdooBasketItem[]) {
    window.localStorage.setItem(ODOO_CART_KEY, JSON.stringify(items));
    window.localStorage.setItem(ODOO_CART_MODE_KEY, '1');
    window.dispatchEvent(new Event(ODOO_CART_CHANGED));
}
export function addOdooCart(item: OdooBasketItem) {
    if (typeof window === 'undefined' || !valid(item)) return false;
    const items = readOdooCart();
    const index = items.findIndex(i => i.id === item.id);
    if (index >= 0) {
        if (items[index].quantity + item.quantity > 99) return false;
        items[index] = { ...item, quantity: items[index].quantity + item.quantity };
    } else items.push(item);
    try { save(items); return true; } catch (_) { return false; }
}
export function updateOdooCartQuantity(id: number, quantity: number) {
    if (typeof window === 'undefined' || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) return;
    try { save(readOdooCart().map(item => item.id === id ? { ...item, quantity } : item)); } catch (_) { /* Storage unavailable */ }
}
export function removeOdooCartItem(id: number) {
    if (typeof window === 'undefined') return;
    try { save(readOdooCart().filter(item => item.id !== id)); } catch (_) { /* Storage unavailable */ }
}
