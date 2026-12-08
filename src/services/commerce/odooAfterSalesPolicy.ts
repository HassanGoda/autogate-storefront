// Stage 10 — after-sales request policy; this is NOT an Odoo RMA API.
// Customer-provided browser data must never authorize a return, exchange, refund or stock movement.
import { VerifiedOrderTracking } from '~/services/commerce/odooTrackingContract';

export type AfterSalesReason = 'wrong_part' | 'damaged' | 'not_as_described' | 'other';
export type AfterSalesResolution = 'return' | 'exchange' | 'support';
export interface AfterSalesReviewRequest {
    orderId: number;
    reason: AfterSalesReason;
    resolution: AfterSalesResolution;
    details: string;
}
export interface AfterSalesReviewResult {
    valid: boolean;
    issues: Array<'order' | 'reason' | 'resolution' | 'details'>;
}
export const AFTER_SALES_REASONS: Array<{ value: AfterSalesReason; ar: string; en: string }> = [
    { value: 'wrong_part', ar: 'قطعة غير مطابقة للطلب', en: 'Incorrect part received' },
    { value: 'damaged', ar: 'قطعة تالفة عند الاستلام', en: 'Item damaged on arrival' },
    { value: 'not_as_described', ar: 'القطعة لا تطابق الوصف', en: 'Part not as described' },
    { value: 'other', ar: 'أحتاج مساعدة أخرى', en: 'Another issue or question' },
];
export const AFTER_SALES_RESOLUTIONS: Array<{ value: AfterSalesResolution; ar: string; en: string }> = [
    { value: 'return', ar: 'طلب مراجعة إرجاع', en: 'Request return review' },
    { value: 'exchange', ar: 'طلب مراجعة استبدال', en: 'Request exchange review' },
    { value: 'support', ar: 'طلب دعم ومراجعة', en: 'Request customer support' },
];
export function validateAfterSalesReview(
    request: AfterSalesReviewRequest,
    verifiedOrder: VerifiedOrderTracking | null,
): AfterSalesReviewResult {
    const issues: AfterSalesReviewResult['issues'] = [];
    if (!verifiedOrder || verifiedOrder.customerAuthorized !== true
        || verifiedOrder.paymentVerifiedServerSide !== true
        || verifiedOrder.orderId !== request.orderId
        || !Number.isSafeInteger(request.orderId) || request.orderId <= 0) issues.push('order');
    if (!AFTER_SALES_REASONS.some(x => x.value === request.reason)) issues.push('reason');
    if (!AFTER_SALES_RESOLUTIONS.some(x => x.value === request.resolution)) issues.push('resolution');
    if (typeof request.details !== 'string' || request.details.trim().length < 10
        || request.details.length > 1000) issues.push('details');
    return { valid: issues.length === 0, issues };
}
export interface AfterSalesDecisionGate {
    verifiedCustomerOrder: boolean;
    policyReviewedByAgent: boolean;
    actualOdooRmaApiAvailable: boolean;
    authorizedServerSession: boolean;
}
export function canSubmitOdooAfterSalesRequest(gate: AfterSalesDecisionGate): boolean {
    return gate.verifiedCustomerOrder === true
        && gate.policyReviewedByAgent === true
        && gate.actualOdooRmaApiAvailable === true
        && gate.authorizedServerSession === true;
}
