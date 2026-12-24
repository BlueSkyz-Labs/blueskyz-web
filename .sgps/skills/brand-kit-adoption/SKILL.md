---
name: brand-kit-adoption
description: Apply the BlueSkyz house brand kit to a project.
version: 1.2.0
---
# Brand Kit Adoption

Use this skill inside every `SGPS:Experience FULL` run (the Owner says "adapt SGPS Experience full"), when the Owner says **"áp brand kit"** (or "adopt brand kit", "đồng bộ brand kit") to apply the kit alone, when a new project builds its first user-visible screen, or when a new kit version is announced. Procedure only: it grants no merge, release, spend, store or production authority and never lifts an Owner label or a protected path.

The model is an **endorsed brand architecture** (thương hiệu bảo chứng): one house, many products. The house gives every product its voice in type and its endorsement line; each product keeps its own face.

## Source of truth

- Directive and portfolio map: `docs/portfolio-adoption/2026-11-10-BRAND-KIT-V5-OWNER-DIRECTIVE-ROLLOUT.md`. Read it first; it wins over this summary.
- Kit files: Google Drive folder `BlueSkyz_Brand_Kit_v5` (`00_READ_FIRST.md`, `asset-index.json`), or the public subset in `BlueSkyz-Labs/blueskyz-web` `brand/blueskyz-brand-kit-v5/`.
- No readable source: report `RECEIVER_ACCESS_BLOCKED`. Never redraw an asset from a description.

## The three rules

| Layer | Rule | Who decides |
|---|---|---|
| Type | MANDATORY. Noto Serif Display 300 for display titles (about 22 px and up), Inter for interface and body, IBM Plex Mono 400 for figures and identifiers. Self-hosted or bundled with the OFL texts, Vietnamese subset included, the real italic face shipped beside the upright for emphasis, no synthetic bold or slanted upright, no third-party font request. | The house |
| Logo, icon, name | KEPT. A product never swaps its mark for the house sail. Add "by BlueSkyz Labs" where the product names its maker ("A BlueSkyz Studio world", "A BlueSkyz Games world" for those lines). | The product |
| Colour | EVALUATED. The lane assesses the house palette for its product and records `ADOPT`, `PARTIAL` or `KEEP_OWN` with the reason. Contrast stays WCAG 2.2 AA. | The project lane |

House-level surfaces (Zenith, the Labs website, Backstage chrome) take all three layers, including the house sail and palette. Channel and media brands keep their whole DNA where their brand rules say so.

## Procedure

1. **Rebind.** Record the kit version, the project commit, the project's Product Truth, budgets and protected paths.
2. **Inventory.** List user-visible surfaces and the fonts, marks and colours they use now. Classify each surface: display, interface, figures.
3. **Decide colour.** Write the `ADOPT / PARTIAL / KEEP_OWN` decision and its reason before touching code.
4. **Implement** in one scoped pull request in the project's own lane: font files with licences, tokens (`--font-display`, `--font-sans`, `--font-mono`, a pinned display weight), the endorsement line. Serif on display sizes only; controls, dense tables and small headings stay Inter. Native apps bundle TTF or OTF from the upstream OFL releases.
5. **Guard.** Add or update a contract test: fonts self-hosted and licensed, every serif rule sets the display weight, brand vectors carry no script, metadata or remote reference. Include a negative proof.
6. **Verify in the real rendering.** Vietnamese and English (stacked diacritics such as "Điều gì ạ ổ ệ"), small and large screens, no horizontal overflow, layout shift and load inside the project's own budgets. Where a title carries emphasis, confirm the italic face itself loaded (`document.fonts`), not a slanted upright. Refresh visual baselines the way the project does it.
7. **Record.** Project-local adoption evidence with the merge commit and what was measured. Only then may the control plane index the project as adopted.

## Do not

- Replace a product logo, app icon or name.
- Force house colours on a product, or drop below WCAG 2.2 AA.
- Use the serif for body text, buttons, forms or figures.
- Fetch fonts from a third party at run time, or weaken a budget, test or content security policy to fit them.
- Open bulk pull requests in other projects' repositories from outside their lanes.
- Put internal notes, status or audit text into the partner-facing kit.

## Output

`BRAND_KIT_ADOPTION_RECEIPT`: project and commit, kit version, colour decision and reason, surfaces changed, fonts shipped with sizes, measurements (layout shift, load, font bytes), tests added, pull request, anything `NOT VERIFIED`.

## Reference implementations

`SGPS_CONSOLE` #142 (Zenith) and `blueskyz-web` #728 (Labs website).
