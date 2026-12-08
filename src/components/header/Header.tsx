import { useLocalize } from '~/services/i18n/localize';
// react
import React, { useMemo, useRef } from 'react';
import { useRouter } from 'next/router';
// third-party
import { FormattedMessage } from 'react-intl';
// application
import AccountMenu from '~/components/header/AccountMenu';
import { useOdooAuth } from '~/components/account/OdooAuthProvider';
import AppLink from '~/components/shared/AppLink';
import CurrencyFormat from '~/components/shared/CurrencyFormat';
import Departments from '~/components/header/Departments';
import Dropcart from '~/components/header/Dropcart';
import Indicator, { IIndicatorController } from '~/components/header/Indicator';
import Logo from '~/components/header/Logo';
import MainMenu from '~/components/header/MainMenu';
import Search from '~/components/header/Search';
import Topbar from '~/components/header/Topbar';
import url from '~/services/url';
import { Heart32Svg, Person32Svg, Cart32Svg } from '~/svg';
import { useCart } from '~/store/cart/cartHooks';
import { useOdooBasket } from '~/services/commerce/useOdooBasket';
import { useOptions } from '~/store/options/optionsHooks';
import { useUser } from '~/store/user/userHooks';
import { useWishlist } from '~/store/wishlist/wishlistHooks';

function Header() {
    const l10n = useLocalize();
    const router = useRouter();

    const user = useUser();
    const { name: customerName } = useOdooAuth();
    const wishlist = useWishlist();
    const options = useOptions();
    const desktopLayout = options.desktopHeaderLayout;

    const departmentsLabel = useMemo(() => (
        desktopLayout === 'spaceship'
            ? <FormattedMessage id="BUTTON_DEPARTMENTS" />
            : <FormattedMessage id="BUTTON_DEPARTMENTS_LONG" />
    ), [desktopLayout]);

    const accountIndicatorLabel = customerName || (user ? user.email : <FormattedMessage id="TEXT_INDICATOR_ACCOUNT_LABEL" />);
    const accountIndicatorValue = <FormattedMessage id="TEXT_INDICATOR_ACCOUNT_VALUE" />;
    const accountIndicatorCtrl = useRef<IIndicatorController | null>(null);

    const cart = useCart();
    const odooBasket = useOdooBasket();
    // Odoo's list_price is already denominated in SAR.
    // The legacy CurrencyFormat applies a 3.75 conversion intended for demo products.
    // NEVER run that conversion on Odoo basket totals.
    const odooTotalSAR = new Intl.NumberFormat(router.locale === 'ar' ? 'ar-SA-u-nu-latn' : 'en-SA', {
        style: 'currency', currency: 'SAR',
    }).format(odooBasket.total);
    const cartIndicatorLabel = <FormattedMessage id="TEXT_INDICATOR_CART_LABEL" />;
    const cartIndicatorCtrl = useRef<IIndicatorController | null>(null);

    return (
        <div className="header">
            <div className="header__megamenu-area megamenu-area" />
            {l10n(desktopLayout === 'spaceship' && (
                <React.Fragment>
                    <div className="header__topbar-start-bg" />
                    <div className="header__topbar-start">
                        <Topbar layout="spaceship-start" />
                    </div>
                    <div className="header__topbar-end-bg" />
                    <div className="header__topbar-end">
                        <Topbar layout="spaceship-end" />
                    </div>
                </React.Fragment>
            ))}
            {l10n(desktopLayout === 'classic' && (
                <React.Fragment>
                    <div className="header__topbar-classic-bg" />
                    <div className="header__topbar-classic">
                        <Topbar layout="classic" />
                    </div>
                </React.Fragment>
            ))}

            <div className="header__navbar">
                <div className="header__navbar-departments">
                    <Departments label={departmentsLabel} />
                </div>
                <div className=" header__navbar-menu">
                    <MainMenu />
                </div>
                {l10n(desktopLayout === 'classic' && (
                    <div className="header__navbar-phone phone">
                        <AppLink href={url.pageContactUs()} className="phone__body">
                            <div className="phone__title">
                                <FormattedMessage id="TEXT_CALL_US" />
                            </div>
                            <div className="phone__number">920028300</div>
                        </AppLink>
                    </div>
                ))}
            </div>
            <Logo className="header__logo" />
            <div className="header__search">
                <Search />
            </div>
            <div className="header__indicators">
                <Indicator
                    href={url.wishlist()}
                    icon={<Heart32Svg />}
                    counter={wishlist.items.length}
                />

                <Indicator
                    href={url.accountDashboard()}
                    icon={<Person32Svg />}
                    label={accountIndicatorLabel}
                    value={accountIndicatorValue}
                    trigger="click"
                    controllerRef={accountIndicatorCtrl}
                >
                    <AccountMenu onCloseMenu={() => accountIndicatorCtrl.current?.close()} />
                </Indicator>

                <Indicator
                    href={url.cart()}
                    icon={<Cart32Svg />}
                    label={cartIndicatorLabel}
                    value={odooBasket.active ? <bdi>{odooTotalSAR}</bdi> : <CurrencyFormat value={cart.total} />}
                    counter={odooBasket.active ? odooBasket.quantity : cart.quantity}
                    trigger="click"
                    controllerRef={cartIndicatorCtrl}
                >
                    {odooBasket.active ? <div className="p-3" style={{ minWidth: 280 }}>
                        <strong>{'Odoo review basket'}</strong>
                        <p className="mb-2">{odooBasket.quantity} {'units · '}
                            <bdi>{odooTotalSAR}</bdi></p>
                        <p className="small text-muted">{'Browser-only review, no stock reservation.'}</p>
                        <AppLink className="btn btn-primary btn-block" href={url.cart()} onClick={() => cartIndicatorCtrl.current?.close()}>
                            <FormattedMessage id="HEADER_SHOPPING_CART" />
                        </AppLink>
                    </div> : <Dropcart onCloseMenu={() => cartIndicatorCtrl.current?.close()} />}
                </Indicator>
            </div>
        </div>
    );
}

export default React.memo(Header);
