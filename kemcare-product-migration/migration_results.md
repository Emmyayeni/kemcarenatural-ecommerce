# Kemcare Natural Migration Results

## Result

- Products recovered from the backup: **55**
- Products present in the new catalogue after migration: **49**
- Products inserted in this run: **49**
- Previously present migration products left unchanged: **0**
- Products skipped: **6**
- Duplicate conflicts detected: **0**
- Potential duplicate candidates paused for manual review: **4**
- Products skipped because the source has no positive usable price: **2**
- Draft products verified: **49**
- Products requiring manual review: **55**
- Products without any original image URL: **0**
- Original image URLs stored: **94**
- Products whose media binaries were unavailable in the workspace: **49**
- Unpublished source categories created or associated: **8**
- Public published-query matches for imported IDs: **0**
- Pre-existing product records unchanged: **Yes**

## Products skipped

- WordPress ID 3682 (Diabetes Cool Herbal Tea 100% Natural Sugar Balance Tea Blend Traditionally used for Supporting Glucose Levels Insulin Daily Diabetes Health): Paused for manual duplicate review per user selection; no database row created.
- WordPress ID 4501 (Ulcer Herbal Tea Ulcer Solution Tea, Regulate Gastritis, Stomach ache and Various Stomach Discomfort, H.pylori, Ulceration Wound, Peptic Ulcer): Paused for manual duplicate review per user selection; no database row created.
- WordPress ID 5050 (Breast Carcinoma Nature Herbal Breast Enhancement Invasive Ductal Ca Inflammatory Breast Treatment  Processing and Manufacturing of Health Tea): No positive regular or current source price; the required target basePrice cannot be invented.
- WordPress ID 5063 (Prostate Carcinoma, The Unbelievable Turn How Paul Vanquished Cancer with Nature's Whisper and Science's Roar! Immunotherapy, Herbal Regime a life saver): No positive regular or current source price; the required target basePrice cannot be invented.
- WordPress ID 6243 (Kemcare Natural Ulcer Support Tea Premium 28-Herb Digestive Hawthorn Tumeric Cloves Christmas Melon Blend): Paused for manual duplicate review per user selection; no database row created.
- WordPress ID 6245 (Kemcare Natural Arthritis Herbal Tea – Daily Joint Support & Mobility Wellness Tea (30 Sachets × 2g)): Paused for manual duplicate review per user selection; no database row created.

## Safety and mapping notes

- All imported product records were explicitly inserted with `isPublished = false`; they remain editable in the admin product form.
- Public product listing and slug lookup code filters on `isPublished = true`. The migrated product IDs were also checked against a published-only database query.
- Product and category rows, product-category links, image associations, and conservative zero-stock inventory rows were written using the existing Drizzle schema in a single transaction. No existing product/category records were updated.
- The admin product listing has no draft exclusion and a default page limit of 100; the admin product editor reads and saves descriptions, publication status, and multiple category links.
- Original prices were retained in NGN and converted to integer kobo for `basePrice` / `salePrice`. The two records without a positive regular/current price (`0.0000` current price) were skipped rather than assigned a fabricated price.
- Fifty-two source products had no SKU. Their required target SKU uses a deterministic `WP-<WordPress ID>` migration reference, not a claimed original SKU. Three source SKUs are numeric values matching their source prices and need verification.
- Source taxonomy tags, brands, attributes, and dimensions are preserved in `products_original.json` and `products_enriched.json`; the current target schema has no corresponding tag/brand/attribute/dimension product fields. Source product categories were represented by unpublished category rows and links.
- No WooCommerce variation posts were found. One source product is grouped, but there are no variant records to migrate.
- Image URLs were resolved from attachment records and associated as stored external URLs. Image files were not present in the workspace; no media was fetched or uploaded. URL reachability remains unverified.
- Source description HTML was converted to clean Markdown before insertion. The existing admin textarea remains in place and now identifies Markdown formatting; the product detail page renders headings, paragraphs, lists, bold, and italic text without raw HTML.
- Source descriptions and claims were retained, not newly authored. The report flags health-related source wording for manual compliance review.

## Errors

- None reported.

## Confirmation

Verification confirmed 49 unpublished drafts, 49 recovered product records present, no public-query matches, and no changes to the pre-existing product records.
