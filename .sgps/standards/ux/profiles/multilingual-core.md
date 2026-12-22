# UX Profile: multilingual-core

Use for BlueSkyz products adopting the portfolio first-class language baseline.

## First-class language targets

- Vietnamese: `vi` or existing compatible `vi-VN` product tag.
- English: `en`.
- Simplified Chinese: `zh-Hans`.
- Traditional Chinese: `zh-Hant`.

Product-local runtime activation may be staged, but a locale MUST NOT be described as first-class until its catalog, critical journeys, accessibility, formatting and runtime evidence pass.

## Preference authority

Resolve initial presentation language in this order:

1. explicit saved user choice;
2. authenticated profile/account preference;
3. supported browser/device language preference;
4. coarse country hint: `VN` → Vietnamese, otherwise English;
5. product default.

An explicit user choice is durable authority. Persist it using the product's approved preference store and never silently overwrite it because IP, VPN, roaming, browser or OS signals changed. Country/IP is first-visit personalization only and never proves residence, jurisdiction, currency or identity.

## Contracts

- Language ≠ script ≠ format locale ≠ country ≠ market ≠ currency ≠ timezone ≠ jurisdiction.
- Use self-names in the selector: Tiếng Việt, English, 简体中文, 繁體中文. Do not use flags as language identity.
- Product/domain object IDs remain locale-neutral; localized labels are projections.
- Catalog parity for first-class locales is blocking for release-critical strings.
- Missing critical translations fail the affected release boundary; do not hide them with cross-language silent fallback.
- Translation preserves meaning/tone rather than literal word order.
- Machine-generated translations and Simplified↔Traditional script conversion are draft evidence only until reviewed according to content risk.
- Accessibility-facing text, errors, auth, recovery, destructive actions and transactional/status communication are part of localization scope.
- Formatting uses `Intl`/platform locale facilities; canonical business values remain locale-neutral.
- User-authored/source text is preserved; any normalized search representation is derived separately.
