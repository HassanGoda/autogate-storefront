// Official branch cities: https://www.autogate.sa/ar/contact-us (checked 2026-12-08).
// Owner confirmed 4 Saudi branches and headquarters in Buraydah, Qassim.
// Do not infer physical addresses, store IDs, coordinates, part stock or pickup eligibility.
export interface AutogateBranchCity {
    branchNumber: number;
    cityAr: string;
    officialSite?: string;
    cityEn: string;
    isHeadOffice: boolean;
    pickupConfirmed: boolean;
    addressConfirmed: boolean;
}
export const autogateBranchCities: AutogateBranchCity[] = [
    { branchNumber: 1, cityAr: 'بريدة', cityEn: 'Buraydah', officialSite: 'https://autogate.sa/en', isHeadOffice: true, pickupConfirmed: false, addressConfirmed: false },
    { branchNumber: 2, cityAr: 'الرياض', cityEn: 'Riyadh', isHeadOffice: false, pickupConfirmed: false, addressConfirmed: false },
    { branchNumber: 3, cityAr: 'الدمام', cityEn: 'Dammam', isHeadOffice: false, pickupConfirmed: false, addressConfirmed: false },
    { branchNumber: 4, cityAr: 'جدة', cityEn: 'Jeddah', isHeadOffice: false, pickupConfirmed: false, addressConfirmed: false },
];
export const autogateContact = {
    phone: '920028300',
    email: 'info@autogate-sa.com',
    sparePartsEmail: 'Spareparts@autogate-sa.com',
    source: 'https://www.autogate.sa/ar/contact-us',
};
