# Kemcare Natural Product Migration Review

## Source and safety

- Source: `kemcaren_wp955.sql` (database `kemcaren_wp955`, prefix `wpkb_`).
- Extracted locally from the SQL dump only. No database connection was opened; no live data was read or changed.
- The separately attached `wpkb_posts.sql` is a posts-only export. The complete matching dump in `Downloads/backup/database/` supplied product metadata, taxonomy, and image references.
- Product data tables parsed: `wpkb_posts`, `wpkb_postmeta`, `wpkb_terms`, `wpkb_term_taxonomy`, `wpkb_term_relationships`, `wpkb_wc_product_meta_lookup`.
- Parse errors: 0. Source post rows: 1634; postmeta rows: 11248.

## Recovery summary

- Products recovered: **55**, all retained by WordPress ID.
- Statuses: published **55**; draft **0**; private **0**; other **0**.
- Product types: `{"simple": 54, "grouped": 1}`.
- Product variations: **0**; orphan variations: **0**.
- Mapped to a review record: **55 / 55**.
- With generated safe SEO titles based only on the unchanged source name: **55**.
- Complete for the current create form without manual input: **0**; requires review: **55**.
- Duplicate source names/slugs/selected SKUs: **0 / 0 / 0 groups**. No records were silently removed.
- Potential condition/treatment wording detected by a conservative keyword scan: **41** product(s). This is a review flag, not a medical/legal assessment.

## Missing or uncertain data

- Missing SKU: **52**. SKU is required; none were invented.
- Missing regular price: **2**. Both have a source current price of `0.0000`, so neither has a positive usable price. These 2 records are preserved in the review files but were not inserted; no price was invented.
- Missing short description/excerpt: **5**. Left blank.
- Missing full description: **0**.
- Source stock quantity absent: **55**. Stock status is preserved separately; no inventory quantity is inferred.
- Missing/unresolved image URL references: **0**. Placeholder-only primary image: **0**.
- Image binaries are not embedded in SQL. Attachment URLs and WordPress upload paths are preserved. **55** product(s) have no matching file in this workspace's `public` folder; URL reachability was not tested.
- `costPrice` has no source equivalent. Dimensions are retained as source data but there is no product-level dimensions field in the new model.
- Source categories, tags, brands, and attributes are preserved. New `categoryId` is blank because it is a UUID in the target category table and no live database lookup was performed. Suggested target category names are review-only recommendations based on seed categories.

## Mapping to the new website

| WordPress source | New website destination | Mapping |
|---|---|---|
| `post_title` | `products.name` | Preserved exactly. |
| `post_name` / title | `products.slug` | Stable slug is generated from the unchanged title with a `-wp-<ID>` suffix for uniqueness and idempotence. |
| `post_content` | `products.description` | Converted to clean Markdown with headings, paragraphs, lists, and emphasis; original HTML remains in original JSON and review CSV. |
| `post_excerpt` | `products.shortDescription` | Converted to clean Markdown; missing excerpts left blank. |
| `_regular_price` | `products.basePrice` | Positive NGN decimal converted to integer kobo (×100). A positive current-price fallback is allowed only if regular price is absent; the two zero-price records were skipped. |
| `_sale_price` | `products.salePrice` | Explicit source sale amount only; no sale price is inferred. |
| `_price` / product lookup | Review source current price | No separate current-price field in the target product model. |
| `_sku` / lookup `sku` | `products.sku` | Original values preserved. Missing SKUs use a deterministic `WP-<ID>` migration reference, clearly not a recovered SKU. |
| `_global_unique_id` | `products.barcode` | Mapped only where present. |
| product categories | `categories`, `product_categories` | Source category terms are linked to unpublished target categories; tags/brands are preserved in the files because the target schema has no tag/brand relations. |
| `_thumbnail_id`, `_product_image_gallery` | `product_images` / form `imageUrls` | Attachment IDs resolved to exact `guid` URLs and upload paths; nothing uploaded. |
| `_stock`, `_stock_status`, `_low_stock_amount` | `inventory` / form inputs | Source values are preserved in the original data. Since all source quantities were absent, imported inventory starts at zero; the target threshold is 5. |
| `_product_attributes`, variation posts | `productVariants` where representable | No variation posts found. General attribute metadata has no equivalent product field. |

## New website schema and form constraints

The PostgreSQL/Drizzle product model is in `src/db/schema/catalogue.ts`. It has required `name` (text), `slug` (varchar 255, unique), `sku` (varchar 100, unique), and `basePrice` (integer kobo). `id` is a UUID. `currency` defaults to `NGN`; `isPublished` and `isFeatured` default to false. Descriptions, ingredients, directions, warnings, benefits, barcode, sale/cost prices, and SEO text are nullable. `createdAt`/`updatedAt` are timestamp-with-time-zone defaults.

### `products` table fields

