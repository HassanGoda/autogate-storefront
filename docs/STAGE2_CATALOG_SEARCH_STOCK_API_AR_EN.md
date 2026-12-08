# AutoGate — Catalogue vs Search vs Available Stock (Stage 2)

## Current API, verified from user Postman
POST /api/v1/products/parts with JSON-RPC `{"jsonrpc":"2.0","params":{"page":1}}`.
Observed total catalog records: 11,259; page_size=10; total_pages=1,126.
Fields: `id`, bilingual `name`, `default_code`, `list_price`, `part_model[]`, `image_url`.
**The response does not include stock quantity.** Number of catalog records is NOT inventory quantity.

## Frontend (main)
`/ar/catalog/products` — general browsing, paginated real Odoo results.
`/ar/catalog/products?filter_query=212&vehicle_make=Audi&vehicle_model=A8&vehicle_year=2023` — filtered part/vehicle search.
Displays distinct:
- Total catalog products (or filtered total only when Odoo server search is enabled).
- Product matches displayed on this page.
- Available stock units *on this page*, only when `available_qty` is returned for every displayed product.
Each card says `المخزون غير محدد` until the backend supplies stock. No fake zero-stock or inventing quantities.

## Pakistani Odoo developer: required
1. Extend **existing** POST /api/v1/products/parts preserving `{"page":1}`.
2. Server-side optional query, make, model, year, engine. Filter across all catalog records, count filtered total. Ignore any number of leading zeros on purely numeric part numbers: e.g. 212 = 0000212. Never drop letter prefixes.
3. Return `id`, `default_code`, real `name_ar` / `name_en`, `list_price`, `image_url`, `part_model[]`.
4. Return `available_qty` as a finite nonnegative numeric **sellable quantity** available to B2C, computed using the correct Odoo stock configuration. The developer must decide and document the warehouse(s), reservation rules, outgoing shipments, multi-location aggregation, stock type (storable vs consumable/service), and safety stock. Never use raw `qty_available` if that means reserved stock may appear as purchasable.
5. Optional `stock_status`: `in_stock`, `out_of_stock`, `unknown`; status must agree with quantity when both supplied.
6. If quantity cannot be computed, **omit** `available_qty` or set null, and `stock_status=unknown`. Do not send arbitrary 0.
7. Ideally add `available_products_total` for total number of matching SKUs with sellable stock and `available_units_total` for sum of sellable units, both over **all filtered records** rather than just one page. Include stable stock update timestamp `stock_updated_at`.
8. Secure HTTPS endpoint for production; current HTTP is temporary/testing.

### Request
```json
{"jsonrpc":"2.0","params":{"page":1,"query":"212","make":"Audi","model":"A8","year":2023}}
```

### Illustrative response contract (example values, NOT real Odoo stock)
```json
{
  "jsonrpc":"2.0",
  "result":{
    "status":"success","page":1,"page_size":10,"total":1,"total_pages":1,
    "available_products_total":1,"available_units_total":25,
    "data":[{
      "id":24318,"name":{"name_ar":"وسادات الفرامل الخلفية","name_en":"REAR BRAKE PADS"},
      "default_code":"0000212","list_price":50.0,"image_url":null,
      "part_model":[{"manufacturer":{"name_en":"Audi"},"vehicle_model":{"name_en":"A8"},"start_year":2022,"end_year":2024}],
      "available_qty":25,"stock_status":"in_stock"
    }]
  }
}
```

### Acceptance
- General browsing `{"page":1}` returns all catalog products with true total and consistent pagination.
- Search `212`, `000212`, `0000212` gives same correct matches, with true filtered total.
- Audi A8 2023 plus `212` works (AND filtering); unsupported engine must not silently assert compatibility.
- A SKU with stock=0 is out of stock; SKU with stock=25 shows 25. Missing stock shows 'not provided'.
- Returned quantity agrees with Odoo's chosen sellable stock calculation and correct warehouses.
- Empty matches show `total:0`.
- Mobile/desktop, Arabic/English, and production build pass.
