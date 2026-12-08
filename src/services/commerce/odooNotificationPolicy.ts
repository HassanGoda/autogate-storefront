// Stage 9 notification policy. No messages are sent from the browser.
// Authentication and event signatures must be verified server-side by future integrations.
import { OdooOrderState, VerifiedOrderTracking } from '~/services/commerce/odooTrackingContract';
export type NotificationChannel = 'email' | 'sms';
export interface NotificationPreview {
    eventKey: string;
    subjectAr: string;
    subjectEn: string;
    bodyAr: string;
    bodyEn: string;
}
// Notification contracts are message templates, not evidence of a real order.
// In production the server must verify customer ownership, provider signatures,
// customer consent, idempotency and delivery status before contacting recipients.
const templates: Record<OdooOrderState, { ar: string; en: string }> = {
    confirmed: { ar: 'تم تأكيد طلبك', en: 'Your order was confirmed' },
    preparing: { ar: 'جارٍ تجهيز طلبك', en: 'Your order is being prepared' },
    ready_for_pickup: { ar: 'طلبك جاهز للاستلام من الفرع', en: 'Your order is ready for branch pickup' },
    shipped: { ar: 'تم تسليم طلبك إلى جهة التوصيل', en: 'Your order was dispatched' },
    delivered: { ar: 'تم تأكيد استلام طلبك', en: 'Delivery was confirmed' },
    cancelled: { ar: 'تم إلغاء طلبك', en: 'Your order was cancelled' },
};
export function planNotification(
    order: VerifiedOrderTracking | null,
    channels: NotificationChannel[],
): NotificationPreview | null {
    if (!order || !Number.isSafeInteger(order.orderId) || order.orderId <= 0
        || order.customerAuthorized !== true || order.paymentVerifiedServerSide !== true
        || !channels.length || channels.some(c => c !== 'sms' && c !== 'email')) return null;
    const message = templates[order.state];
    if (!message) return null;
    if (order.delivery === 'pickup' && order.state === 'shipped') return null;
    if (order.delivery !== 'pickup' && order.state === 'ready_for_pickup') return null;
    const orderRef = String(order.orderId);
    return {
        eventKey: orderRef + ':' + order.state + ':' + order.updatedAt,
        subjectAr: message.ar,
        subjectEn: message.en,
        bodyAr: message.ar + ' — رقم الطلب ' + orderRef + '. راجع حسابك في AutoGate لمتابعة التفاصيل.',
        bodyEn: message.en + ' — Order ' + orderRef + '. Check your AutoGate account for details.',
    };
}
export function canDispatchNotification(args: {
    authenticatedServerEvent: boolean;
    signedProviderEvent: boolean;
    verifiedRecipient: boolean;
    optIn: boolean;
    notPreviouslyDispatched: boolean;
}): boolean {
    return args.authenticatedServerEvent === true
        && args.signedProviderEvent === true
        && args.verifiedRecipient === true
        && args.optIn === true
        && args.notPreviouslyDispatched === true;
}
