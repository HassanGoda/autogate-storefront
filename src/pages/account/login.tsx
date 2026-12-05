import { useLocalize } from '~/services/i18n/localize';
// react
import React from 'react';
import StoreDemoRegistration from '~/components/account/StoreDemoRegistration';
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
import { useSignUpForm } from '~/services/forms/sign-up';
import { useUser } from '~/store/user/userHooks';
import { validateEmail } from '~/services/validators';

function Page() {
    const l10n = useLocalize();

    const intl = useIntl();
    const user = useUser();
    const signInForm = useSignInForm();
    const signUpForm = useSignUpForm();

    if (user) {
        return <Redirect href={url.accountDashboard()} />;
    }

    const { ref: signInFormRememberMeRef, ...signInFormRememberMeRefProps } = signInForm.register('remember');

    return (
        <React.Fragment>
            <PageTitle>{l10n(intl.formatMessage({ id: 'HEADER_LOGIN' }))}</PageTitle>

            <BlockSpace layout="after-header" />

            <div className="container">
                <div className="alert alert-warning" role="status">
                    {intl.locale === 'ar'
                        ? 'تسجيل الدخول وإنشاء الحسابات الحقيقية غير مفعّلين حاليًا: هذه واجهة تجريبية غير مرتبطة بمصادقة Odoo. لا تستخدم كلمة مرور حقيقية. يمكن تجربة رحلة العميل دون بيانات شخصية.'
                        : 'Real account registration and sign-in are not enabled: this is a demo interface, not Odoo authentication. Do not use a real password. You can test the customer journey without personal data.'}
                    {' '}<AppLink href="/cart?demo=audi-brakes">
                        {intl.locale === 'ar' ? 'ابدأ تجربة فرامل Audi' : 'Try the Audi brakes demo'}
                    </AppLink>
                </div>
            </div>
            <div className="block">
                <div className="container container--max--lg">
                    <StoreDemoRegistration />
                    <div className="row">
                        <div className="col-md-6 d-flex">
                            <div className="card flex-grow-1 mb-md-0 mr-0 mr-lg-3 ml-0 ml-lg-4">
                                <div className="card-body card-body--padding--2">
                                    <h3 className="card-title">
                                        <FormattedMessage id="HEADER_LOGIN" />
                                    </h3>
                                    <form onSubmit={signInForm.submit}>
                                        {l10n(signInForm.serverError && (
                                            <div className="alert alert-sm alert-danger">
                                                <FormattedMessage id={signInForm.serverError} />
                                            </div>
                                        ))}
                                        <div className="form-group">
                                            <label htmlFor="signin-email">
                                                <FormattedMessage id="INPUT_EMAIL_ADDRESS_LABEL" />
                                            </label>
                                            <input
                                                id="signin-email"
                                                type="email"
                                                className={classNames('form-control', {
                                                    'is-invalid': signInForm.errors.email,
                                                })}
                                                autoComplete="email"
                                                {...signInForm.register('email', {
                                                    required: true,
                                                    validate: { email: validateEmail },
                                                })}
                                            />
                                            <div className="invalid-feedback">
                                                {l10n(signInForm.errors.email?.type === 'required' && (
                                                    <FormattedMessage id="ERROR_FORM_REQUIRED" />
                                                ))}
                                                {l10n(signInForm.errors.email?.type === 'email' && (
                                                    <FormattedMessage id="ERROR_FORM_INCORRECT_EMAIL" />
                                                ))}
                                            </div>
                                        </div>
                                        <div className="form-group">
                                            <label htmlFor="signin-password">
                                                <FormattedMessage id="INPUT_PASSWORD_LABEL" />
                                            </label>
                                            <input
                                                id="signin-password"
                                                type="password"
                                                className={classNames('form-control', {
                                                    'is-invalid': signInForm.errors.password,
                                                })}
                                                placeholder={l10n(intl.formatMessage({ id: 'INPUT_PASSWORD_PLACEHOLDER' }))}
                                                {...signInForm.register('password', { required: true })}
                                            />
                                            <div className="invalid-feedback">
                                                {l10n(signInForm.errors.password?.type === 'required' && (
                                                    <FormattedMessage id="ERROR_FORM_REQUIRED" />
                                                ))}
                                            </div>
                                            <small className="form-text text-muted">
                                                <AppLink href="/">
                                                    <FormattedMessage id="LINK_FORGOT_PASSWORD" />
                                                </AppLink>
                                            </small>
                                        </div>
                                        <div className="form-group">
                                            <div className="form-check">
                                                <Checkbox
                                                    className="form-check-input"
                                                    id="sign-in-remember"
                                                    inputRef={signInFormRememberMeRef}
                                                    {...signInFormRememberMeRefProps}
                                                />
                                                <label className="form-check-label" htmlFor="sign-in-remember">
                                                    <FormattedMessage id="INPUT_REMEMBER_ME_LABEL" />
                                                </label>
                                            </div>
                                        </div>
                                        <div className="form-group mb-0">
                                            <button
                                                type="submit"
                                                disabled
                                                className={classNames('btn', 'btn-primary', 'mt-3', {
                                                    'btn-loading': signInForm.submitInProgress,
                                                })}
                                            >
                                                <FormattedMessage id="BUTTON_LOGIN" />
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6 d-flex mt-4 mt-md-0">
                            <div className="card flex-grow-1 mb-0 ml-0 ml-lg-3 mr-0 mr-lg-4">
                                <div className="card-body card-body--padding--2">
                                    <h3 className="card-title">
                                        <FormattedMessage id="HEADER_REGISTER" />
                                    </h3>
                                    <form onSubmit={signUpForm.submit}>
                                        {l10n(signUpForm.serverError && (
                                            <div className="alert alert-sm alert-danger">
                                                <FormattedMessage id={signUpForm.serverError} />
                                            </div>
                                        ))}
                                        <div className="form-group">
                                            <label htmlFor="signup-email">
                                                <FormattedMessage id="INPUT_EMAIL_ADDRESS_LABEL" />
                                            </label>
                                            <input
                                                id="signup-email"
                                                type="email"
                                                className={classNames('form-control', {
                                                    'is-invalid': signUpForm.errors.email,
                                                })}
                                                autoComplete="email"
                                                {...signUpForm.register('email', {
                                                    required: true,
                                                    validate: { email: validateEmail },
                                                })}
                                            />
                                            <div className="invalid-feedback">
                                                {l10n(signUpForm.errors.email?.type === 'required' && (
                                                    <FormattedMessage id="ERROR_FORM_REQUIRED" />
                                                ))}
                                                {l10n(signUpForm.errors.email?.type === 'email' && (
                                                    <FormattedMessage id="ERROR_FORM_INCORRECT_EMAIL" />
                                                ))}
                                            </div>
                                        </div>
                                        <div className="form-group">
                                            <label htmlFor="signup-password">
                                                <FormattedMessage id="INPUT_PASSWORD_LABEL" />
                                            </label>
                                            <input
                                                id="signup-password"
                                                type="password"
                                                className={classNames('form-control', {
                                                    'is-invalid': signUpForm.errors.password,
                                                })}
                                                placeholder={l10n(intl.formatMessage({ id: 'INPUT_PASSWORD_PLACEHOLDER' }))}
                                                {...signUpForm.register('password', {
                                                    required: true,
                                                })}
                                            />
                                            <div className="invalid-feedback">
                                                {l10n(signUpForm.errors.password?.type === 'required' && (
                                                    <FormattedMessage id="ERROR_FORM_REQUIRED" />
                                                ))}
                                            </div>
                                        </div>
                                        <div className="form-group">
                                            <label htmlFor="signup-confirm">
                                                <FormattedMessage id="INPUT_PASSWORD_REPEAT_LABEL" />
                                            </label>
                                            <input
                                                id="signup-confirm"
                                                type="password"
                                                className={classNames('form-control', {
                                                    'is-invalid': signUpForm.errors.confirmPassword,
                                                })}
                                                placeholder={l10n(intl.formatMessage({
                                                    id: 'INPUT_PASSWORD_REPEAT_PLACEHOLDER',
                                                }))}
                                                {...signUpForm.register('confirmPassword', {
                                                    required: true,
                                                    validate: {
                                                        match: (value) => value === signUpForm.watch('password'),
                                                    },
                                                })}
                                            />
                                            <div className="invalid-feedback">
                                                {l10n(signUpForm.errors.confirmPassword?.type === 'required' && (
                                                    <FormattedMessage id="ERROR_FORM_REQUIRED" />
                                                ))}
                                                {l10n(signUpForm.errors.confirmPassword?.type === 'match' && (
                                                    <FormattedMessage id="ERROR_FORM_PASSWORD_DOES_NOT_MATCH" />
                                                ))}
                                            </div>
                                        </div>
                                        <div className="form-group mb-0">
                                            <button
                                                type="submit"
                                                disabled
                                                className={classNames('btn', 'btn-primary', 'mt-3', {
                                                    'btn-loading': signUpForm.submitInProgress,
                                                })}
                                            >
                                                <FormattedMessage id="BUTTON_REGISTER" />
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <p className="container small" role="note">
                <FormattedMessage id="ERROR_API_AUTH_UNAVAILABLE" />
            </p>
            <BlockSpace layout="before-footer" />
        </React.Fragment>
    );
}

export default Page;
