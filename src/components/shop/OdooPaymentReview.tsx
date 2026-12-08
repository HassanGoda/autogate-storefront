import React, { useEffect, useMemo, useState } from 'react';
import OdooOrderReadiness from '~/components/shop/OdooOrderReadiness';
import { OdooCheckoutDraft, odooBasketFingerprint, validateOdooAddress } from '~/services/commerce/odooCheckoutDraft';
import { OdooBasketItem } from '~/services/commerce/odooCart';
import {
    clearOdooPaymentDraft, emptyOdooPaymentDraft, isSaudiPaymentMethod,
    OdooPaymentDraft, readOdooPaymentDraft, SAUDI_PAYMENT_METHODS,
    saveOdooPaymentDraft, stage5ReviewSignature,
} from '~/services/commerce/odooPaymentDraft';

type Props = {
    ar: boolean;
    draft: OdooCheckoutDraft;
    items: OdooBasketItem[];
    loaded: boolean;
};
export default function OdooPaymentReview({ ar, draft, items, loaded }: Props) {
    const [payment, setPayment] = useState<OdooPaymentDraft>({ ...emptyOdooPaymentDraft });
    const [message, setMessage] = useState('');
    const [initialized, setInitialized] = useState(false);
    useEffect(() => {
        setPayment(readOdooPaymentDraft());
        setInitialized(true);
    }, []);

    const basket = useMemo(() => odooBasketFingerprint(items), [items]);
    const stage4Ready = loaded && items.length > 0 && draft.reviewed && draft.fingerprint === basket
        && validateOdooAddress(draft).length === 0;
    const signature = useMemo(() => stage5ReviewSignature(basket, draft), [basket, draft]);
    const preferenceValid = stage4Ready && initialized && payment.reviewed
        && isSaudiPaymentMethod(payment.method) && payment.reviewSignature === signature;
    const saveReview = () => {
        if (!stage4Ready) {
            setMessage(ar ? 'يجب مراجعة العنوان وطريقة التسليم في المرحلة الرابعة أولًا.'
                : 'Review the delivery address and fulfillment method in Stage 4 first.');
            return;
        }
        if (!isSaudiPaymentMethod(payment.method)) {
            setMessage(ar ? 'اختر وسيلة دفع إلكترونية قبل حفظ المراجعة.' : 'Select an online payment method first.');
            return;
        }
        const next: OdooPaymentDraft = { method: payment.method, reviewed: true, reviewSignature: signature };
        if (saveOdooPaymentDraft(next)) {
            setPayment(next);
            setMessage(ar ? 'تم حفظ اختيار وسيلة الدفع لهذه الجلسة فقط، دون إرسال بيانات دفع أو تحصيل أي مبلغ.'
                : 'Payment method preference saved for this browser session only. No payment data was sent and nothing was charged.');
        } else setMessage(ar ? 'تعذر حفظ اختيار الدفع في المتصفح.' : 'Could not save payment preference.');
    };
    const reset = () => {
        if (clearOdooPaymentDraft()) {
            setPayment({ ...emptyOdooPaymentDraft });
            setMessage(ar ? 'تم مسح اختيار وسيلة الدفع.' : 'Payment method preference cleared.');
        }
    };
    return <section className="card mb-4" aria-label={ar ? 'المرحلة الخامسة اختيار وسيلة الدفع' : 'Stage 5 payment method'}>
        <div className="card-body">
            <h2 className="h4">{ar ? 'المرحلة الخامسة: اختيار وسيلة الدفع' : 'Stage 5: Choose payment method'}</h2>
            <p className="alert alert-warning" role="note">
                {ar
                    ? 'هذه مرحلة اختيار الوسيلة فقط وليست صفحة دفع حقيقية. لا تدخل رقم بطاقة أو رمز CVV أو OTP هنا. لا يوجد خصم مالي، أو رابط دفع، أو أمر بيع Odoo.'
                    : 'Method selection only — not a live payment page. Never enter card numbers, CVV or OTP here. No money is charged, no payment link is issued and no Odoo order is created.'}
            </p>
            {!stage4Ready && <div className="alert alert-info" role="status">
                {ar ? 'يجب إتمام مراجعة عنوان العميل والتسليم في المرحلة الرابعة قبل اختيار الدفع.'
                    : 'Complete Stage 4 address and delivery review before choosing payment.'}
            </div>}
            <div className="row">
                <div className="col-12 col-md-7">
                    <h3 className="h6">{ar ? 'الطرق الإلكترونية المتاحة للاختيار المبدئي' : 'Online methods available for preliminary selection'}</h3>
                    <fieldset disabled={!stage4Ready} style={{ border: 0, padding: 0, minWidth: 0 }}>
                        <legend className="sr-only">{ar ? 'وسيلة الدفع' : 'Payment method'}</legend>
                        {SAUDI_PAYMENT_METHODS.map(method => <div className="form-check mb-3" key={method.value}>
                            <input type="radio" id={'ag-payment-' + method.value} className="form-check-input"
                                name="ag-stage5-payment" checked={payment.method === method.value}
                                onChange={() => { setPayment({ ...emptyOdooPaymentDraft, method: method.value }); setMessage(''); }} />
                            <label className="form-check-label" htmlFor={'ag-payment-' + method.value}>
                                {ar ? method.ar : method.en}
                            </label>
                        </div>)}
                    </fieldset>
                    <div className="small text-muted mb-3">{ar
                        ? 'بوابة Geidea مرشحة للربط في السعودية. تفعيل كل وسيلة، بما فيها Apple Pay، يعتمد على إعدادات حساب التاجر والعقد التقني؛ ولا تتوفر الآن صفحة دفع فعلية.'
                        : 'Geidea is the intended Saudi gateway. Activation of each method, including Apple Pay, depends on merchant settings and approved integration. No live checkout is connected yet.'}</div>
                    <div className="d-flex flex-wrap" style={{ gap: 10 }}>
                        <button type="button" disabled={!stage4Ready || !isSaudiPaymentMethod(payment.method)}
                            className="btn btn-primary" onClick={saveReview}>
                            {ar ? 'حفظ مراجعة وسيلة الدفع' : 'Save payment-method review'}
                        </button>
                        <button type="button" className="btn btn-outline-secondary" onClick={reset}>
                            {ar ? 'مسح اختيار الدفع' : 'Clear payment preference'}
                        </button>
                    </div>
                    {message && <p role="status" className="alert alert-light mt-3">{message}</p>}
                    {preferenceValid && <p role="status" className="text-success mt-3">
                        {ar ? 'تمت مراجعة وسيلة الدفع محليًا. لم يحدث أي دفع.' : 'Payment preference reviewed locally. No payment occurred.'}
                    </p>}
                    {initialized && payment.reviewed && !preferenceValid && <p role="status" className="alert alert-warning mt-3">
                        {ar ? 'تغيرت السلة أو العنوان أو التسليم؛ أعد مراجعة وسيلة الدفع بعد اعتماد المرحلة الرابعة.'
                            : 'The basket, address or delivery changed. Review the payment choice again after Stage 4 approval.'}
                    </p>}
                </div>
                <div className="col-12 col-md-5">
                    <div className="border rounded p-3">
                        <h3 className="h6">{ar ? 'سياسة الدفع والرسوم' : 'Payment policy and totals'}</h3>
                        <p className="small">{ar
                            ? 'تتم جميع عمليات الشراء وإنشاء الطلب والدفع إلكترونيًا عبر متجر AutoGate فقط، والسداد مقدمًا بالكامل (100%). الفروع للاستلام بعد اعتماد الطلب المدفوع إلكترونيًا وليست للبيع أو تحصيل النقد. لا دفع عند الاستلام ولا دفعات جزئية. لن يطلب السداد قبل تحديد السعر النهائي والضريبة والتوصيل والتأكد من المخزون.'
                            : 'All purchases, orders and payments take place online through AutoGate only, with 100% advance electronic payment. Branches are collection points for verified prepaid orders, not in-person sales or cash collection. No cash on delivery or partial payments. No charge is requested until final pricing, tax, delivery and stock are confirmed.'}</p>
                        <p className="small mb-2">{ar ? 'بوابة الدفع: Geidea (بانتظار الربط)' : 'Gateway: Geidea (integration pending)'}</p>
                        <p className="small mb-2">{ar ? 'رسوم التسليم: غير معتمدة' : 'Delivery charge: not quoted'}</p>
                        <p className="small mb-2">{ar ? 'الضريبة: بانتظار سياسة Odoo' : 'Tax: pending Odoo configuration'}</p>
                        <p className="font-weight-bold">{ar ? 'المبلغ النهائي المطلوب دفعه: غير متاح بعد' : 'Final amount payable: not yet available'}</p>
                        <button type="button" className="btn btn-primary btn-block" disabled>
                            {ar ? 'الدفع وتأكيد الطلب — غير مفعل' : 'Pay and place order — disabled'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
        <div className="px-3 pb-3"><OdooOrderReadiness ar={ar} items={items} delivery={draft} payment={payment} /></div>
    </section>;
}
