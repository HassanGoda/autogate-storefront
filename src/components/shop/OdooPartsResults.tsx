import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import OdooPartCard from '~/components/shop/OdooPartCard';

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
    available_qty?: number | null;
    stock_status?: 'in_stock' | 'out_of_stock' | 'unknown';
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
    const searchTerms = query.trim().split(/\s+/).filter(Boolean);
    const requestedCode = searchTerms.find(term => /^(?:[0-9]{1,40}|(?=.*[0-9])[A-Za-z0-9_-]{4,40})$/.test(term)) || '';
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
    // Treat numeric SKU leading-zero variants as equivalent for lookup only:
    // "000212" matches stored "0000212". Preserve the original Odoo SKU on cards.
    const skuKey = (value: string) => {
        const text = normalized(value);
        // Ignore any number of leading zeroes only when the entire SKU is numeric.
        // Preserve alphanumeric SKUs (AB00212 !== AB212) and displayed Odoo codes.
        return /^[0-9]+$/.test(text) ? text.replace(/^0+(?=[0-9])/, '') : text;
    };
    const exactPart = (part: Part) => {
        if (!requestedCode) return false;
        const requested = skuKey(requestedCode);
        if (part.default_code && skuKey(String(part.default_code)) === requested) return true;
        const labels = [part.name?.name_en, part.name?.name_ar].filter((x): x is string => !!x);
        return labels.some(name => {
            // A numeric part number in Odoo is often embedded in its name,
            // such as "0000212 [REAR BRAKE PADS]".
            const tokens = name.match(/[A-Za-z0-9_-]+/g) || [];
            return tokens.some(token => skuKey(token) === requested);
        });
    };
    const byVehicle = (result?.data || []).filter(part => fitsVehicle(part));
    // Stage-two merchandising: the searched SKU is first; remaining returned
    // similar products are displayed directly below as alternatives.
    // Do not require Odoo alternative_to/is_alternative flags.
    const primary = requestedCode
        ? byVehicle.filter(exactPart)
        : [];
    // Product titles contain bracketed numeric SKUs. Strip them so a shared
    // part family (e.g. BRAKE PADS) can be recognized without extra API fields.
    const familyWords = (part: Part) => normalized(part.name?.name_en || part.name?.name_ar || '')
        .replace(/[\[\]]/g, ' ')
        .replace(/[0-9_-]+/g, ' ')
        .split(/\s+/)
        .filter(word => word.length >= 3 && !['rear', 'front', 'left', 'right', 'the', 'for'].includes(word));
    const sourceFamily = primary.length ? familyWords(primary[0]) : [];
    const sameFamily = (part: Part) => sourceFamily.length >= 2
        && sourceFamily.filter(word => familyWords(part).includes(word)).length >= 2;
    const alternatives = requestedCode && primary.length
        ? (result?.data || []).filter(part => !primary.includes(part)
            && (sameFamily(part) || (fitsVehicle(part) && !!part.part_model?.length
                && Array.isArray(part.alternative_to)
                && part.alternative_to.some(code => normalized(code) === normalized(requestedCode)))))
        : [];
    const matches = requestedCode
        ? [...primary, ...alternatives]
        : (result?.data || []).filter(part => {
            if (result?.search_mode === 'server') return true;
            const fields = [part.default_code || '', part.name?.name_ar || '', part.name?.name_en || ''];
            return (!needle || fields.some(field => normalized(String(field)).includes(needle)))
                && fitsVehicle(part);
        });
    const otherProducts = requestedCode ? [] : matches;
    const isUnfiltered = !query.trim() && !make.trim() && !model.trim() && !year.trim() && !engine.trim();
    const knownStocks = matches.filter(part => typeof part.available_qty === 'number'
        && Number.isFinite(part.available_qty) && part.available_qty >= 0);
    const availableProductsOnPage = knownStocks.filter(part => Number(part.available_qty) > 0).length;
    const quantityOnPage = knownStocks.reduce((sum, part) => sum + Number(part.available_qty), 0);
    const allStocksReported = matches.length > 0 && knownStocks.length === matches.length;

    const primaryImageUrl = primary.find(part => typeof part.image_url === 'string' && part.image_url.startsWith('http'))?.image_url || null;
    const renderPart = (part: Part, index: number, type: 'primary' | 'alternative' | 'other') => (
        <div className="col-12 col-md-6 col-lg-4 mb-4"
            key={(part.id || part.default_code || 'part') + '-' + type + '-' + index}>
            <OdooPartCard part={part} kind={type} ar={ar} featured={type === 'primary'}
                fallbackImageUrl={typeof primaryImageUrl === 'string' ? primaryImageUrl : null} page={page} />
        </div>
    );

    return (
        <div className="container py-4" dir={ar ? 'rtl' : 'ltr'}>
            <h2>{isUnfiltered ? (ar ? 'جميع قطع الغيار في AutoGate' : 'All AutoGate spare parts') : (ar ? 'نتائج البحث من كتالوج AutoGate' : 'AutoGate catalog search results')}</h2>
            {!isUnfiltered && <p className="text-muted">
                {ar ? 'معايير البحث: ' : 'Search criteria: '}
                <strong>{[query, make, model, year, engine].filter(Boolean).join(' / ')}</strong>
            </p>}
            {!isUnfiltered && result?.search_mode !== 'server' && <p className="alert alert-info" role="status">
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
                    <div className="row mb-3">
                        <div className="col-12 col-md-4 mb-2"><div className="border rounded p-3 h-100">
                            <div className="text-muted small">{result.search_mode === 'server' && !isUnfiltered
                                ? (ar ? 'إجمالي المنتجات المطابقة' : 'Matching products')
                                : (ar ? 'إجمالي منتجات الكتالوج' : 'Catalog products')}</div>
                            <strong className="h4 mb-0 d-block">{Number(result.total).toLocaleString(ar ? 'ar-SA-u-nu-latn' : 'en-US')}</strong>
                        </div></div>
                        <div className="col-12 col-md-4 mb-2"><div className="border rounded p-3 h-100">
                            <div className="text-muted small">{isUnfiltered
                                ? (ar ? 'المنتجات المعروضة بهذه الصفحة' : 'Products on this page')
                                : (ar ? 'المنتجات المطابقة بهذه الصفحة' : 'Matches on this page')}</div>
                            <strong className="h4 mb-0 d-block">{matches.length.toLocaleString(ar ? 'ar-SA-u-nu-latn' : 'en-US')}</strong>
                        </div></div>
                        <div className="col-12 col-md-4 mb-2"><div className="border rounded p-3 h-100">
                            <div className="text-muted small">{ar ? 'المخزون المتوفر لهذه الصفحة' : 'Available stock on this page'}</div>
                            <strong className="h4 mb-0 d-block">{allStocksReported
                                ? quantityOnPage.toLocaleString(ar ? 'ar-SA-u-nu-latn' : 'en-US')
                                : (ar ? 'لم يرسل Odoo الكميات' : 'Quantity not supplied')}</strong>
                            {allStocksReported && <div className="small text-muted">
                                {ar ? 'منتجات لها مخزون: ' : 'Products in stock: '}
                                {availableProductsOnPage.toLocaleString(ar ? 'ar-SA-u-nu-latn' : 'en-US')}
                            </div>}
                        </div></div>
                    </div>
                    {isUnfiltered && <p className="text-muted small">{ar
                        ? 'تُعرض منتجات Odoo على صفحات؛ العدد الكلي ليس مجموع وحدات المخزون.'
                        : 'Odoo products are paginated; catalog product count is not stock unit quantity.'}</p>}
                    {matches.length === 0 && <p>{ar ? 'لا توجد نتائج مطابقة في الصفحة الحالية.' : 'No matches on this page.'}</p>}
                    {requestedCode && <div className="alert alert-light border mb-4">
                        <strong>{ar ? 'القطعة الأصلية المطلوبة أولًا، ثم البدائل' : 'Requested original part first, then alternatives'}</strong>
                        <div className="small text-muted mt-1">{ar
                            ? 'ترتيب حسب رقم القطعة ووصفها في نتائج Odoo المتاحة؛ البدائل مقترحة وليست ضمانًا للتوافق.'
                            : 'Ordered by the requested part number and Odoo item descriptions; alternatives are suggestions, not a fitment guarantee.'}</div>
                    </div>}
                    {primary.length > 0 && <section aria-label={ar ? 'القطعة الأصلية المطلوبة' : 'Requested original part'} className="mb-4">
                        <h3 className="mb-3">{ar ? 'القطعة الأصلية المطلوبة' : 'Requested original part'}</h3>
                        <div className="row">{primary.map((part, i) => renderPart(part, i, 'primary'))}</div>
                    </section>}
                    {requestedCode && primary.length === 0 && <p className="alert alert-secondary" role="status">
                        {result.search_mode === 'server'
                            ? (ar ? 'لم تظهر القطعة المطلوبة في نتائج البحث الحالية.' : 'The requested part was not found in these search results.')
                            : (ar ? 'لم تظهر القطعة المطلوبة ضمن بيانات Odoo المحمّلة. يلزم بحث شامل من Odoo للوصول إلى جميع القطع.'
                                : 'The requested part was not found in the loaded Odoo data. Full backend search is required.')}
                    </p>}
                    {requestedCode && <section aria-label={ar ? 'البدائل' : 'Alternatives'} className="mb-4">
                        <h3 className="mb-3">{ar ? 'البدائل' : 'Alternatives'}</h3>
                        {alternatives.length
                            ? <div className="row">{alternatives.map((part, i) => renderPart(part, i, 'alternative'))}</div>
                            : <p className="text-muted">{ar ? 'لا توجد بدائل ظاهرة في الصفحة الحالية.' : 'No alternatives on the current results page.'}</p>}
                    </section>}
                    {otherProducts.length > 0 && <section aria-label={ar ? 'المنتجات' : 'Products'} className="mb-4">
                        <div className="row">{otherProducts.map((part, i) => renderPart(part, i, 'other'))}</div>
                    </section>}
                    {(isUnfiltered || result.search_mode === 'server') && <div className="d-flex align-items-center justify-content-center my-4" style={{ gap: 16 }}>
                        <button type="button" className="btn btn-secondary"
                            disabled={page <= 1} onClick={() => setPage(page - 1)}>
                            {ar ? 'السابق' : 'Previous'}
                        </button>
                        <span>{ar ? 'صفحة' : 'Page'} {result.page} / {result.total_pages}</span>
                        <button type="button" className="btn btn-primary"
                            disabled={page >= result.total_pages} onClick={() => setPage(page + 1)}>
                            {ar ? 'التالي' : 'Next'}
                        </button>
                    </div>}
                </React.Fragment>
            )}
        </div>
    );
}
