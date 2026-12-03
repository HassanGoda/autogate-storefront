// application
import { clone, delayResponse, error } from '~/fake-server/utils';
import { IVehicle } from '~/interfaces/vehicle';
import { userVehicles, vehicles } from '~/fake-server/database/vehicles';
import odooModels from '~/data/autogate-vehicles.json';
import brandDirectory from '~/data/autogate-car-brands.json';

export function getYears(): Promise<number[]> {
    return Promise.resolve(Array.from({ length: 20 }, (_, index) => 2027 - index));
}

// The Odoo vehicle-model export has no model-year/engine fields.
// Display all known makes and models in the finder, but only assert fitment
// after comparing the selected year against the actual Odoo part application.
const brandAliases: Record<string, string> = {
    bmw: 'BMW',
    mg: 'MG',
    mercedes: 'Mercedes Benz',
    'mercedes-benz': 'Mercedes Benz',
    'mercedes benz': 'Mercedes Benz',
    'link & co': 'LInk & Co',
};
const canonical = (name: string) => brandAliases[name.trim().toLowerCase()] || name.trim();
const sameMake = (a: string, b: string) => canonical(a).toLowerCase() === canonical(b).toLowerCase();
const displayMakes = Array.from(new Set([
    ...vehicles.map((v) => canonical(v.make)),
    ...odooModels.map((v) => canonical(v.make)),
    ...brandDirectory.map((v) => canonical(v.name)),
])).sort((a, b) => a.localeCompare(b));

function placeholderVehicle(year: number, make: string, model: string): IVehicle {
    // Deterministic positive ID, reserved for unverified search selections;
    // not an ID from Odoo and never used as an Odoo fitment reference.
    const str = [year, make, model, 'Engine not listed'].join('|');
    let hash = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
        hash = Math.imul(hash ^ str.charCodeAt(i), 16777619);
    }
    return {
        id: (hash >>> 0) || 1,
        year,
        make,
        model,
        engine: 'Engine not listed',
        fitmentUnverified: true,
    };
}

export function getMakes(_year: number): Promise<string[]> {
    return Promise.resolve(displayMakes);
}

export function getModels(year: number, make: string): Promise<string[]> {
    const names = new Set<string>();
    vehicles.filter((v) => v.year === year && sameMake(v.make, make))
        .forEach((v) => names.add(v.model));
    // Odoo-exported models have no year restriction; show them as search
    // choices rather than falsely claiming year-specific availability.
    odooModels.filter((v) => sameMake(v.make, make))
        .forEach((v) => {
            // Some Odoo-export rows contain only a brand and no model.
            if (typeof v.model === 'string' && v.model.trim()) {
                names.add(v.model.trim());
            }
        });
    // A brand without a record for the selected year can still be selected:
    // offer known catalogue models as unverified candidates, never claim fitment.
    if (!names.size) {
        vehicles.filter((v) => sameMake(v.make, make)).forEach((v) => names.add(v.model));
    }
    return Promise.resolve(Array.from(names).sort((a, b) => a.localeCompare(b)));
}

export function getVehicles(year: number, make: string, model: string): Promise<IVehicle[]> {
    const found = vehicles.filter((v) => v.year === year
        && sameMake(v.make, make) && v.model.toLowerCase() === model.toLowerCase());
    if (found.length) {
        return Promise.resolve(found.sort((a, b) => a.engine.localeCompare(b.engine, undefined, { numeric: true })));
    }
    // Unknown engine is explicit; the Odoo parts API contains no engine.
    return Promise.resolve([placeholderVehicle(year, make, model)]);
}

export function getVehicleByVin(_vin: string): Promise<IVehicle> {
    return error('Page Not Found');
}

export function getUserVehicles(): Promise<IVehicle[]> {
    return Promise.resolve(clone(userVehicles));
}

export function addUserVehicles(vehicleId: number): Promise<void> {
    const index = userVehicles.findIndex((x) => x.id === vehicleId);
    const vehicle = vehicles.find((x) => x.id === vehicleId);

    if (vehicle && index === -1) {
        userVehicles.push(vehicle);
    }

    return delayResponse(Promise.resolve());
}

export function removeUserVehicles(vehicleId: number): Promise<void> {
    const index = userVehicles.findIndex((x) => x.id === vehicleId);

    if (index !== -1) {
        userVehicles.splice(index, 1);
    }

    return delayResponse(Promise.resolve());
}
