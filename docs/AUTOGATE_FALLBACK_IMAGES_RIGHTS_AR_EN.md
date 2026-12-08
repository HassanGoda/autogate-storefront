# AutoGate catalog fallback images — source & usage policy (2026-12-08)

## Research references (Saudi-market)
- Speero Saudi spare-parts category taxonomy: https://speero.net/spare-parts/all
- Saudi storefront category reference: https://speero.net/discover
- Safe Car explicit image copyright and written-permission policy: https://safeecar.com/image-license/page-363487198
- Saudi auto-parts supplier terms protecting product pictures: https://sunnaalnahda.com/en/Terms-of-Use-and-Privacy-Policy/page-1614431271

Those sources were **used for category research only**; no third-party product photography was copied into AutoGate.

## Assets created specifically for AutoGate
- `/images/autogate-fallback/brakes.svg`
- `/images/autogate-fallback/filters.svg`
- `/images/autogate-fallback/lighting.svg`
- `/images/autogate-fallback/suspension.svg`
- `/images/autogate-fallback/oils.svg`
- `/images/autogate-fallback/engine.svg`

Images are **original generic vector illustrations** of a part category, not exact SKU photographs. They are not sourced from or endorsed by any Saudi merchant.

## Runtime image precedence
1. Product's actual `image_url` served via same-origin restricted Odoo image proxy.
2. For suggested alternatives only: primary requested-part image, if available.
3. AutoGate locally hosted category-appropriate illustration.
4. On a broken or unreachable image, advance through this fallback chain automatically.

When the image isn't the actual product's Odoo image, the card clearly displays `صورة توضيحية / Illustrative image`. Do not use these illustrations as evidence of fitment or product authenticity.

## Later production content request
To use actual photos from Speero or another Saudi merchant, request written commercial permission (or obtain manufacturer/supplier photos with a valid license). The authorized original image files should then be attached to corresponding Odoo product records using a verified SKU/product ID. Unlicensed copying and external hotlinking are not part of this implementation.
