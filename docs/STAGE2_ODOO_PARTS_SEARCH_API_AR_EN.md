# AutoGate — Stage 2 Odoo catalog search API handover / متطلبات المرحلة الثانية
Date: 2026-12-08
Repository: HassanGoda/autogate-storefront (main)

## 1. Current confirmed endpoint
`POST /api/v1/products/parts`
JSON-RPC 2.0 request: `{"jsonrpc":"2.0","params":{"page":1}}`
Odoo response: `result.status`, `page`, `page_size`, `total`, `total_pages`, `data[]`.
Each data record currently includes bilingual name `{name_ar,name_en}`, `default_code`, `list_price`, `image_url`, and `part_model[]` with manufacturer/model bilingual names and start/end year.

The original backend endpoint returns **one Odoo page only** (previously 11,259 records / 1,126 pages). Browser-side filtering on that page is NOT a global search and cannot guarantee completeness. Engine, VIN, stock, OEM reference, product identity and orderable inventory are not confirmed.

## 2. REQUIRED FROM ODOO DEVELOPER (do not presume already implemented)
Extend the same route, preserving backwards compatibility with `params: {page:1}`, to accept optional:
```json
{
  "jsonrpc": "2.0",
  "params": {
    "page": 1,
    "query": "Brake Pads",
    "make": "Audi",
    "model": "A8",
    "year": 2023,
    "engine": "3.0 TFSI"
  }
}
```
- `query` must search **part name AR/EN, default_code, SKU, OEM/cross-reference** (only fields actually held by Odoo).
- `make`, `model`, `year`, `engine` must filter over real verified vehicle applications using consistent IDs/codes or clearly documented stable names. Unverified engine must NEVER be advertised as compatible.
- Filters are optional and combinable with AND semantics (e.g. Audi + A8 + 2023 + Brake Pads).
- `total` and `total_pages` MUST represent the **filtered search**, not the global catalog. Support deterministic sorting and stable page size (10 or documented limit).
- Backwards compatibility for `{"page":1}` is mandatory.
- Empty search result: success with `data:[]`, `total:0`; invalid filter: documented JSON-RPC validation error. No silent ignore of filters.
- Return the original fields plus actual `product_id` (stable integer ID), `currency: "SAR"`, `available_qty`/stock status (or explicit unknown), `image_url` that resolves (200 with actual image MIME), optional `oem_numbers`, and exact application `engine_id`/name if known. Do NOT invent stock or fitment.
- Please confirm the exact supported filter keys/field names and send Postman collection and OpenAPI schema. If filter keys differ, inform us BEFORE enabling.
- Add Odoo vehicle catalog API for makes/models/years/engines sourced from actual compatibility records; Audi and Saudi-market/Chinese makes should be included where genuinely supported.
- Provide a VIN decoder + fitment lookup endpoint, or document that VIN is not available. Do not infer VIN-specific compatibility from free-text search.
- Supply stable catalog identifiers for cart and order creation in stage 3.

## 3. Acceptance tests from Pakistani Odoo developer
1. `{"page":1}` returns the original unfiltered catalog.
2. `{"page":1,"query":"0000212"}` returns an exact SKU match if record exists.
3. `{"page":1,"query":"Brake Pads"}` matches across the full data set, returns filtered total.
4. `{"page":1,"make":"Audi","model":"A8","year":2023}` returns only supported fitments, no false positives.
5. `{"page":1,"make":"Audi","model":"A8","year":2023,"query":"Brake Pads"}` matches the intersection.
6. Test Arabic name query, lower/uppercase, whitespace, Unicode, empty result, invalid year, pagination beyond last page.
7. If engine provided but Odoo has no verified engine, return explicit unsupported/error (not silently return unverified parts).
8. Images return 200 from approved Odoo origin; broken image URLs must be corrected.
9. Measure P95 response time; add indexed search and sensible API rate limits. Agree a target with the store owner.
10. Provide a secure TLS `https://` Odoo hostname and production-staging parity. No passwords, cookies or personal data in test logs.

## 4. Frontend status (main)
- `src/pages/api/autogate/parts.ts`: query validation; **server-side filters OFF by default**. Backend `params` remain `{page}` until confirmed.
- After the backend developer demonstrates the contract above, set server-only env `ODOO_PARTS_FILTERS_ENABLED=1` on Preview first; check API outputs; then roll out to Production.
- `src/components/shop/OdooPartsResults.tsx`: distinguishes page-limited from global results, shows real product name, code, SAR price, vehicle applications and image when available; warns about unverified engines/VIN.
- `src/components/header/Search.tsx`: legacy mock search suggestions suppressed.
- `src/components/shop/ShopPageShop.tsx`: /catalog/products listings and search use Odoo rather than fake inventory.
- Backend route still defaults to temporary HTTP `http://135.181.43.43:8069/api/v1/products/parts` pending HTTPS. Set `ODOO_PARTS_API_URL` in Vercel when secure endpoint exists. Do not treat HTTP as secure production.

## 5. Stage 2 acceptance / معايير القبول
- Production build READY, AR/EN and mobile/desktop search works, query preserved when paginating.
- Filters execute **in Odoo across all records** and totals are accurate (requires Pakistani developer delivery).
- Real valid images, no false price of zero for missing price, no false stock/fitment indicators.
- Brand and engine selectors reflect real API-backed records; verified VIN only once API exists.
- Use user-supplied test values, inspect actual Odoo responses, and get owner approval before switching server-side filtering on in Production.
- Purchase, checkout, stock reservation and payment are NOT part of this stage and must not be shown as real without relevant APIs.

## 6. What the store owner must provide
- Confirm whether stage 2 should include VIN and engine search in the minimum release, or explicitly defer them until the developer supplies APIs.
- Ask the Odoo developer for the OpenAPI/Postman collection, sample responses and exact URL for staging/production, preferably over HTTPS.
- Provide two or three confirmed Odoo SKUs with a verified vehicle application (e.g., Audi A8 2023) and at least one Arabic name to use as acceptance fixtures.
