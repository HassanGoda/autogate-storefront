import { useLocalize } from '~/services/i18n/localize';
// react
import React from 'react';
import { useRouter } from 'next/router';
import StoreDemoRegistration from '~/components/account/StoreDemoRegistration';
import CustomerRegistration from '~/components/account/CustomerRegistration';
import OdooCustomerLogin from '~/components/account/OdooCustomerLogin';
// third-party
import classNames from 'classnames';
import { FormattedMessage, useIntl } from 'react-intl';
// application
import AppLink from '~/components/shared/AppLink';
import BlockSpace from '~/components/blocks/BlockSpace';
import Checkbox from '~/components/shared/Checkbox';
import PageTitle from '~/components/shared/PageTitle';
import Redirect from '~/components/shared/Redirect';
import url from '~/services/url';
import { useSignInForm } from '~/services/forms/sign-in';
import { useUser } from '~/store/user/userHooks';
import { validateEmail } from '~/services/validators';

function Page() {
    const l10n = useLocalize();

    const intl = useIntl();
    const router = useRouter();
    const showHassanTest = router.isReady && router.query['hassan-demo'] === '1';
    const user = useUser();

    if (user) {
        return <Redirect href={url.accountDashboard()} />;
    }


    return (
        <React.Fragment>
            <PageTitle>{l10n(intl.formatMessage({ id: 'HEADER_LOGIN' }))}</PageTitle>

            <BlockSpace layout="after-header" />

            <div className="block">
                <div className="container container--max--lg">
                    {showHassanTest && <StoreDemoRegistration />}
                    <div className="row">
                        <div className="col-md-6 d-flex">
                            <div className="card flex-grow-1 mb-md-0 mr-0 mr-lg-3 ml-0 ml-lg-4">
                                <div className="card-body card-body--padding--2">
                                    <h3 className="card-title">
                                        <FormattedMessage id="HEADER_LOGIN" />
                                    </h3>
                                    <OdooCustomerLogin />
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6 d-flex mt-4 mt-md-0">
                            <div className="card flex-grow-1 mb-0 ml-0 ml-lg-3 mr-0 mr-lg-4">
                                <div className="card-body card-body--padding--2">
                                    <h3 className="card-title">
                                        <FormattedMessage id="HEADER_REGISTER" />
                                    </h3>
                                    <CustomerRegistration />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <BlockSpace layout="before-footer" />
        </React.Fragment>
    );
}

export default Page;
