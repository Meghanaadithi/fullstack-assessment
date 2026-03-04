# Stackline Full Stack Assessment

## How to run
```bash
yarn install
yarn dev   # http://localhost:3000
```

## Quick manual test script
- Home loads products; no console errors.
- Pick a category → subcategories are scoped; pick one → results match.
- Switch category → subcategory resets and reloads options.
- Search then hit Clear Filters → everything resets.
- Click “Load more” → more items append; button disables while loading.
- Turn off network → error banner + Retry; turn it back on → Retry works.
- Open a card (click or Enter) → `/product/<sku>`; refresh → still loads.
- On detail page, switch thumbnails; broken images show the fallback instead of blank space.

## Tests run
- `yarn test` (runs lint)
- `yarn lint`

## Bugs and fixes (What / How / Why / Improvements)

1) Detail page failed on refresh/share  
• **What**: Detail view depended on serialized product JSON in the URL.  
• **How**: Added SKU-based API (`/api/products/[sku]`) and dynamic page; removed the query-string detail page.  
• **Why**: Stable, trusted, shareable URLs without oversized/untrusted payloads.  
• **Improvements**: Refresh/share works; smaller URLs; cleaner security posture.

2) Subcategory filter was unscoped/stale  
• **What**: Dropdown showed unrelated options and kept stale selections.  
• **How**: Fetch subcategories with `?category=`, reset on category change, add loading/empty states.  
• **Why**: Dependent filters must stay in sync to avoid “no results” traps.  
• **Improvements**: Relevant options only; clearer filtering experience.

3) Garbled symbols (mojibake)  
• **What**: Non-ASCII glyphs rendered incorrectly in some locales.  
• **How**: Replaced glyphs with ASCII equivalents.  
• **Why**: ASCII is safest across shells/encodings.  
• **Improvements**: Text reads correctly everywhere.

4) JSX parse error on `View details ->`  
• **What**: Literal arrow sequence triggered a parser error.  
• **How**: Simplified copy to “View details”.  
• **Why**: Remove ambiguity for JSX parsers.  
• **Improvements**: Clean builds, no parsing warnings.

5) Images from `images-na.ssl-images-amazon.com` broke Next/Image  
• **What**: Host not whitelisted caused runtime errors.  
• **How**: Added the host to `images.remotePatterns` in `next.config.ts`.  
• **Why**: Required by Next/Image to optimize remote assets.  
• **Improvements**: Images load reliably while staying optimized.

6) Dynamic route params warning in API  
• **What**: Next.js warned to await `params` in `/api/products/[sku]`.  
• **How**: Awaited `context.params` before reading `sku`.  
• **Why**: Align with Next.js 15 App Router contract.  
• **Improvements**: Quiet logs; dependable SKU lookups.

7) `yarn test` was missing  
• **What**: `yarn test` failed because no script existed.  
• **How**: Added `test` script that runs lint.  
• **Why**: Provide a meaningful, fast default quality gate.  
• **Improvements**: `yarn test` succeeds and enforces linting.

8) Stale/duplicated results after fast filter changes  
• **What**: Older fetches could overwrite newer state.  
• **How**: Added AbortControllers and request sequence guards; reset state on filter changes.  
• **Why**: Prevent race conditions without changing the API.  
• **Improvements**: Results always reflect the latest user intent.

9) Blank images when `imageUrls` are empty  
• **What**: Cards and detail hero rendered blank when no images were provided.  
• **How**: Default to `/globe.svg` and reset selected image when the product changes.  
• **Why**: Ensure a visible placeholder without backend changes.  
• **Improvements**: Stable layout and consistent visuals.
