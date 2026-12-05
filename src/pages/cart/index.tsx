import { useLocalize } from '~/services/i18n/localize';
// react
import React, { useEffect, useState } from 'react';
// third-party
import classNames from 'classnames';
import { FormattedMessage, useIntl } from 'react-intl';
// application
import AppImage from '~/components/shared/AppImage';
import AppLink from '~/components/shared/AppLink';
import AsyncAction from '~/components/shared/AsyncAction';
import BlockHeader from '~/components/blocks/BlockHeader';
import BlockSpace from '~/components/blocks/BlockSpace';
import CurrencyFormat from '~/components/shared/CurrencyFormat';
import InputNumber from '~/components/shared/InputNumber';
import PageTitle from '~/components/shared/PageTitle';
import url from '~/services/url';
import { Cross12Svg } from '~/svg';
import { ICartItem } from '~/store/cart/cartTypes';
import OdooReviewCart from '~/components/shop/OdooReviewCart';
import AudiBrakesDemo from '~/components/shop/AudiBrakesDemo';
import StoreDemoCart from '~/components/shop/StoreDemoCart';
import { readStoreDemo, STORE_DEMO_CHANGED } from '~/services/commerce/storefrontDemo';
import { useRouter } from 'next/router';
import CommerceJourney from '~/components/shop/CommerceJourney';
import { readOdooReview, REVIEW_CHANGED } from '~/services/commerce/odooReview';
import { useCart, useCartRemoveItem, useCartUpdateQuantities } from '~/store/cart/cartHooks';

interface Quantity {
    itemId: number;
    value: string | number;
}

