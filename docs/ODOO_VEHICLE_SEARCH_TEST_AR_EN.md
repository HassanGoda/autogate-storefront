# AutoGate vehicle finder / البحث عن قطع الغيار حسب السيارة

## Confirmed backend contract / عقد API المتاح
`POST /api/v1/products/parts` with `{"jsonrpc":"2.0","params":{"page":1}}`.

The response exposes bilingual names, `default_code`, `list_price`, `image_url`, and `part_model[].manufacturer / vehicle_model / start_year / end_year`.

## Testing with observed API data / اختبار بالبيانات الظاهرة
Observed in the live storefront screenshot (2026-12-03):
- Part code **0000212**, listed Arabic name **وسادات الفرامل الخلفية**, and a listed application **Audi A8, 2022–2024**.
- A text search for **Brake Pads** displayed 3 matching records on page 1, among 11,259 total inventory records. This is NOT a count of all matching products.
- Sample vehicle filter: **Make Audi, Model A8, Year 2023**. The homepage dropdowns must contain that exact combination (and an engine option) to submit via the existing form.
- Direct example: `/ar/catalog/products?vehicle_make=Audi&vehicle_model=A8&vehicle_year=2023`
- Text example: `/ar/catalog/products?filter_query=Brake%20Pads`

## Limits / حدود التنفيذ
- All filtering is client-side within the single Odoo API page currently loaded; use Next/Previous to check other pages. Server-side filtered search and accurate matching totals require a new backend query contract.
- The backend's `part_model` does NOT contain engine, so selected engine is displayed but cannot be verified. Do not claim engine-specific fitment.
- VIN, OEM cross-references and global searching are not implemented by this API.
- Some product image URLs are broken; image mapping and fallback require a separate fix.
- No modifications were made to the visual structure of the existing homepage finder.
