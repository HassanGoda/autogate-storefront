// Stage 8 — trustworthy order tracking contract, not an Odoo integration.
// Never infer a real status, tracking number or timestamp from browser drafts.
import { DeliveryPreference } from '~/services/commerce/odooCheckoutDraft';

export type OdooOrderState = 'confirmed' | 'preparing' | 'ready_for_pickup' | 'shipped' | 'delivered' | 'cancelled';
export type TrackingSource = 'odoo' | 'spl' | 'smsa' | 'aramex' | 'autogate';
export interface VerifiedOrderTracking {
    orderId: number;
    customerAuthorized: true;
    paymentVerifiedServerSide: true;
    state: OdooOrderState;
    delivery: DeliveryPreference;
    source: TrackingSource;
    updatedAt: string;
    // Shipment references may not exist for a branch pickup.
    trackingNumber?: string;
}
const orderStates: OdooOrderState[] = ['confirmed', 'preparing', 'ready_for_pickup', 'shipped', 'delivered', 'cancelled'];
const carrierSources: TrackingSource[] = ['odoo', 'spl', 'smsa', 'aramex', 'autogate'];
const deliveries: DeliveryPreference[] = ['pickup', 'autogate_delivery', 'spl', 'smsa', 'aramex'];
export function parseVerifiedTracking(input: unknown): VerifiedOrderTracking | null {
    if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
    const x = input as Record<string, unknown>;
    if (!Number.isSafeInteger(x.orderId) || Number(x.orderId) <= 0
        || x.customerAuthorized !== true || x.paymentVerifiedServerSide !== true
        || !orderStates.includes(x.state as OdooOrderState)
        || !carrierSources.includes(x.source as TrackingSource)
        || !deliveries.includes(x.delivery as DeliveryPreference)
        || typeof x.updatedAt !== 'string'
        || !/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}/.test(x.updatedAt)
        || !Number.isFinite(Date.parse(x.updatedAt))) return null;
    if (x.trackingNumber !== undefined
        && (typeof x.trackingNumber !== 'string' || x.trackingNumber.length > 100
            || !/^[a-zA-Z0-9 _-]+$/.test(x.trackingNumber))) return null;
    // A carrier must never be confused with another requested delivery service.
    if (x.delivery === 'spl' && x.source !== 'spl' && x.source !== 'odoo') return null;
    if (x.delivery === 'smsa' && x.source !== 'smsa' && x.source !== 'odoo') return null;
    if (x.delivery === 'aramex' && x.source !== 'aramex' && x.source !== 'odoo') return null;
    if (x.delivery === 'pickup' && x.state === 'shipped') return null;
    if (x.delivery !== 'pickup' && x.state === 'ready_for_pickup') return null;
    if (x.delivery === 'pickup' && x.trackingNumber !== undefined) return null;
    return {
        orderId: x.orderId as number,
        customerAuthorized: true,
        paymentVerifiedServerSide: true,
        state: x.state as OdooOrderState,
        delivery: x.delivery as DeliveryPreference,
        source: x.source as TrackingSource,
        updatedAt: x.updatedAt,
        ...(typeof x.trackingNumber === 'string' ? { trackingNumber: x.trackingNumber } : {}),
    };
}
export function mayDisplayTrackingNumber(order: VerifiedOrderTracking): boolean {
    return order.delivery !== 'pickup' && !!order.trackingNumber
        && order.source !== 'odoo' && order.state !== 'cancelled';
}