| Field | Database type | Required / default | Purpose |
|---|---|---|---|
| `id` | UUID | Required; random UUID default | Primary key, generated by PostgreSQL. |
| `name` | text | Required; no default | Customer-facing product name. |
| `slug` | varchar(255) | Required, unique; no default | Product URL key. |
| `shortDescription` | text | Optional; null allowed | Product subtitle/tagline. |
| `description` | text | Optional; null allowed | Full product description. |
| `ingredients` | text | Optional; null allowed | Ingredient statement. |
| `directions` | text | Optional; null allowed | Usage instructions. |
| `warnings` | text | Optional; null allowed | Safety/storage warnings. |
| `benefits` | text | Optional; null allowed | Benefit copy. |
| `sku` | varchar(100) | Required, unique; no default | Inventory/product identifier. |
| `barcode` | varchar(100) | Optional; null allowed | Barcode/global unique identifier. |
| `basePrice` | integer | Required; no default | Price in minor units (kobo for NGN). |
| `salePrice` | integer | Optional; null allowed | Sale price in minor units. |
| `costPrice` | integer | Optional; null allowed | Internal cost in minor units. |
| `currency` | varchar(3) | Required; default `NGN` | Currency code; no enum constraint. |
| `isPublished` | boolean | Required; default `false` | Storefront visibility. |
| `isFeatured` | boolean | Required; default `false` | Featured-product flag. |
| `metaTitle` | text | Optional; null allowed | SEO title. |
| `metaDescription` | text | Optional; null allowed | SEO description. |
| `createdAt` | timestamptz | Required; default `now()` | Creation timestamp. |
| `updatedAt` | timestamptz | Required; default `now()` | Last-update timestamp. |

There are no product-column enums. Nullability/defaults above come from the Drizzle schema/migration; unique constraints are on `slug` and `sku`.

Related tables are `categories`, `product_categories`, `product_images`, `product_variants`, and `inventory`. The create service/form accepts name, SKU, optional category UUID, short/full descriptions, ingredients, directions, benefits, prices, publish/featured flags, images, initial stock, low-stock threshold, and SEO fields. The UI requires name, SKU, and a positive base price; prices are entered as Naira and stored in kobo. The form defaults stock to 50 and threshold to 10; because source quantities are unknown, imported inventory was conservatively set to zero with a threshold of 5. No product-specific Zod schema was found.

The related tables carry additional fields outside `products`: `categories` stores name/slug/description/image/parent/sort order/publication; `product_categories` is a composite `(productId, categoryId)` link; `product_images` stores URL, alt text, order, and primary flag; `product_variants` stores required name/SKU plus optional price override and weight; and `inventory` stores physical/available/reserved/sold/returned quantities and low-stock threshold. These tables use UUID keys and foreign keys as defined in the schema. `productVariants` has a boolean `isPublished` defaulting true; no enum is used for product type/status.

`warnings` exists in the database model but is not accepted by `CreateProductInput`; barcode, currency, and slug are also not editable by the form (currency defaults and slug is service-generated). SEO values are supported by the service but not editable in the current form.

The product form uses plain textareas rather than a rich-text package. The description textarea now identifies Markdown support, and the product detail view safely renders Markdown headings, paragraphs, lists, bold, and italic text as React elements. No raw HTML is stored in the mapped descriptions or displayed in the editor. The form accepts direct image URLs or uploads to Cloudinary under `kemcare/products`, with a maximum of 8 images. Original WordPress URLs are preserved as-is; no files were fetched or uploaded.

The repository includes four product placeholders in `src/config/brand-assets.ts` and demo seed products in `src/db/seed/index.ts`. These are code fixtures. A separate read-only inspection found 7 existing Neon product records before migration.

## Enrichment policy

Names and source descriptions are preserved. The mapped description is a Markdown formatting conversion, not new product/health copy. Ingredients, directions, benefits, and warnings are extracted only from clearly labelled source sections or explicit metadata. Missing facts remain empty/`NEEDS_REVIEW`. Generated content is limited to a neutral SEO title made from the original name plus `| Kemcare Natural`; no new ingredients, prices, health benefits, cures, or treatment claims were generated. Original health/condition wording is preserved and flagged for human compliance review.

## Validation

- Every recovered product ID appears once in original JSON, enriched JSON, and CSV: **55**.
- CSV row count equals product count: **55**; CSV includes the product fields and additional migration/review columns.
- Mapped integer prices were cross-checked against source NGN amounts converted to kobo.
- Names/descriptions remain associated by original WordPress ID.
- Image URLs were taken from attachment records only; no URLs were synthesized.
- JSON types, CSV columns, JSON arrays in CSV cells, and CSV readability were checked after writing; all 55 records retain their original WordPress IDs.
- Only SEO titles were generated; description/benefit/ingredient/directions/warning text is source-derived or blank.

## Draft migration outcome

- Inserted **49** unpublished product drafts in Neon using the existing Drizzle schema.
- Paused **4** possible overlaps at the user's request: WordPress IDs **3682, 4501, 6243, 6245**. Existing products were not changed.
- Skipped **2** products (IDs **5050, 5063**) because neither a positive regular nor current price exists; assigning the required price would fabricate data.
- Created/associated **8** unpublished source categories and **78** product-category links. The 49 imported drafts have **94** original image URL associations.
- Pre-migration Neon catalogue contained 7 published products. Post-migration it contains 56 products, including 49 drafts.
- Verification confirmed all 49 inserted products remain unpublished, a published-only query returns none of their IDs, and all pre-existing product rows are unchanged. Public listing and slug lookup code explicitly filter for published products.
- A repeat dry-run planned **0** new insertions for the 49 already-migrated products, demonstrating deterministic/idempotent product IDs and conflict checks.
- No product has a positive source quantity. Imported inventory is zero until reviewed; source stock statuses remain in the original data.

## Review before publishing

Review the four paused possible duplicates, supply verified positive prices for IDs 5050 and 5063 if they should be added, replace the 52 migration-reference SKUs with confirmed identifiers, verify the three numeric source SKUs that equal their source prices, confirm prices and health-related wording, and upload/verify the original media as needed. Source tags, brands, attributes, and dimensions remain in the JSON/CSV because the current target schema has no corresponding fields.
