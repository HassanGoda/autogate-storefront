// Market selection is NOT a currency conversion and never authorizes checkout.
// Country determines the transaction currency; Odoo must quote in that currency.
export type AutoGateMarket = 'SA' | 'EG';
export type AutoGateCurrency = 'SAR' | 'EGP';
export const MARKET_CHANGED = 'autogate-market-changed';
const STORAGE_KEY = 'autogate-market-v1';

export function currencyForMarket(market: AutoGateMarket): AutoGateCurrency {
    return market === 'EG' ? 'EGP' : 'SAR';
}
export function getAutoGateMarket(): AutoGateMarket {
    if (typeof window === 'undefined') return 'SA';
    try {
        return window.sessionStorage.getItem(STORAGE_KEY) === 'EG' ? 'EG' : 'SA';
    } catch (_) {
        return 'SA';
    }
}
export function setAutoGateMarket(market: AutoGateMarket): void {
    if (typeof window === 'undefined') return;
    try {
        window.sessionStorage.setItem(STORAGE_KEY, market);
    } catch (_) {
        // Works in memory for the current view even if browser storage is denied.
    }
    window.dispatchEvent(new Event(MARKET_CHANGED));
}
export interface MarketOption { code: string; ar: string; en: string; }
export const gatewaySuggestions: Record<AutoGateMarket, MarketOption[]> = {
    SA: [
        { code: 'geidea', ar: 'جيديا Geidea', en: 'Geidea' },
        { code: 'paymob', ar: 'باي موب Paymob', en: 'Paymob' },
        { code: 'paytabs', ar: 'بيتابس PayTabs', en: 'PayTabs' },
        { code: 'tap', ar: 'تاب Tap Payments', en: 'Tap Payments' },
        { code: 'moyasar', ar: 'ميسر Moyasar', en: 'Moyasar' },
        { code: 'hyperpay', ar: 'هايبر باي HyperPay', en: 'HyperPay' },
    ],
    EG: [
        { code: 'geidea', ar: 'جيديا Geidea', en: 'Geidea' },
        { code: 'paymob', ar: 'باي موب Paymob', en: 'Paymob' },
        { code: 'fawrypay', ar: 'فوري باي FawryPay', en: 'FawryPay' },
        { code: 'kashier', ar: 'كاشير Kashier', en: 'Kashier' },
    ],
};
// These are prospects for merchant onboarding, NOT active gateway integrations.
export const paymentSuggestions: Record<AutoGateMarket, MarketOption[]> = {
    SA: [
        { code: 'mada', ar: 'مدى', en: 'mada' },
        { code: 'visa', ar: 'فيزا', en: 'Visa' },
        { code: 'mastercard', ar: 'ماستركارد', en: 'Mastercard' },
        { code: 'apple-pay', ar: 'آبل باي Apple Pay', en: 'Apple Pay' },
        { code: 'stc-pay', ar: 'إس تي سي باي STC Pay', en: 'STC Pay' },
        { code: 'tabby', ar: 'تابي (شراء الآن والدفع لاحقًا)', en: 'Tabby (BNPL)' },
        { code: 'tamara', ar: 'تمارا (شراء الآن والدفع لاحقًا)', en: 'Tamara (BNPL)' },
    ],
    EG: [
        { code: 'meeza', ar: 'ميزة Meeza', en: 'Meeza' },
        { code: 'visa', ar: 'فيزا', en: 'Visa' },
        { code: 'mastercard', ar: 'ماستركارد', en: 'Mastercard' },
        { code: 'vodafone-cash', ar: 'فودافون كاش', en: 'Vodafone Cash' },
        { code: 'orange-cash', ar: 'أورنج كاش', en: 'Orange Cash' },
        { code: 'etisalat-cash', ar: 'إي آند موني e& money', en: 'e& money' },
        { code: 'we-pay', ar: 'وي باي WE Pay', en: 'WE Pay' },
        { code: 'fawry', ar: 'فوري (رقم مرجعي / منافذ)', en: 'Fawry (payment reference / outlets)' },
        { code: 'valu', ar: 'فاليو valU (تقسيط)', en: 'valU (installments)' },
    ],
};
