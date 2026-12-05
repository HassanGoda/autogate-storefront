import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import {
    AutoGateMarket, currencyForMarket, getAutoGateMarket, MARKET_CHANGED, setAutoGateMarket,
} from '~/services/commerce/market';

export default function MarketSelector({ onChange, value }: { onChange?: (market: AutoGateMarket) => void; value?: AutoGateMarket }) {
    const intl = useIntl();
    const ar = intl.locale === 'ar';
    const [market, setMarket] = useState<AutoGateMarket>('SA');
    useEffect(() => {
        const sync = () => setMarket(getAutoGateMarket());
        sync();
        window.addEventListener(MARKET_CHANGED, sync);
        return () => window.removeEventListener(MARKET_CHANGED, sync);
    }, []);
    const selectedMarket = value || market;
    return (
        <div className="form-group">
            <label htmlFor="autogate-market" className="font-weight-bold">
                {ar ? 'بلد الشراء وعملة الدفع' : 'Shopping country and payment currency'}
            </label>
            <select id="autogate-market" className="form-control" value={selectedMarket}
                onChange={(event) => {
                    const selected: AutoGateMarket = event.target.value === 'EG' ? 'EG' : 'SA';
                    setAutoGateMarket(selected);
                    setMarket(selected);
                    if (onChange) onChange(selected);
                }}>
                <option value="SA">{ar ? 'السعودية – ريال سعودي (SAR)' : 'Saudi Arabia – Saudi riyal (SAR)'}</option>
                <option value="EG">{ar ? 'مصر – جنيه مصري (EGP)' : 'Egypt – Egyptian pound (EGP)'}</option>
            </select>
            <small className="form-text text-muted" role="status">
                {ar
                    ? `العملة المطلوبة: ${currencyForMarket(selectedMarket)}. السعر النهائي يصدر من Odoo لهذا السوق؛ لا يتم تحويل السعر تلقائيًا.`
                    : `Selected transaction currency: ${currencyForMarket(market)}. Odoo must quote the final price for this market; no automatic conversion.`}
            </small>
        </div>
    );
}
