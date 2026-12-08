# AutoGate — requested part first, then compatible alternatives

Business request (2026-12-08): when customer searches by part number together with the vehicle name, present the requested part first and group its alternatives separately.

## Implemented in main
- Search input supports combined `0000212 Audi A8`, as well as existing structured `filter_query=0000212&vehicle_make=Audi&vehicle_model=A8&vehicle_year=2023`.
- Matching part number plus vehicle application appears at the top as **Requested part** / **القطعة المطلوبة**.
- Only backend-linked alternatives with `is_alternative=true` and `alternative_to` containing the requested number, **and** matching the selected vehicle, appear under **Verified alternatives**.
- Other matching products remain visible separately, clearly labelled **not confirmed as alternatives**.
- True OEM/genuine classification requires `is_original=true` from the backend. Matching the part number is NOT proof of manufacturer authenticity.
- No mock product records or invented interchangeability, stock, imagery, or prices.

## Backend dependency
Current Odoo `/api/v1/products/parts` lists `id, name, default_code, list_price, part_model, image_url`. We have **not** seen confirmed alternative relationship fields or a global search endpoint. Developer must supply:
- `is_original` (true only if supplier confirms genuine OEM), `is_alternative`
- `alternative_to: string[]` with verified reference numbers
- Verified make/model/year fitment for every alternative, and engine-specific fitment if offered
- Global filtering by part number + vehicle, and accurate matching `total` across all pages
- Stable product ID, usable product images and stock
Frontend recognizes relationship fields if included; without them it cannot automatically certify alternatives.

## Manual test
1. `/ar/catalog/products?filter_query=0000212&vehicle_make=Audi&vehicle_model=A8&vehicle_year=2023`
2. Search `0000212 Audi A8` in the header and press search.
3. Check the selected part is prioritized where a matching record is available on the current Odoo page.
4. Confirm no unrelated part is falsely labelled 'verified alternative'.
5. Check next/previous page, AR/EN, missing image, missing SKU, errors and mobile breakpoints.
6. After backend response supports filtered search and alternative relationships, test global search in Preview before enabling `ODOO_PARTS_FILTERS_ENABLED=1` in Production.

Security: migrate backend HTTP transport to HTTPS before real customer traffic.
