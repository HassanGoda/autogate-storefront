// Stage 7: fulfillment planning only. No shipment or pickup is created by this module.
// All orders are placed and prepaid online; pickup branches are not sales channels.
import { DeliveryPreference, OdooCheckoutDraft } from '~/services/commerce/odooCheckoutDraft';

export type FulfillmentStep =
    | 'odoo_paid_order'
    | 'stock_allocated'
    | 'pick_pack'
    | 'handover'
    | 'customer_received';

export interface FulfillmentPlanStep {
    key: FulfillmentStep;
    status: 'awaiting_real_order' | 'pending_backend';
}

export const SAUDI_DELIVERY_METHODS: DeliveryPreference[] = [
    'pickup', 'autogate_delivery', 'spl', 'smsa', 'aramex',
];
export function isSupportedFulfillment(method: string): method is DeliveryPreference {
    return SAUDI_DELIVERY_METHODS.some(m => m === method);
}
export function requiresExternalTracking(method: DeliveryPreference): boolean {
    return method === 'spl' || method === 'smsa' || method === 'aramex';
}
export function requiresVerifiedBranch(method: DeliveryPreference): boolean {
    return method === 'pickup';
}
export function createFulfillmentPlan(draft: Pick<OdooCheckoutDraft, 'delivery' | 'pickupCity'>): FulfillmentPlanStep[] {
    if (!isSupportedFulfillment(draft.delivery)) return [];
    return [
        { key: 'odoo_paid_order', status: 'awaiting_real_order' },
        { key: 'stock_allocated', status: 'pending_backend' },
        { key: 'pick_pack', status: 'pending_backend' },
        { key: 'handover', status: 'pending_backend' },
        { key: 'customer_received', status: 'pending_backend' },
    ];
}
// An actual order may only be displayed when the server provides a verified,
// customer-authorized Odoo order. Browser drafts never qualify.
export function hasVerifiedFulfillmentOrder(record: {
    orderId?: unknown; isCustomerAuthorized?: unknown; paymentVerifiedServerSide?: unknown;
} | null): boolean {
    return !!record && Number.isSafeInteger(record.orderId)
        && Number(record.orderId) > 0
        && record.isCustomerAuthorized === true
        && record.paymentVerifiedServerSide === true;
}
