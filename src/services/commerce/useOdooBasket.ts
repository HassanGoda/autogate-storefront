import { useEffect, useState } from 'react';
import { ODOO_CART_CHANGED, OdooBasketItem, readOdooCart, isOdooCartActive } from '~/services/commerce/odooCart';

// Browser-only Odoo cart totals; does not represent a reserved warehouse stock.
export function useOdooBasket() {
    const [items, setItems] = useState<OdooBasketItem[]>([]);
    const [active, setActive] = useState(false);
    useEffect(() => {
        const refresh = () => { setItems(readOdooCart()); setActive(isOdooCartActive()); };
        refresh();
        window.addEventListener(ODOO_CART_CHANGED, refresh);
        window.addEventListener('storage', refresh);
        return () => {
            window.removeEventListener(ODOO_CART_CHANGED, refresh);
            window.removeEventListener('storage', refresh);
        };
    }, []);
    return {
        active,
        items,
        quantity: items.reduce((sum, item) => sum + item.quantity, 0),
        total: items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0),
    };
}
