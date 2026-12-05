// A browser-side review list only. Not a sale, reservation or stock confirmation.
// No payment, sensitive customer data or Odoo access tokens are stored.
export interface OdooReviewItem {
    partNumber: string;
    nameAr: string;
    nameEn: string;
    indicativePrice: number;
    quantity: number;
}
const KEY = 'autogate-odoo-review-v1';
export const REVIEW_CHANGED = 'autogate-odoo-review-changed';

export function readOdooReview(): OdooReviewItem[] {
    if (typeof window === 'undefined') return [];
    try {
        const raw = JSON.parse(window.sessionStorage.getItem(KEY) || '[]');
        if (!Array.isArray(raw)) return [];
        return raw.filter((x) => x && typeof x.partNumber === 'string'
            && x.partNumber.length > 0 && x.partNumber.length <= 100
            && typeof x.nameAr === 'string' && typeof x.nameEn === 'string'
            && typeof x.indicativePrice === 'number' && Number.isFinite(x.indicativePrice)
            && x.indicativePrice >= 0 && Number.isSafeInteger(x.quantity)
            && x.quantity >= 1 && x.quantity <= 20).slice(0, 30);
    } catch (_) {
        return [];
    }
}
function write(items: OdooReviewItem[]) {
    if (typeof window === 'undefined') return;
    window.sessionStorage.setItem(KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(REVIEW_CHANGED));
}
export function addOdooReview(item: Omit<OdooReviewItem, 'quantity'>): boolean {
    if (typeof window === 'undefined' || !item.partNumber
        || item.partNumber.length > 100
        || !Number.isFinite(item.indicativePrice) || item.indicativePrice < 0) return false;
    const items = readOdooReview();
    const existing = items.find((x) => x.partNumber === item.partNumber);
    if (existing) {
        if (existing.quantity >= 20) return false;
        existing.quantity += 1;
    } else {
        if (items.length >= 30) return false;
        items.push({ ...item, nameAr: item.nameAr.slice(0, 250),
            nameEn: item.nameEn.slice(0, 250), quantity: 1 });
    }
    try { write(items); return true; } catch (_) { return false; }
}
export function setOdooReviewQuantity(partNumber: string, quantity: number) {
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 20) return;
    write(readOdooReview().map((x) => x.partNumber === partNumber
        ? { ...x, quantity } : x));
}
export function removeOdooReview(partNumber: string) {
    write(readOdooReview().filter((x) => x.partNumber !== partNumber));
}
