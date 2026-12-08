// Official branch cities: https://www.autogate.sa/ar/contact-us (checked 2026-12-08).
// Owner confirmed 4 Saudi branches and headquarters in Buraydah, Qassim.
// Do not infer physical addresses, store IDs, coordinates, part stock or pickup eligibility.
export interface AutogateBranchCity {
    cityAr: string;
    cityEn: string;
    isHeadOffice: boolean;
    pickupConfirmed: boolean;
    addressConfirmed: boolean;
}
export const autogateBranchCities: AutogateBranchCity[] = [
    { cityAr: 'بريدة', cityEn: 'Buraydah', isHeadOffice: true, pickupConfirmed: false, addressConfirmed: false },
    { cityAr: 'الرياض', cityEn: 'Riyadh', isHeadOffice: false, pickupConfirmed: false, addressConfirmed: false },
    { cityAr: 'الدمام', cityEn: 'Dammam', isHeadOffice: false, pickupConfirmed: false, addressConfirmed: false },
    { cityAr: 'جدة', cityEn: 'Jeddah', isHeadOffice: false, pickupConfirmed: false, addressConfirmed: false },
];
export const autogateContact = {
    phone: '920028300',
    email: 'info@autogate-sa.com',
    sparePartsEmail: 'Spareparts@autogate-sa.com',
    source: 'https://www.autogate.sa/ar/contact-us',
};
