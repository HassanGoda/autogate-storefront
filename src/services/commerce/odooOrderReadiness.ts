// Stage 6: pre-order readiness only. This module must NEVER create or simulate an Odoo order.
import { OdooBasketItem } from '~/services/commerce/odooCart';
import { OdooCheckoutDraft, odooBasketFingerprint, validateOdooAddress } from '~/services/commerce/odooCheckoutDraft';
import { isSaudiPaymentMethod, OdooPaymentDraft, stage5ReviewSignature } from '~/services/commerce/odooPaymentDraft';

export type ReadinessKey = 'basket' | 'delivery' | 'payment' | 'stock' | 'quote' | 'order_api' | 'payment_gateway';
export type ReadinessStatus = 'reviewed' | 'needs_review' | 'pending_integration';
export interface ReadinessCheck { key: ReadinessKey; status: ReadinessStatus; }
export function assessOrderReadiness(
    items: OdooBasketItem[], delivery: OdooCheckoutDraft, payment: OdooPaymentDraft,
): ReadinessCheck[] {
    const basket = odooBasketFingerprint(items);
    const cartReady = items.length > 0;
    const addressReady = cartReady && delivery.reviewed === true && delivery.fingerprint === basket
        && validateOdooAddress(delivery).length === 0;
    const methodReady = addressReady && payment.reviewed === true
        && isSaudiPaymentMethod(payment.method)
        && payment.reviewSignature === stage5ReviewSignature(basket, delivery);
    return [
        { key: 'basket', status: cartReady ? 'reviewed' : 'needs_review' },
        { key: 'delivery', status: addressReady ? 'reviewed' : 'needs_review' },
        { key: 'payment', status: methodReady ? 'reviewed' : 'needs_review' },
        // These are not inferred from the browser cart or client declarations.
        { key: 'stock', status: 'pending_integration' },
        { key: 'quote', status: 'pending_integration' },
        { key: 'order_api', status: 'pending_integration' },
        { key: 'payment_gateway', status: 'pending_integration' },
    ];
}
export function canSubmitRealOrder(checks: ReadinessCheck[]): boolean {
    return checks.length === 7 && checks.every(check => check.status === 'reviewed');
}
