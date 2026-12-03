# AutoGate vehicle makes and models (Arabic / English)

## What is included / البيانات المتاحة
- Existing Saudi market vehicle catalogue: 2,727 entries, 70 makes, year-specific.
- Existing Odoo-derived vehicle-model export: 86 model records, 38 makes. Source: `src/data/autogate-vehicles.json`.
- The homepage year → make → model → engine finder now displays **all available brands regardless of the chosen year**, then combines matching year-specific Saudi-market models with existing Odoo-exported models.
- Model entries with no confirmed year/engine are explicit *search choices*, not claims of fitment.
- Existing selected year and model are used to filter the product applications returned by `/api/v1/products/parts` within the retrieved page.

## QA example / مثال
Year 2023 → Audi → A8 → Engine not listed → Search. The supplied storefront screenshot showed product code 0000212 with Audi A8 years 2022–2024.

## API limitations / قيود الواجهة
The Odoo endpoint currently published supports `params.page` and paginated parts, but no confirmed make/model discovery endpoint or global catalogue-filter contract. We cannot truthfully certify that the 86-record local export covers *every manufacturer and model in all 11,259 Odoo products*. Extracting an exhaustive, up-to-date catalogue needs an Odoo endpoint returning distinct make/model and fitment years or an explicit full-page export/synchronization job.

Engine fitment is not in the supplied Odoo JSON. Unknown engine selections must never be presented as engine-verified matches.
