// react
import React, { useState } from 'react';
// third-party
import { FormattedMessage } from 'react-intl';
import { useRouter } from 'next/router';
// application
import Decor from '~/components/shared/Decor';
import VehicleSelect from '~/components/shared/VehicleSelect';
import { baseUrl } from '~/services/utils';
import { IVehicle } from '~/interfaces/vehicle';
import { useGarageSetCurrent } from '~/store/garage/garageHooks';
import SelectedVehicleIdentity from '~/components/shared/SelectedVehicleIdentity';
import { getPartSearch } from '~/services/partSearch';

function BlockFinder() {
    const router = useRouter();
    const setCurrentVehicle = useGarageSetCurrent();
    const [vehicle, setVehicle] = useState<IVehicle | null>(null);

    const onSubmit = (event: React.FormEvent) => {
        event.preventDefault();

        if (!vehicle) {
            return;
        }

        setCurrentVehicle(vehicle);
        // Reuse the part number already entered in the site's existing header
        // search field without adding/changing any original template controls.
        const headerSearch = document.getElementById('site-search') as HTMLInputElement | null;
        const mobileSearch = document.getElementById('mobile-site-search') as HTMLInputElement | null;
        const partQuery = (getPartSearch() || headerSearch?.value || mobileSearch?.value || '').trim();
        // Send selected vehicle details instead of local mock vehicle IDs.
        // Odoo parts API exposes manufacturer/model/year, not the storefront IDs.
        router.push({
            pathname: '/catalog/products',
            query: {
                ...(partQuery ? { filter_query: partQuery } : {}),
                vehicle_make: vehicle.make,
                vehicle_model: vehicle.model,
                vehicle_year: String(vehicle.year),
                vehicle_engine: vehicle.engine,
            },
        }).then();
    };

    return (
        <div className="block block-finder">
            <Decor className="block-finder__decor" type="bottom" />
            <div
                className="block-finder__image"
                style={{ backgroundImage: `url(${baseUrl('/images/autogate-official/parts-hero.webp')})` }}
            />
            <div className="block-finder__body container container--max--xl">
                <div className="block-finder__title">
                    <FormattedMessage id="TEXT_BLOCK_FINDER_TITLE" />
                </div>
                <div className="block-finder__subtitle">
                    <FormattedMessage id="TEXT_BLOCK_FINDER_SUBTITLE" />
                </div>
                <form className="block-finder__form" onSubmit={onSubmit}>
                    <VehicleSelect className="block-finder__select" onVehicleChange={setVehicle} />

                    <button className="block-finder__button" type="submit">
                        <FormattedMessage id="BUTTON_BLOCK_FINDER_SEARCH" />
                    </button>
                </form>
                {vehicle && (
                    <div className="mt-2"><SelectedVehicleIdentity vehicle={vehicle} /></div>
                )}
                {vehicle?.fitmentUnverified && (
                    <p className="mt-2">
                        <FormattedMessage id="TEXT_VEHICLE_GENERIC_RESULTS" />
                    </p>
                )}
            </div>
        </div>
    );
}

export default React.memo(BlockFinder);
