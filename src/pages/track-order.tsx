import React from 'react';
import { useIntl } from 'react-intl';
import AppLink from '~/components/shared/AppLink';
import BlockSpace from '~/components/blocks/BlockSpace';
import PageTitle from '~/components/shared/PageTitle';
import CommerceJourney from '~/components/shop/CommerceJourney';
import AudiBrakesDemo from '~/components/shop/AudiBrakesDemo';
import StoreDemoTracking from '~/components/shop/StoreDemoTracking';
import { DEMO_ORDER, readStoreDemo, isHassanDemoActive } from '~/services/commerce/storefrontDemo';
import { useRouter } from 'next/router';

export default function TrackOrderPage() {
    const intl = useIntl();
    const router = useRouter();
    if (router.isReady && router.query.demo === 'audi-brakes') return <AudiBrakesDemo mode="tracking" />;
    if (router.isReady && router.query.reference === DEMO_ORDER && isHassanDemoActive() && readStoreDemo().ordered) return <StoreDemoTracking />;
    const ar = intl.locale === 'ar';
    return (
        <React.Fragment>
            <PageTitle>{ar ? 'متابعة الطلب والشحنة' : 'Track order and shipment'}</PageTitle>
            <BlockSpace layout="after-header" />
            <div className="container py-4" dir={ar ? 'rtl' : 'ltr'}>
                <h1>{ar ? 'متابعة الطلب حتى وصوله إليك' : 'Track your order to your door'}</h1>
                <CommerceJourney currentView="tracking" />
                <div className="alert alert-warning" role="status">
                    <strong>{ar ? 'تتبع الشحنة الحقيقية غير متاح حاليًا.' : 'Live shipment tracking is not yet available.'}</strong>
                    <p className="mb-0">
                        {ar
                            ? 'نجهز الربط مع أوامر البيع في Odoo وشركات الشحن للسعودية ومصر. لا يمكن عرض حالة طلب فعلية أو تحديد موعد تسليم قبل تفعيل هذه الخدمات. لا توجد حاجة لإدخال رقم طلب أو بيانات شخصية الآن.'
                            : 'We are preparing secure order-status integration with Odoo and Saudi/Egypt carriers. Real order status and delivery estimates cannot be shown before that connection is active. No order number or personal details are needed at this time.'}
                    </p>
                </div>
                <AppLink href="/cart" className="btn btn-primary">
                    {ar ? 'العودة إلى السلة' : 'Return to cart'}
                </AppLink>
            </div>
            <BlockSpace layout="before-footer" />
        </React.Fragment>
    );
}
