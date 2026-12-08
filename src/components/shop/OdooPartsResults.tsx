import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

interface NamePair { name_ar?: string; name_en?: string; }
interface Fitment {
    manufacturer?: NamePair;
    vehicle_model?: NamePair;
    start_year?: number | string;
    end_year?: number | string;
}
interface Part {
    name?: NamePair;
    default_code?: string | false;
    id?: number;
    is_original?: boolean;
    is_alternative?: boolean;
    alternative_to?: string[];
    oem_numbers?: string[];
    list_price?: number;
    part_model?: Fitment[];
    image_url?: string | false;
}
interface PartsResult {
    page: number;
    page_size: number;
    total: number;
    total_pages: number;
    data: Part[];
    search_mode?: 'page' | 'server';
}

const normalized = (value: string) => value.normalize('NFKC').toLowerCase().trim()
    .replace(/[أإآٱ]/g, 'ا').replace(/[ً-ْـ]/g, '').replace(/ى/g, 'ي').replace(/ة/g, 'ه');

interface SearchProps {
    query: string;
    make?: string;
    model?: string;
    year?: string;
    engine?: string;
}
export default function OdooPartsResults({ query, make = '', model = '', year = '', engine = '' }: SearchProps) {
    const router = useRouter();
    const ar = router.locale === 'ar';
    const [page, setPage] = useState(1);
    const [result, setResult] = useState<PartsResult | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => { setPage(1); }, [query, make, model, year, engine]);

    useEffect(() => {
        let active = true;
        const controller = new AbortController();
        setLoading(true);
        setError(false);
        setResult(null);
        fetch('/api/autogate/parts?' + new URLSearchParams({
            page: String(page), query, make, model, year, engine,
        }).toString(), { signal: controller.signal, cache: 'no-store' })
            .then((response) => {
                if (!response.ok) throw new Error('API error');
                return response.json();
            })
            .then((data: PartsResult) => {
                if (active) setResult(data);
            })
            .catch(() => { if (active) setError(true); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; controller.abort(); };
    }, [page, query, make, model, year, engine]);

    const label = (pair?: NamePair) => (ar ? pair?.name_ar || pair?.name_en : pair?.name_en || pair?.name_ar) || '';
    const searchTerms = query.trim().split(/\\s+/).filter(Boolean);
    const requestedCode = searchTerms.find(term => /^(?=.*\\d)[A-Za-z0-9_-]{4,40}$/.test(term)) || '';
    const vehicleWords = searchTerms.filter(term => term !== requestedCode);
    const needle = normalized(requestedCode || query);
    const normalizedVehicleQuery = normalized(vehicleWords.join(' '));
    const vinLike = /^[A-HJ-NPR-Z0-9]{17}$/i.test(query.trim());
    const makeAliases: Record<string, string[]> = {
        bmw: ['bmw'], mg: ['mg'], 'mercedes benz': ['mercedes', 'mercedes-benz'],
        'link & co': ['lynk & co', 'lynk co'],
    };
    const sameName = (pair: NamePair | undefined, selection: string, manufacturer = false) => {
        if (!selection) return true;
        const requested = normalized(selection);
        const equivalents = manufacturer ? [requested, ...(makeAliases[requested] || [])] : [requested];
        return [pair?.name_en, pair?.name_ar].some((name) => !!name && equivalents.some((x) => normalized(name) === x));
    };
    const requestedYear = Number(year);
    const fitsVehicle = (part: Part) => {
        if (!make && !normalizedVehicleQuery) return true;
        return (part.part_model || []).some(fit => {
            const makeMatch = !make || sameName(fit.manufacturer, make, true);
            const modelMatch = !model || sameName(fit.vehicle_model, model);
            const combined = normalized([fit.manufacturer?.name_en, fit.manufacturer?.name_ar,
                fit.vehicle_model?.name_en, fit.vehicle_model?.name_ar].filter(Boolean).join(' '));
            const inlineVehicleMatch = !normalizedVehicleQuery || vehicleWords.every(word =>
                combined.includes(normalized(word)));
            return makeMatch && modelMatch && inlineVehicleMatch && (!year || (
                Number.isInteger(requestedYear) && Number(fit.start_year) <= requestedYear
                && Number(fit.end_year) >= requestedYear
            ));
        });
    };
    const exactPart = (part: Part) => !!requestedCode && (
        normalized(String(part.default_code || '')) === normalized(requestedCode)
        || [part.name?.name_en, part.name?.name_ar].some(name =>
            !!name && normalized(name).includes(normalized(requestedCode)))
    );
    const matches = (result?.data || []).filter((part) => {
        if (result?.search_mode === 'server') return true;
        const fields = [part.default_code || '', part.name?.name_ar || '', part.name?.name_en || ''];
        if (needle && !fields.some((field) => normalized(String(field)).includes(needle))) return false;
        return fitsVehicle(part);
    });
    // A part is shown as the requested original only when its number matches
    // and its vehicle application is recorded by Odoo. OEM authenticity itself
    // must come from the supplier or an explicit backend field.
    const primary = matches.filter(part => exactPart(part) && fitsVehicle(part));
    const remainder = matches.filter(part => !primary.includes(part));
    const verifiedAlternatives = remainder.filter(part => part.is_alternative === true
        && !!requestedCode && Array.isArray(part.alternative_to)
        && part.alternative_to.some(code => normalized(code) === normalized(requestedCode))
        && fitsVehicle(part));
    const otherProducts = remainder.filter(part => !verifiedAlternatives.includes(part));
    const money = (price?: number) => new Intl.NumberFormat(ar ? 'ar-SA' : 'en-SA', {
        style: 'currency',
        currency: 'SAR',
    }).format(Number(price || 0));

    const renderPart = (part: Part, index: number, type: 'primary' | 'alternative' | 'other') => (
        <div className="col-12 col-md-6 col-lg-4 mb-4" key={(part.id || part.default_code || 'part') + '-' + type + '-' + index}>
            <div className="card h-100" style={{ border: type === 'primary' ? '2px solid #e9802f' : undefined }}>
                {type !== 'other' && <div className="px-3 pt-3">
                    <span className={'badge ' + (type === 'primary' ? 'badge-primary' : 'badge-success')}>
                        {type === 'primary'
                            ? (ar ? 'مطابقة لرقم القطعة والسيارة' : 'Part number and vehicle match')
                            : (ar ? 'بديل مرتبط بالقطعة' : 'Linked alternative')}
                    </span>
                </div>}
                {typeof part.image_url === 'string' && !!part.image_url
                    ? <img src={'/api/autogate/image?url=' + encodeURIComponent(part.image_url)}
                        className="card-img-top" alt={label(part.name)} loading="lazy"
                        style={{ height: 180, objectFit: 'contain' }}
                        onError={event => { event.currentTarget.style.display = 'none'; }} />
                    : <div className="text-muted text-center py-4" role="img" aria-label={ar ? 'لا توجد صورة' : 'No image'}
                        style={{ minHeight: 100 }}>{ar ? 'الصورة غير متاحة' : 'Image unavailable'}</div>}
                <div className="card-body">
                    <h5 className="card-title">{label(part.name) || (ar ? 'قطعة بدون اسم' : 'Unnamed part')}</h5>
                    <p className="mb-2">{ar ? 'رقم القطعة: ' : 'Part number: '}{part.default_code || '—'}</p>
                    {typeof part.list_price === 'number' && Number.isFinite(part.list_price)
                        ? <strong>{money(part.list_price)}</strong>
                        : <span className="text-muted">{ar ? 'السعر غير متاح' : 'Price unavailable'}</span>}
                    <div className="mt-2">
                        <small>{ar ? 'السيارات المسجلة: ' : 'Listed vehicle applications: '}</small>
                        {(part.part_model || []).map((fit, j) => <div key={j} className="small text-muted">
                            {[label(fit.manufacturer), label(fit.vehicle_model),
                                fit.start_year && fit.end_year ? fit.start_year + '–' + fit.end_year : '']
                                .filter(Boolean).join(' ')}
                        </div>)}
                    </div>
                    {type === 'primary' && <p className="small text-muted mt-2 mb-0">
                        {part.is_original === true
                            ? (ar ? 'مصنفة كقطعة أصلية حسب بيانات Odoo' : 'Classified as genuine by Odoo')
                            : (ar ? 'يلزم تأكيد حالة OEM من المورد' : 'OEM authenticity must be verified with the supplier')}
                    </p>}
                </div>
            </div>
        </div>
    );

    return (
        <div className="container py-4" dir={ar ? 'rtl' : 'ltr'}>
            <h2>{ar ? 'نتائج البحث من كتالوج AutoGate' : 'AutoGate catalog search results'}</h2>
            <p className="text-muted">
                {ar ? 'معايير البحث: ' : 'Search criteria: '}
                <strong>{[query, make, model, year, engine].filter(Boolean).join(' / ')}</strong>
            </p>
            {result?.search_mode !== 'server' && <p className="alert alert-info" role="status">
                {ar
                    ? 'نتائج الصفحة الحالية فقط من Odoo وليست كل النتائج المطابقة. يلزم API بحث شامل لتصفية جميع المنتجات.'
                    : 'Matches are limited to the current Odoo page, not all matching products. Global backend search is required.'}
            </p>}
            {vinLike && <p className="alert alert-warning" role="status">
                {ar ? 'بحث VIN يحتاج خدمة فك رقم الهيكل وربط المركبة بالقطع من Odoo. لا يمكن تأكيد نتائج VIN من API المنتجات الحالي.'
                    : 'VIN requires a vehicle decoding and fitment API. The current parts endpoint cannot verify VIN matches.'}
            </p>}
            {!!engine && result?.search_mode !== 'server' && (
                <p className="alert alert-warning" role="status">
                    {ar
                        ? 'بيانات API الحالية لا تحتوي على حقل المحرك، لذلك لا يمكن تأكيد التوافق مع المحرك المختار.'
                        : 'The current API response has no engine field, so compatibility with the selected engine cannot be confirmed.'}
                </p>
            )}
            {loading && <p role="status">{ar ? 'جارٍ تحميل القطع من الباك إند...' : 'Loading products from backend...'}</p>}
            {error && <p role="alert" className="alert alert-danger">
                {ar ? 'تعذر الاتصال بخدمة قطع الغيار. يرجى المحاولة لاحقًا.' : 'Parts service is unavailable. Please try again later.'}
            </p>}
            {!loading && !error && result && (
                <React.Fragment>
                    <p>{result.search_mode === 'server'
                        ? (ar ? 'إجمالي النتائج المطابقة: ' : 'Total matching results: ')
                        : (ar ? 'القطع المطابقة في الصفحة الحالية: ' : 'Matches on this page: ')}
                        {result.search_mode === 'server' ? result.total : matches.length}
                        {result.search_mode !== 'server' && <> {' · '}{ar ? 'إجمالي القطع في الكتالوج: ' : 'Total catalog records: '}{result.total}</>}
                    </p>
                    {matches.length === 0 && <p>{ar ? 'لا توجد نتائج مطابقة في الصفحة الحالية.' : 'No matches on this page.'}</p>}
                    {requestedCode && (make || normalizedVehicleQuery || model) && <div className="alert alert-light border mb-4">
                        <strong>{ar ? 'ترتيب البحث: القطعة المطلوبة أولاً، ثم البدائل' : 'Search order: requested part first, then alternatives'}</strong>
                        <div className="small text-muted mt-1">{ar
                            ? 'اسم السيارة ورقم القطعة يحددان القطعة المطلوبة؛ إثبات أنها أصلية OEM أو أن البديل متوافق يتطلب تأكيد بيانات Odoo والمورد.'
                            : 'Vehicle and part number identify the requested part; genuine OEM status and alternative compatibility require Odoo/supplier verification.'}</div>
                    </div>}
                    {primary.length > 0 && <section aria-label={ar ? 'القطعة المطلوبة' : 'Requested part'} className="mb-4">
                        <h3 className="mb-3">{ar ? 'القطعة المطلوبة لسيارتك' : 'Requested part for your vehicle'}</h3>
                        <div className="row">{primary.map((part, i) => renderPart(part, i, 'primary'))}</div>
                    </section>}
                    {verifiedAlternatives.length > 0 && <section aria-label={ar ? 'البدائل المتوافقة' : 'Verified alternatives'} className="mb-4">
                        <h3>{ar ? 'بدائل متوافقة مسجلة في Odoo' : 'Odoo-linked compatible alternatives'}</h3>
                        <div className="row">{verifiedAlternatives.map((part, i) => renderPart(part, i, 'alternative'))}</div>
                    </section>}
                    {otherProducts.length > 0 && <section aria-label={ar ? 'منتجات أخرى' : 'Other products'} className="mb-4">
                        <h3>{requestedCode && (make || model || normalizedVehicleQuery)
                            ? (ar ? 'نتائج أخرى — لم يتم تأكيد أنها بدائل' : 'Other results — not verified as alternatives')
                            : (ar ? 'منتجات Odoo' : 'Odoo products')}</h3>
                        <div className="row">{otherProducts.map((part, i) => renderPart(part, i, 'other'))}</div>
                    </section>}
                    <div className="d-flex align-items-center justify-content-center my-4" style={{ gap: 16 }}>
                        <button type="button" className="btn btn-secondary"
                            disabled={page <= 1} onClick={() => setPage(page - 1)}>
                            {ar ? 'السابق' : 'Previous'}
                        </button>
                        <span>{ar ? 'صفحة' : 'Page'} {result.page} / {result.total_pages}</span>
                        <button type="button" className="btn btn-primary"
                            disabled={page >= result.total_pages} onClick={() => setPage(page + 1)}>
                            {ar ? 'التالي' : 'Next'}
                        </button>
                    </div>
                </React.Fragment>
            )}
        </div>
    );
}
