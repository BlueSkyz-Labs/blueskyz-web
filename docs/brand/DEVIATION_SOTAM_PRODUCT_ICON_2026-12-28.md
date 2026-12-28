# Brand Kit v4 deviation: Sổ Tâm product icon, 2026-12-28

**Status:** Owner-requested DEVIATION from Brand Kit v4 p.06 (Product brands). Applies to Sổ Tâm only.
**Decision (Owner, 2026-12-28 19:54 GMT+7):** "Đẩy logo lên đồng nhất luôn" (put the logo up, the same everywhere). The website shows the mark the app already uses: the lotus and open book in gold `#C5B492` on `#171815`. It replaces the kit v4 blue lotus.

## Reason

- One product, one mark. The app, the film and the website must not show two different Sổ Tâm logos.
- The kit lockup also carried the line "AI Journal for Clarity", which the product does not use.

## Source

- Glyph: `docs/design/brand-kit/production/marks/mark-master.svg` in the Sổ Tâm app repository (Brand Kit v1.2, "Sen + Sách"). The vector files use a simplified trace of that outline; `icon.png` and `identity.png` are drawn from the full one.
- Lockups: the kit's own product name and "A BlueSkyz Labs product" outlines, with the glyph replaced and the retired line removed.
- `icon-112.png` is resized from `icon.png`, as for the other products, to stay under the 12,000 byte budget for small tiles.

## What changed

- `public/products/sotam/`: `icon.svg`, `icon.png`, `icon-112.png`, `identity.png` and its three WebP derivatives.
- `public/brand/blueskyz/v4/products/`: `sotam.svg`, `sotam_endorsed_lockup_light.svg`, `sotam_endorsed_lockup_dark.svg`.
- The summary picture of the journal post `so-tam-ban-demo`, which carried the blue lotus.
- Nothing under `brand/blueskyz-production-v4/` is edited. The blue lotus stays there as the superseded reference.

## Guard

`tests/architecture/sotam-lotus-book-icon.test.mjs` pins each file by hash and refuses the blue lotus under `public/` and `dist/`, with a negative proof. ApexAgent, FluentArc and Vững Tay Lái still match the kit byte for byte.
