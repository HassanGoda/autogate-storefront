// Stage 11: customer-service case monitoring contract, not an actual Odoo helpdesk API.
// Never treat browser-supplied case IDs or statuses as authenticated backend records.
export type ServiceCaseKind = 'return' | 'exchange' | 'support' | 'complaint';
export type ServiceCaseStatus = 'submitted' | 'under_review' | 'waiting_for_customer' | 'approved' | 'rejected' | 'resolved' | 'closed';
export interface VerifiedServiceCase {
    caseId: number;
    orderId: number;
    kind: ServiceCaseKind;
    status: ServiceCaseStatus;
    updatedAt: string;
    customerAuthorized: true;
    sourceVerifiedServerSide: true;
    // An approved service request is not evidence of a refund, replacement or stock change.
}
export const SERVICE_CASE_STATUSES: Array<{value: ServiceCaseStatus; ar: string; en: string}> = [
    {value:'submitted', ar:'تم استلام طلب الخدمة', en:'Service request received'},
    {value:'under_review', ar:'قيد المراجعة', en:'Under review'},
    {value:'waiting_for_customer', ar:'بانتظار رد العميل', en:'Awaiting customer response'},
    {value:'approved', ar:'تمت الموافقة على الإجراء', en:'Action approved'},
    {value:'rejected', ar:'لم تتم الموافقة على الطلب', en:'Request not approved'},
    {value:'resolved', ar:'تمت معالجة الحالة', en:'Case resolved'},
    {value:'closed', ar:'تم إغلاق الحالة', en:'Case closed'},
];
const kinds: ServiceCaseKind[] = ['return','exchange','support','complaint'];
const statuses = SERVICE_CASE_STATUSES.map(x => x.value);
export function parseVerifiedServiceCase(value: unknown): VerifiedServiceCase | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const x = value as Record<string, unknown>;
    if (!Number.isSafeInteger(x.caseId) || Number(x.caseId) < 1
        || !Number.isSafeInteger(x.orderId) || Number(x.orderId) < 1
        || x.customerAuthorized !== true || x.sourceVerifiedServerSide !== true
        || !kinds.includes(x.kind as ServiceCaseKind)
        || !statuses.includes(x.status as ServiceCaseStatus)
        || typeof x.updatedAt !== 'string'
        || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(x.updatedAt)
        || !Number.isFinite(Date.parse(x.updatedAt))) return null;
    return {
        caseId:x.caseId as number, orderId:x.orderId as number,
        kind:x.kind as ServiceCaseKind, status:x.status as ServiceCaseStatus,
        updatedAt:x.updatedAt, customerAuthorized:true, sourceVerifiedServerSide:true,
    };
}
export function mayShowServiceCase(caseRecord: VerifiedServiceCase | null, authenticatedOrderIds: number[]): boolean {
    return caseRecord !== null && caseRecord.customerAuthorized === true
        && caseRecord.sourceVerifiedServerSide === true
        && authenticatedOrderIds.includes(caseRecord.orderId);
}
export function canTriggerFinancialAdjustment(args: {
    actualOdooRefundOrExchangeApi: boolean;
    verifiedApprovedCase: boolean;
    authorizedBackOfficeDecision: boolean;
    onlinePaymentRefundRouteVerified: boolean;
}): boolean {
    return args.actualOdooRefundOrExchangeApi === true
        && args.verifiedApprovedCase === true
        && args.authorizedBackOfficeDecision === true
        && args.onlinePaymentRefundRouteVerified === true;
}
