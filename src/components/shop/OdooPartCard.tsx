import React, { useState } from 'react';

export interface OdooCardName { name_ar?: string; name_en?: string; }
export interface OdooCardFitment {
    manufacturer?: OdooCardName;
    vehicle_model?: OdooCardName;
    start_year?: number | string;
    end_year?: number | string;
}
export interface OdooCardPart {
    id?: number;
    name?: OdooCardName;
    default_code?: string | false;
    list_price?: number;
    part_model?: OdooCardFitment[];
    image_url?: string | false;
    available_qty?: number | null;
    stock_status?: 'in_stock' | 'out_of_stock' | 'unknown';
}

interface Props {
    part: OdooCardPart;
    kind: 'primary' | 'alternative' | 'other';
    ar: boolean;
    featured?: boolean;
    fallbackImageUrl?: string | null;
    page?: number;
}

export default function OdooPartCard({ part, kind, ar, featured = false, fallbackImageUrl = null, page = 1 }: Props) {
    const [imageStage, setImageStage] = useState<'product' | 'original' | 'category' | 'illustration'>('product');
    const name = (ar ? part.name?.name_ar || part.name?.name_en : part.name?.name_en || part.name?.name_ar)
        || (ar ? 'قطعة غيار' : 'Spare part');
    const detailsUrl = typeof part.id === 'number' && Number.isInteger(part.id) && part.id > 0
        ? (ar ? '/ar' : '') + '/odoo-parts/' + part.id + '?page=' + page : null;
    const code = typeof part.default_code === 'string' && part.default_code.trim() ? part.default_code : null;
    // Some Odoo records contain the SKU only in their bilingual product names.
    const titleCode = (part.name?.name_en || part.name?.name_ar || '').match(/^[^0-9]*([0-9]{3,})/);
    const displayCode = code || (titleCode ? titleCode[1] : null);
    const validPrice = typeof part.list_price === 'number' && Number.isFinite(part.list_price) && part.list_price >= 0;
    const price = validPrice
        ? new Intl.NumberFormat(ar ? 'ar-SA-u-nu-latn' : 'en-SA', { style: 'currency', currency: 'SAR' }).format(part.list_price!)
        : null;
    // Never equate Odoo catalog records with physically available stock.
    const quantity = typeof part.available_qty === 'number'
        && Number.isFinite(part.available_qty) && part.available_qty >= 0 ? part.available_qty : null;
    const stockLabel = quantity !== null
        ? (quantity > 0 ? (ar ? 'المتوفر: ' : 'Available: ') + quantity.toLocaleString(ar ? 'ar-SA-u-nu-latn' : 'en-US')
            : (ar ? 'غير متوفر حاليًا' : 'Out of stock'))
        : part.stock_status === 'in_stock' ? (ar ? 'متوفر' : 'In stock')
            : part.stock_status === 'out_of_stock' ? (ar ? 'غير متوفر حاليًا' : 'Out of stock')
                : (ar ? 'المخزون غير محدد' : 'Stock not provided');
    const stockKnown = quantity !== null || part.stock_status === 'in_stock' || part.stock_status === 'out_of_stock';
    const applications = Array.isArray(part.part_model) ? part.part_model : [];
    const label = (pair?: OdooCardName) => (ar ? pair?.name_ar || pair?.name_en : pair?.name_en || pair?.name_ar) || '';
    const makeAndModel = applications.map(fit => [
        label(fit.manufacturer), label(fit.vehicle_model),
        fit.start_year && fit.end_year ? fit.start_year + '–' + fit.end_year : '',
    ].filter(Boolean).join(' ')).filter(Boolean);
    const uniqueCars = makeAndModel.filter((value, index) => makeAndModel.indexOf(value) === index);
    const productImage = typeof part.image_url === 'string' && part.image_url.startsWith('http')
        ? part.image_url : null;
    const borrowedImage = kind === 'alternative' && typeof fallbackImageUrl === 'string'
        && fallbackImageUrl.startsWith('http') && fallbackImageUrl !== productImage
        ? fallbackImageUrl : null;
    const description = ((part.name?.name_en || '') + ' ' + (part.name?.name_ar || '')).toLowerCase();
    const category = /brake|pad|disc|rotor|فرامل|فحمات|وسادات|هوبات/.test(description) ? 'brakes'
        : /filter|فلتر|فلاتر|تنقية/.test(description) ? 'filters'
        : /headlight|tail ?light|lamp|light|مصباح|لمب|انوار|إضاءة|اضاءة|كشاف/.test(description) ? 'lighting'
        : /shock|suspension|strut|damper|مساعد|مقص|تعليق/.test(description) ? 'suspension'
        : /oil|lubricant|زيت|زيوت|تشحيم/.test(description) ? 'oils'
        : /wheel|tire|tyre|rim|عجل|جنوط|كفر|اطار/.test(description) ? 'wheels'
        : /battery|alternator|electrical|بطارية|دينمو|كهرباء/.test(description) ? 'battery'
        : /radiator|coolant|cooling|رديتر|تبريد|مبرد/.test(description) ? 'cooling'
        : /exhaust|muffler|عادم|شكمان|دبة تلوث/.test(description) ? 'exhaust'
        : /gearbox|transmission|clutch|قير|فتيس|كلتش/.test(description) ? 'transmission'
        : /steering|tie rod|دركسيون|توجيه|مقود/.test(description) ? 'steering'
        : /bumper|door|fender|body|صدام|رفرف|باب|هيكل/.test(description) ? 'body'
        : /belt|timing|سير|سيور/.test(description) ? 'belts'
        : /wiper|مساحة|مساحات/.test(description) ? 'wipers'
        : /spark|plug|bearing|engine|بوجيه|بلية|محرك/.test(description) ? 'engine' : 'general';
    // Reuse the photographs already distributed with this AutoGate repository.
    // These are illustrative category photos, never presented as the actual Odoo SKU.
    const localPhotos: Record<string, string> = {
        brakes: '/images/products/product-2-1.jpg',
        filters: '/images/autogate-parts/ag-air-filter.jpg',
        lighting: '/images/products/product-3-1.jpg',
        suspension: '/images/products/product-20-1.jpg',
        oils: '/images/products/product-6-1.jpg',
        engine: '/images/products/product-7-1.jpg',
        wheels: '/images/products/product-4-1.jpg',
        battery: '/images/autogate-parts/ag-car-battery.jpg',
        cooling: '/images/autogate-parts/ag-engine-parts.jpg',
        exhaust: '/images/products/product-5-1.jpg',
        transmission: '/images/products/product-9-1.jpg',
        steering: '/images/autogate-parts/ag-suspension.jpg',
        body: '/images/products/product-19-1.jpg',
        belts: '/images/products/product-7-1.jpg',
        wipers: '/images/products/product-12-1.jpg',
        general: '/images/autogate-parts/ag-engine-parts.jpg',
    };
    const photoFallback = localPhotos[category];
    const vectorFallback = '/image/' + category + '.svg';
    const source = imageStage === 'product' && productImage ? productImage
        : (imageStage === 'product' || imageStage === 'original') && borrowedImage ? borrowedImage : null;
    const imageSrc = source ? '/api/autogate/image?url=' + encodeURIComponent(source)
        : imageStage === 'illustration' ? vectorFallback : photoFallback;
    const illustrative = !source || source === borrowedImage;
    const advanceImage = () => {
        if (imageStage === 'product' && borrowedImage) setImageStage('original');
        else if (imageStage !== 'illustration') setImageStage(imageStage === 'category' ? 'illustration' : 'category');
    };

    return (
        <article className={'ag-odoo-card' + (featured ? ' ag-odoo-card--featured' : '')}>
            <div className="ag-odoo-card__picture">
                <span className={'ag-odoo-card__tag ag-odoo-card__tag--' + kind}>
                    {kind === 'primary' ? (ar ? 'القطعة المطلوبة' : 'Requested part')
                        : kind === 'alternative' ? (ar ? 'بديل مقترح' : 'Suggested alternative')
                            : (ar ? 'من كتالوج Odoo' : 'Odoo catalog')}
                </span>
                {detailsUrl ? <a href={detailsUrl} aria-label={(ar ? 'عرض تفاصيل ' : 'View details of ') + name}>
                    <img src={imageSrc}
                        alt={illustrative ? (ar ? 'صورة توضيحية لفئة ' + name : 'Illustrative image for ' + name) : name}
                        loading="lazy" onError={advanceImage} />
                </a> : <img src={imageSrc}
                    alt={illustrative ? (ar ? 'صورة توضيحية لفئة ' + name : 'Illustrative image for ' + name) : name}
                    loading="lazy" onError={advanceImage} />}
                {illustrative && <span className="ag-odoo-card__image-note">
                    {ar ? 'صورة توضيحية' : 'Illustrative image'}
                </span>}
            </div>
            <div className="ag-odoo-card__content">
                <h4 className="ag-odoo-card__name">{detailsUrl ? <a href={detailsUrl}>{name}</a> : name}</h4>
                <div className="ag-odoo-card__sku">
                    <span>{ar ? 'رقم القطعة' : 'Part number'}</span>
                    <strong dir="ltr">{displayCode || (ar ? 'غير مسجل' : 'Not provided')}</strong>
                </div>
                <div className="ag-odoo-card__price">
                    {price || <span className="ag-odoo-card__missing">{ar ? 'السعر غير متاح' : 'Price unavailable'}</span>}
                </div>
                <div className="ag-odoo-card__stock" aria-label={ar ? 'حالة المخزون' : 'Stock status'}>
                    <span className={stockKnown
                        ? ((quantity !== null ? quantity > 0 : part.stock_status === 'in_stock') ? 'text-success' : 'text-danger')
                        : 'text-muted'}>{stockLabel}</span>
                </div>
                <div className="ag-odoo-card__vehicles">
                    <div className="ag-odoo-card__detail-title">
                        {ar ? 'السيارات المسجلة في Odoo' : 'Vehicles listed in Odoo'}
                    </div>
                    {uniqueCars.length
                        ? <ul>{uniqueCars.slice(0, 3).map((car, index) => <li key={index}>{car}</li>)}</ul>
                        : <p>{ar ? 'لا توجد بيانات سيارة لهذه القطعة' : 'No vehicle application listed'}</p>}
                    {uniqueCars.length > 3 && <small>{ar ? 'و' : 'and '}{uniqueCars.length - 3}{ar ? ' سيارات أخرى' : ' more'}</small>}
                </div>
                {detailsUrl && <a href={detailsUrl} className="btn btn-primary btn-block mt-3">
                    {ar ? 'عرض تفاصيل القطعة' : 'View part details'}
                </a>}
                {kind === 'alternative' && <p className="ag-odoo-card__note">
                    {ar ? 'مقترح حسب نوع القطعة، ويجب التحقق من ملاءمته للسيارة قبل الشراء.'
                        : 'Suggested by part type. Please verify vehicle fitment before ordering.'}
                </p>}
            </div>
        </article>
    );
}