function Page() {
    const l10n = useLocalize();

    const intl = useIntl();
    const router = useRouter();
    const cart = useCart();
    const cartRemoveItem = useCartRemoveItem();
    const cartUpdateQuantities = useCartUpdateQuantities();
    const [quantities, setQuantities] = useState<Quantity[]>([]);
    const { items } = cart;
    const [hasOdooReview, setHasOdooReview] = useState(false);
    const [storeDemoAdded, setStoreDemoAdded] = useState(false);
    useEffect(() => {
        const refreshDemo = () => setStoreDemoAdded(readStoreDemo().added && !readStoreDemo().ordered);
        refreshDemo();
        window.addEventListener(STORE_DEMO_CHANGED, refreshDemo);
        return () => window.removeEventListener(STORE_DEMO_CHANGED, refreshDemo);
    }, []);
    useEffect(() => {
        const refresh = () => setHasOdooReview(readOdooReview().length > 0);
        refresh();
        window.addEventListener(REVIEW_CHANGED, refresh);
        return () => window.removeEventListener(REVIEW_CHANGED, refresh);
    }, []);

    const updateQuantities = () => (
        cartUpdateQuantities(quantities.map((x) => ({
            ...x,
            value: typeof x.value === 'string' ? parseFloat(x.value) : x.value,
        })))
    );

    const cartNeedUpdate = () => (
        quantities.filter((x) => {
            const item = cart.items.find((item) => item.id === x.itemId);

            return item && item.quantity !== x.value && x.value !== '';
        }).length > 0
    );

    const getItemQuantity = (item: ICartItem) => {
        const quantity = quantities.find((x) => x.itemId === item.id);

        return quantity ? quantity.value : item.quantity;
    };

    const handleChangeQuantity = (item: ICartItem, quantity: string | number) => {
        setQuantities((prevState) => {
            const index = prevState.findIndex((x) => x.itemId === item.id);

            if (index === -1) {
                return [
                    ...prevState,
                    {
                        itemId: item.id,
                        value: quantity,
                    },
                ];
            }

            return [
                ...prevState.slice(0, index),
                {
                    ...prevState[index],
                    value: quantity,
                },
                ...prevState.slice(index + 1),
            ];
        });
    };

    if (router.isReady && router.query.demo === 'audi-brakes') return <AudiBrakesDemo />;

    if (storeDemoAdded) return <StoreDemoCart />;

    // Keep backend parts separate from the template's mock cart and checkout.
    if (hasOdooReview) return <OdooReviewCart />;

    if (items.length === 0) {
        return (
            <React.Fragment>
                <PageTitle>{l10n(intl.formatMessage({ id: 'HEADER_SHOPPING_CART' }))}</PageTitle>

                <BlockHeader
                    breadcrumb={[
                        { title: intl.formatMessage({ id: 'LINK_HOME' }), url: url.home() },
                        { title: intl.formatMessage({ id: 'LINK_CART' }), url: url.cart() },
                    ]}
                />

                <div className="block-empty">
                    <div className="container">
                        <div className="block-empty__body">
                            <h1 className="block-empty__title">
                                <FormattedMessage id="HEADER_SHOPPING_CART_EMPTY_TITLE" />
                            </h1>
                            <div
                                dangerouslySetInnerHTML={{
                                    __html: l10n.html(intl.formatMessage({ id: 'HEADER_SHOPPING_CART_EMPTY_SUBTITLE' })),
                                }}
                            />
                            <div className="alert alert-info mt-4" role="status">
                                <strong>{intl.locale === 'ar'
                                    ? 'عرض تجريبي للمسؤولين: شراء فرامل Audi A8 باسم حسن جودة'
                                    : 'Executive demo: Hassan Goda buys Audi A8 brake pads'}</strong>
                                <p className="mb-2">
                                    {intl.locale === 'ar'
                                        ? '12 مرحلة تبدأ بالتسجيل وتنتهي بالشحن والفاتورة والإرجاع. بيانات ومبالغ تجريبية فقط، دون دفع أو أمر بيع حقيقي.'
                                        : '12 simulated stages from registration through shipment, invoice and returns. No real order or financial transaction.'}
                                </p>
                                <AppLink href="/cart?demo=audi-brakes" className="btn btn-primary">
                                    {intl.locale === 'ar' ? 'ابدأ تجربة الشراء الكاملة الآن' : 'Start the full purchase demo'}
                                </AppLink>
                            </div>
                            <div className="block-empty__action">
                                <AppLink href={url.home()} className="btn btn-primary btn-sm">
                                    <FormattedMessage id="BUTTON_GO_TO_HOMEPAGE" />
                                </AppLink>
                            </div>
                        </div>
                    </div>
                </div>

                <BlockSpace layout="before-footer" />
            </React.Fragment>
        );
    }

    const table = (
        <table className="cart-table__table">
            <thead className="cart-table__head">
                <tr className="cart-table__row">
                    <th className="cart-table__column cart-table__column--image">
                        <FormattedMessage id="TABLE_IMAGE" />
                    </th>
                    <th className="cart-table__column cart-table__column--product">
                        <FormattedMessage id="TABLE_PRODUCT" />
                    </th>
                    <th className="cart-table__column cart-table__column--price">
                        <FormattedMessage id="TABLE_PRICE" />
                    </th>
                    <th className="cart-table__column cart-table__column--quantity">
                        <FormattedMessage id="TABLE_QUANTITY" />
                    </th>
                    <th className="cart-table__column cart-table__column--total">
                        <FormattedMessage id="TABLE_TOTAL" />
                    </th>
                    <th className="cart-table__column cart-table__column--remove">
                        <span className="sr-only">
                            <FormattedMessage id="TABLE_REMOVE" />
                        </span>
                    </th>
                </tr>
            </thead>
            <tbody className="cart-table__body">
                {l10n(items.map((item) => (
                    <tr key={item.id} className="cart-table__row">
                        <td className="cart-table__column cart-table__column--image">
                            <div className="image image--type--product">
                                <AppLink href={url.product(item.product)} className="image__body">
                                    <AppImage
                                        className="image__tag"
                                        src={item.product.images && item.product.images[0]}
                                    />
                                </AppLink>
                            </div>
                        </td>
                        <td className="cart-table__column cart-table__column--product">
                            <AppLink href={url.product(item.product)} className="cart-table__product-name">
                                {l10n(item.product.name)}
                            </AppLink>
                            {l10n(item.options.length > 0 && (
                                <ul className="cart-table__options">
                                    {l10n(item.options.map((option, optionIndex) => (
                                        <li key={optionIndex}>
                                            {l10n(`${l10n(option.name)}: ${l10n(option.value)}`)}
                                        </li>
                                    )))}
                                </ul>
                            ))}
                        </td>
                        <td
                            className="cart-table__column cart-table__column--price"
                            data-title={intl.formatMessage({ id: 'TABLE_PRICE' })}
                        >
                            <CurrencyFormat value={item.price} />
                        </td>
                        <td
                            className="cart-table__column cart-table__column--quantity"
                            data-title={intl.formatMessage({ id: 'TABLE_QUANTITY' })}
                        >
                            <InputNumber
                                min={1}
                                className="cart-table__quantity"
                                value={getItemQuantity(item)}
                                onChange={(quantity) => handleChangeQuantity(item, quantity)}
                            />
                        </td>
                        <td
                            className="cart-table__column cart-table__column--total"
                            data-title={intl.formatMessage({ id: 'TABLE_TOTAL' })}
                        >
                            <CurrencyFormat value={item.total} />
                        </td>
                        <td className="cart-table__column cart-table__column--remove">
                            <AsyncAction
                                action={() => cartRemoveItem(item.id)}
                                render={({ run, loading }) => (
                                    <button
                                        type="button"
                                        className={classNames(
                                            'cart-table__remove',
                                            'btn',
                                            'btn-sm',
                                            'btn-icon',
                                            'btn-muted',
                                            {
                                                'btn-loading': loading,
                                            },
                                        )}
                                        onClick={run}
                                    >

                                        <Cross12Svg />
                                    </button>
                                )}
                            />
                        </td>
                    </tr>
                )))}
            </tbody>
            <tfoot className="cart-table__foot">
                <tr>
                    <td colSpan={6}>
                        <div className="cart-table__actions">
                            <form className="cart-table__coupon-form form-row">
                                <div className="form-group mb-0 col flex-grow-1">
                                    <label htmlFor="coupon-code" className="sr-only">
                                        <FormattedMessage id="INPUT_COUPON_CODE_LABEL" />
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control form-control-sm"
                                        id="coupon-code"
                                        placeholder={l10n(intl.formatMessage({ id: 'INPUT_COUPON_CODE_PLACEHOLDER' }))}
                                    />
                                </div>
                                <div className="form-group mb-0 col-auto">
                                    <button type="button" className="btn btn-sm btn-primary">
                                        <FormattedMessage id="BUTTON_APPLY_COUPON" />
                                    </button>
                                </div>
                            </form>
                            <div className="cart-table__update-button">
                                <AsyncAction
                                    action={updateQuantities}
                                    render={({ run, loading }) => (
                                        <button
                                            type="button"
                                            className={classNames('btn', 'btn-sm', 'btn-primary', {
                                                'btn-loading': loading,
                                            })}
                                            disabled={!cartNeedUpdate()}
                                            onClick={run}
                                        >
                                            <FormattedMessage id="BUTTON_UPDATE_CART" />
                                        </button>
                                    )}
                                />
                            </div>
                        </div>
                    </td>
                </tr>
            </tfoot>
        </table>
    );

    const totals = (
        <div className="card">
            <div className="card-body card-body--padding--2">
                <h3 className="card-title">
                    <FormattedMessage id="HEADER_CART_TOTALS" />
                </h3>

                <table className="cart__totals-table">
                    {l10n(cart.totals.length > 0 && (
                        <React.Fragment>
                            <thead>
                                <tr>
                                    <th>
                                        <FormattedMessage id="TABLE_SUBTOTAL" />
                                    </th>
                                    <td>
                                        <CurrencyFormat value={cart.subtotal} />
                                    </td>
                                </tr>
                            </thead>
                            <tbody>
                                {l10n(cart.totals.map((total, index) => (
                                    <tr key={index}>
                                        <th>
                                            <FormattedMessage id={`TABLE_TOTAL_${total.title}`} />
                                        </th>
                                        <td>
                                            <CurrencyFormat value={total.price} />

                                            {l10n(total.type === 'shipping' && (
                                                <div>
                                                    <AppLink anchor onClick={(event) => event.preventDefault()}>
                                                        <FormattedMessage id="LINK_CALCULATE_SHIPPING" />
                                                    </AppLink>
                                                </div>
                                            ))}

                                        </td>
                                    </tr>
                                )))}
                            </tbody>
                        </React.Fragment>
                    ))}
                    <tfoot>
                        <tr>
                            <th>
                                <FormattedMessage id="TABLE_TOTAL" />
                            </th>
                            <td>
                                <CurrencyFormat value={cart.total} />
                            </td>
                        </tr>
                    </tfoot>
                </table>

                <AppLink href={url.checkout()} className="btn btn-primary btn-xl btn-block">
                    <FormattedMessage id="BUTTON_PROCEED_TO_CHECKOUT" />
                </AppLink>
            </div>
        </div>
    );

    return (
        <React.Fragment>
            <PageTitle>{l10n(intl.formatMessage({ id: 'HEADER_SHOPPING_CART' }))}</PageTitle>

            <BlockHeader
                pageTitle={<FormattedMessage id="HEADER_SHOPPING_CART" />}
                breadcrumb={[
                    { title: intl.formatMessage({ id: 'LINK_HOME' }), url: url.home() },
                    { title: intl.formatMessage({ id: 'LINK_CART' }), url: url.cart() },
                ]}
            />

            <div className="block">
                <div className="container">
                    <CommerceJourney currentView="cart" />
                    <div className="cart">
                        <div className="cart__table cart-table">
                            {l10n(table)}
                        </div>
                        <div className="cart__totals">
                            {l10n(totals)}
                        </div>
                    </div>
                </div>
            </div>

            <BlockSpace layout="before-footer" />
        </React.Fragment>
    );
}

export default Page;
