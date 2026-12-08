import React from 'react';
import { useRouter } from 'next/router';
import BlockSpace from '~/components/blocks/BlockSpace';
import PageTitle from '~/components/shared/PageTitle';
import AppLink from '~/components/shared/AppLink';
import OdooCustomerLogin from '~/components/account/OdooCustomerLogin';

export default function LoginPage() {
    const { locale } = useRouter();
    const ar = locale === 'ar';
    return <>
        <PageTitle>{ar ? 'تسجيل الدخول' : 'Sign in'}</PageTitle>
        <BlockSpace layout="after-header" />
        <div className="block"><div className="container container--max--lg">
            <div className="row justify-content-center"><div className="col-md-8 col-lg-6">
                <div className="card"><div className="card-body card-body--padding--2">
                    <h3 className="card-title">{ar ? 'تسجيل الدخول إلى حسابك' : 'Sign in to your account'}</h3>
                    <OdooCustomerLogin />
                    <div className="mt-4">
                        <AppLink href="/account/register">{ar ? 'عميل جديد؟ إنشاء حساب' : 'New customer? Create account'}</AppLink>
                    </div>
                </div></div>
            </div></div>
        </div></div>
        <BlockSpace layout="before-footer" />
    </>;
}
