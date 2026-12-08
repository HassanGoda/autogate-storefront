// Official branch cities: https://www.autogate.sa/ar/contact-us (checked 2026-12-08).
// Owner confirmed 4 Saudi branches and headquarters in Buraydah, Qassim.
// Branch 1 location is confirmed by the owner-supplied Google Maps pin.
// Owner confirmed Branch No. 2 is in Al Qadisiyah, Riyadh, but its exact street/pin is still unverified.
// Do not infer the exact location of other branches or branch stock/pickup eligibility.
export interface AutogateBranchCity {
    branchNumber: number;
    cityAr: string;
    officialSite?: string;
    addressAr?: string;
    addressEn?: string;
    latitude?: number;
    longitude?: number;
    mapsUrl?: string;
    cityEn: string;
    isHeadOffice: boolean;
    pickupConfirmed: boolean;
    addressConfirmed: boolean;
    // Clearly marked as provisional when the exact street/pin is unavailable.
    detailsStatus: 'confirmed' | 'partial' | 'placeholder';
}
export const autogateBranchCities: AutogateBranchCity[] = [
    { branchNumber: 1, cityAr: 'بريدة', cityEn: 'Buraydah', officialSite: 'https://autogate.sa/en', isHeadOffice: true, pickupConfirmed: false, addressConfirmed: true, detailsStatus: 'confirmed',
        addressAr: 'طريق الملك عبدالعزيز، حي المنتزه، بريدة 52381، القصيم، المملكة العربية السعودية',
        addressEn: 'King Abdulaziz Rd, Al Muntazah, Buraydah 52381, Qassim, Saudi Arabia',
        latitude: 26.3616669, longitude: 43.9412983,
        mapsUrl: 'https://www.google.com/maps/dir//Auto+Gate,+King+Abdulaziz+Rd,+Al+Muntazah,+Buraydah+52381/@26.3928087,43.9156736,15z/data=!4m8!4m7!1m0!1m5!1m1!1s0x157f57890af0e163:0xa3908d546d038f06!2m2!1d43.9412983!2d26.3616669?entry=ttu' },
    { branchNumber: 2, cityAr: 'الرياض', cityEn: 'Riyadh', isHeadOffice: false, pickupConfirmed: false, addressConfirmed: false, detailsStatus: 'partial',
        addressAr: 'حي القادسية، الرياض 13261، المملكة العربية السعودية',
        addressEn: 'Al Qadisiyah, Riyadh 13261, Saudi Arabia' },
    { branchNumber: 3, cityAr: 'الدمام', cityEn: 'Dammam', isHeadOffice: false, pickupConfirmed: false, addressConfirmed: false, detailsStatus: 'placeholder',
        addressAr: 'الدمام، المنطقة الشرقية، المملكة العربية السعودية — بيانات الفرع التفصيلية مؤقتة وغير متوفرة',
        addressEn: 'Dammam, Eastern Province, Saudi Arabia — provisional city-level details only' },
    { branchNumber: 4, cityAr: 'جدة', cityEn: 'Jeddah', isHeadOffice: false, pickupConfirmed: false, addressConfirmed: false, detailsStatus: 'placeholder',
        addressAr: 'جدة، منطقة مكة المكرمة، المملكة العربية السعودية — بيانات الفرع التفصيلية مؤقتة وغير متوفرة',
        addressEn: 'Jeddah, Makkah Region, Saudi Arabia — provisional city-level details only' },
];
export const autogateContact = {
    phone: '920028300',
    email: 'info@autogate-sa.com',
    sparePartsEmail: 'Spareparts@autogate-sa.com',
    source: 'https://www.autogate.sa/ar/contact-us',
};
