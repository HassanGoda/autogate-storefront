import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { addOdooReview } from '~/services/commerce/odooReview';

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
    const [reviewMessage, setReviewMessage] = useState('');

    useEffect(() => { setPage(1); }, [query, make, model, year, engine]);

    useEffect(() => {
        let active = true;
        const controller = new AbortController();
        setLoading(true);
        setError(false);
        setResult(null);
        fetch('/api/autogate/parts?page=' + page, { signal: controller.signal })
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
    const needle = normalized(query);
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
    const matches = (result?.data || []).filter((part) => {
        const fields = [part.default_code || '', part.name?.name_ar || '', part.name?.name_en || ''];
        if (needle && !fields.some((field) => normalized(String(field)).includes(needle))) return false;
        if (!make) return true;
        return (part.part_model || []).some((fit) => (
            sameName(fit.manufacturer, make, true)
            && sameName(fit.vehicle_model, model)
            && (!year || (
                Number.isInteger(requestedYear)
                && Number.isInteger(Number(fit.start_year))
                && Number.isInteger(Number(fit.end_year))
                && Number(fit.start_year) >= 1900
                && Number(fit.end_year) <= 2200
                && Number(fit.start_year) <= requestedYear
                && Number(fit.end_year) >= requestedYear
            ))
        ));
    });
    const money = (price?: number) => new Intl.NumberFormat(ar ? 'ar-SA' : 'en-SA', {
        style: 'currency',
        currency: 'SAR',
    }).format(Number(price || 0));

    return (
        <div className="container py-4" dir={ar ? 'rtl' : 'ltr'}>
            <h2>{ar ? 'نتائج البحث من مخزون AutoGate' : 'AutoGate backend search results'}</h2>
            <div className="alert alert-info">
                <strong>{ar ? 'جرّب رحلة شراء كاملة دون دفع فعلي:' : 'Try a full checkout journey without a real payment:'}</strong>
                {' '}
                <a href="/cart?demo=audi-brakes" className="btn btn-sm btn-primary">
                    {ar ? 'تجربة شراء فرامل Audi A8 حتى التسليم' : 'Demo Audi A8 brake purchase to delivery'}
                </a>
            </div>
            <p className="text-muted">
                {ar ? 'معايير البحث: ' : 'Search criteria: '}
                <strong>{[query, make, model, year, engine].filter(Boolean).join(' / ')}</strong>
            </p>
            <p className="alert alert-info" role="status">
                {ar
                    ? 'يبحث النظام حاليًا ضمن منتجات الصفحة المحمّلة من Odoo فقط. ابحث في الصفحات التالية للمزيد من النتائج؛ البحث الشامل يحتاج دعم التصفية في API.'
                    : 'Search currently matches products on the loaded Odoo page only. Check subsequent pages for more matches; full-catalog search needs backend filtering.'}
            </p>
            {!!engine && (
                <p className="alert alert-warning" role="status">
                    {ar
                        ? 'بيانات API الحالية لا تحتوي على حقل المحرك، لذلك لا يمكن تأكيد التوافق مع المحرك المختار.'
                        : 'The current API response has no engine field, so compatibility with the selected engine cannot be confirmed.'}
                </p>
            )}
            {reviewMessage && <p className="alert alert-secondary" role="status">{reviewMessage}</p>}
            {loading && <p role="status">{ar ? 'جارٍ تحميل القطع من الباك إند...' : 'Loading products from backend...'}</p>}
            {error && <p role="alert" className="alert alert-danger">
                {ar ? 'تعذر الاتصال بخدمة قطع الغيار. يرجى المحاولة لاحقًا.' : 'Parts service is unavailable. Please try again later.'}
            </p>}
            {!loading && !error && result && (
                <React.Fragment>
                    <p>{ar ? 'نتائج مطابقة في هذه الصفحة: ' : 'Matches on this page: '}{matches.length}
                        {' · '}{ar ? 'إجمالي المنتجات المسجلة: ' : 'Reported total products: '}{result.total}
                    </p>
                    {matches.length === 0 && <p>{ar ? 'لا توجد نتائج مطابقة في الصفحة الحالية.' : 'No matches on this page.'}</p>}
                    <div className="row">
                        {matches.map((part, i) => (
                            <div className="col-12 col-md-6 col-lg-4 mb-4" key={(part.default_code || 'part') + '-' + i}>
                                <div className="card h-100">
                                    {part.image_url && (
                                        <img src={'/api/autogate/image?url=' + encodeURIComponent(part.image_url)} className="card-img-top"
                                            alt={label(part.name)} style={{ height: 180, objectFit: 'contain' }} />
                                    )}
                                    <div className="card-body">
                                        <h5 className="card-title">{label(part.name)}</h5>
                                        <p className="mb-2">{ar ? 'رقم القطعة: ' : 'Part number: '}{part.default_code || '—'}</p>
                                        <strong>{money(part.list_price)}</strong>
                                        <div className="my-2">
                                            <button type="button" className="btn btn-primary btn-sm"
                                                disabled={!part.default_code || !Number.isFinite(part.list_price) || Number(part.list_price) < 0}
                                                onClick={() => {
                                                    const ok = addOdooReview({
                                                        partNumber: String(part.default_code),
                                                        nameAr: part.name?.name_ar || '',
                                                        nameEn: part.name?.name_en || '',
                                                        indicativePrice: Number(part.list_price),
                                                    });
                                                    setReviewMessage(ok
                                                        ? (ar ? 'أُضيفت القطعة إلى قائمة المراجعة، دون حجز مخزون.' : 'Part added to review list; no stock reserved.')
                                                        : (ar ? 'تعذر إضافة القطعة؛ تحقق من مرجعها أو حد القائمة.' : 'Could not add part; check its reference or list limit.'));
                                                }}>
                                                {ar ? 'إضافة لقائمة المراجعة' : 'Add to review list'}
                                            </button>
                                            {' '}
                                            <button type="button" className="btn btn-secondary btn-sm"
                                                onClick={() => router.push('/cart')}>
                                                {ar ? 'مراجعة القطع' : 'Review parts'}
                                            </button>
                                        </div>
                                        {!part.default_code && <p className="small text-muted">
                                            {ar ? 'لا يوجد رقم مرجعي للقطعة؛ لا يمكن إضافتها.' : 'No part reference available; cannot add.'}
                                        </p>}
                                        <p className="small text-muted">{ar
                                            ? 'السعر استرشادي، لم يتم التحقق من المخزون.'
                                            : 'Indicative price; stock not yet verified.'}</p>
                                        <div className="mt-2">
                                            <small>{ar ? 'السيارات المسجلة: ' : 'Listed vehicle applications: '}</small>
                                            {(part.part_model || []).map((fit, j) => (
                                                <div key={j} className="small text-muted">
                                                    {[label(fit.manufacturer), label(fit.vehicle_model),
                                                        fit.start_year && fit.end_year
                                                            ? fit.start_year + '–' + fit.end_year : ''].filter(Boolean).join(' ')}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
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
