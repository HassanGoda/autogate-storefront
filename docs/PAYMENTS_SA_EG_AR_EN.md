# AutoGate Saudi Arabia + Egypt Payment Markets / أسواق الدفع السعودية ومصر

## Business rule / القاعدة
Selecting a **market** determines the required transaction currency and local payment suggestions:
- Saudi Arabia (SA) → **SAR** → mada, Visa, Mastercard, Apple Pay, STC Pay (only methods activated for the merchant).
- Egypt (EG) → **EGP** → Meeza, Visa, Mastercard, Egyptian mobile wallets and optionally Fawry (only methods activated for the merchant).

Country selection is not a free currency toggle. Currency must agree with the **real order, merchant-of-record, taxes, shipping and acquiring/settlement configuration**.

## Implemented frontend / ما نُفذ
- Market selector for SA/EG in Odoo review cart and checkout UI.
- Session-only market preference, no personal data; persistence for current browser tab.
- Bilingual candidate payment methods, with truthful **not activated** labels.
- When Egypt is selected, hide the existing SAR-denominated indicative subtotal and legacy checkout totals; **do not invent FX rates or EGP prices**.
- Fake orders and payment submission remain disabled.
- Existing RedParts menu, page structure and Arabic/English language selection unchanged.

## Merchant onboarding options / الخيارات التجارية
**Option A: local merchants in both markets** — Saudi entity/account/settlement in SAR, Egyptian entity/account/settlement in EGP, separated fiscal positions and Odoo companies/journals where legally appropriate.

**Option B: cross-border merchant** — Saudi company may serve Egyptian customers only after its acquiring provider confirms charging EGP, settlement, legal invoicing, Egyptian customer imports, returns and fulfillment. A customer choosing EGP alone does not establish eligibility for Egyptian local payment schemes.

Potential partners for evaluation (not contracted):
- Geidea: docs indicate merchant services in KSA and Egypt, with mada and Meeza according to market: https://docs.geidea.net/docs/troubleshooting-faqs
- Paymob: Saudi and Egypt services and differing methods: https://developers.paymob.com/paymob-docs/developers/quicklink-apis/overview
- Amazon Payment Services: mada KSA vs Meeza Egypt: https://paymentservices.amazon.com/docs/payment-methods/payment-methods-support

Never assume one merchant account, API key, checkout URL or settlement agreement covers both countries.

## Required backend contracts / متطلبات Odoo
- `market: SA|EG`, `currency: SAR|EGP` and `company_id`/merchant routing selected server-side from verified customer address.
- Authoritative `price_unit` and tax policy per market/pricelist/fiscal position (EGP price from Odoo, **not frontend multiplication**).
- Availability by sale warehouse and destination, shipping quote to Saudi or Egypt, duties/import considerations if cross-border.
- Payment method availability queried per market, currency and enabled provider **from the backend** before presenting a live payment button.
- Server creates Odoo `sale.order` and payment session; signed webhook / reconciliation / refund as described in issue #11.
- Server rejects user-tampered mismatches e.g. EGP+SA destination unless an explicit verified policy allows that.
- Maintain separate B2C and B2B pricelists if required.

## QA checklist / الاختبارات
1. SA selected → SAR shown, Saudi payment candidates displayed; no charge possible.
2. EG selected → EGP requirement shown, Egyptian candidates displayed; no fabricated converted price.
3. Switch EG→SA → SAR indicative subtotal displayed again; selected products and quantities retained.
4. Checkout address country stays in sync when using the market selector; totals for Egypt hidden.
5. Arabic and English visible labels, accessibility, browser refresh in same session.
6. No synthetic orders generated on checkout submit; unverified financial data not exposed.
7. Production payments stay OFF until sandbox tests, legal approvals and provider contracts are complete.

## UI additions — 2026-12-05 / إضافات الواجهة
**Payment methods shown as candidates, not live processors:**
- Saudi Arabia: mada, Visa, Mastercard, Apple Pay, STC Pay, Tabby and Tamara.
- Egypt: Meeza, Visa, Mastercard, Vodafone Cash, Orange Cash, e& money, WE Pay, Fawry reference/outlet payments, valU installments.

**Payment gateway provider prospects shown separately:**
- Both SA + EG: **Geidea** and **Paymob**.
- Saudi-only candidate gateway list: PayTabs, Tap Payments, Moyasar, HyperPay.
- Egypt-only candidate gateway list: FawryPay and Kashier.

FawryPay is a **provider**, whereas Fawry reference/cash collection is a **method**; similarly Geidea and Paymob are gateways, not card types. The UI labels every method/provider as unactivated or integration-pending. Actual availability is not assumed until verified by each market's merchant account and API.

Source examples for evaluation:
- Geidea Egypt gateway: https://www.geidea.net/egy/en/solutions/payments/payment-gateway
- Paymob payment-method documentation: https://developers.paymob.com/paymob-docs/developers/partner-onboarding-apis-1/696ce041097f75d4e3f695d7/692e3ef227393304f3d695e5
- FawryPay Egypt checkout: https://atfawry.com/solutions/omni-channel
- Tap Saudi methods: https://www.tap.company/en-sa/products/small-businesses

**Go-live safeguard**: No button may claim a payment is currently available or initiate any financial transaction until Odoo returns an authoritative amount/currency and the matching provider sandbox has been validated. Choosing EGP never converts SAR list prices.

## UI Test Mode — 2026-12-05 / وضع الاختبار
The storefront now contains a bilingual **PaymentTestSelector** in the Odoo review cart and checkout. It:
1. Shows exact warning **"هذا القسم الآن تحت الاختبار وليس للدفع النهائي"** / **"This section is under testing and NOT for final payment."**
2. Lets testers choose the SA/EG gateway provider and a candidate method from their respective lists.
3. Offers a **Test method selection (no payment)** button, enabled only if both are chosen.
4. Displays a browser-only confirmation that NO provider API was called, NO money was charged, NO payment receipt was created and NO order was submitted.
5. Does not ask for PAN, CVV, card details, personal identifying information, or credentials.
6. Resets selected method/provider when the market changes; production checkout stays disabled.

**Critical distinction:** This is a test-mode **UX prototype**, not a provider-connected sandbox transaction. To reach real PSP sandbox readiness, obtain test merchant profiles/credentials securely for the intended merchant entities and implement backend payment session endpoints + signed webhooks. No real or test transaction to Geidea, Paymob or Fawry has been performed.
