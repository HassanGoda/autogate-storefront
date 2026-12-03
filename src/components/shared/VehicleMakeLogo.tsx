import React, { useState } from 'react';
import AppImage from '~/components/shared/AppImage';
import brands from '~/data/autogate-car-brands.json';
import models from '~/data/autogate-vehicles.json';

const normalizeMake = (make: string) => make.toLowerCase().replace(/[^a-z0-9]/g, '');
const brandImages = new Map(brands.map((brand) => [normalizeMake(brand.name), brand.image]));
const aliases: Record<string, string> = {
    greatwall: 'greatwallmotors',
    mercedesbenz: 'mercedesbenz',
    mercedes: 'mercedesbenz',
    linkco: 'lynkco',
};
const logoFromCatalog = (make: string): string | undefined => {
    const key = normalizeMake(make);
    const candidates = [key, aliases[key] || key];
    for (const candidate of candidates) {
        const brand = Array.from(brandImages.entries()).find(([name]) => name === candidate);
        if (brand?.[1]) return brand[1];
        const model = models.find((entry) =>
            entry.logo && candidates.includes(normalizeMake(entry.make)));
        if (model?.logo) return model.logo;
    }
    return undefined;
};

export default function VehicleMakeLogo({ make }: { make: string }) {
    const [failed, setFailed] = useState(false);
    const logo = logoFromCatalog(make);
    if (!logo || failed) {
        // No incorrect or invented logo: show a neutral brand monogram instead.
        return <span aria-label={make} title={make} style={{
            display: 'inline-flex', width: 36, height: 22, alignItems: 'center',
            justifyContent: 'center', borderRadius: 3, background: '#f5f5f5',
            color: '#555', fontSize: 10, fontWeight: 600,
        }}>{make.slice(0, 2).toUpperCase()}</span>;
    }
    return <AppImage src={logo} alt={make} onError={() => setFailed(true)}
        style={{ width: 36, height: 22, objectFit: 'contain', background: 'white', borderRadius: 3 }} />;
}
