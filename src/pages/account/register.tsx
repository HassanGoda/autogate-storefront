import React from 'react';
import { useRouter } from 'next/router';
import BlockSpace from '~/components/blocks/BlockSpace';
import PageTitle from '~/components/shared/PageTitle';
import AppLink from '~/components/shared/AppLink';
import CustomerRegistration from '~/components/account/CustomerRegistration';
import { useOdooAuth } from '~/components/account/OdooAuthProvider';

export default function RegisterPage() {
    const { locale } = useRouter();
    const ar = locale === 'ar';
    const { name, checking } = useOdooAuth();
    return <>
        <PageTitle>{ar ? 'إنشاء حساب جديد' : 'Create account'}</PageTitle>
        <BlockSpace layout="after-header" />
        <div className="block"><div className="container container--max--lg">
            <div className="row justify-content-center"><div className="col-md-8 col-lg-7">
                <div className="card"><div className="card-body card-body--padding--2">
                    {!checking && name ? <>
                        <h3>{ar ? 'مرحبًا، ' : 'Welcome, '}{name}</h3>
                        <p>{ar ? 'أنت مسجل الدخول بالفعل.' : 'You are already signed in.'}</p>
                        <AppLink href="/account/login">{ar ? 'إدارة الحساب' : 'My account'}</AppLink>
                    </> : checking ? <p>{ar ? 'جارٍ التحقق من الجلسة...' : 'Checking session...'}</p> : <>
                        <CustomerRegistration />
                        <p className="mt-4"><AppLink href="/account/login">{ar ? 'لديك حساب؟ تسجيل الدخول' : 'Already have an account? Sign in'}</AppLink></p>
                    </>}
                </div></div>
            </div></div>
        </div></div>
        <BlockSpace layout="before-footer" />
    </>;
}
