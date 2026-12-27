# Profile: global-ready

Use for products expected to cross languages/countries over time.

- Portfolio first-class presentation-language baseline: Vietnamese, English, Simplified Chinese (`zh-Hans`) and Traditional Chinese (`zh-Hant`), unless a product-local higher-authority decision narrows runtime activation while preserving architecture readiness.
- Language, script, format locale, country, market, currency, timezone and jurisdiction are separate concepts.
- Explicit user language choice is durable authority: persist it and never silently replace it with browser, device, IP/country or inferred preference.
- Initial language resolution is ordered: explicit saved choice → authenticated profile preference → supported browser/device preference → coarse country hint (`VN` → Vietnamese; otherwise English) → product default.
- Country/IP is a weak first-visit hint only; VPN, roaming or egress location never changes an explicit language choice.
- `zh-Hans` and `zh-Hant` are distinct first-class script targets; Traditional must not silently fall back to Simplified for release-critical content.
- UI language never implies business/legal rules, currency, country or jurisdiction.
- Editorial/authoritative translations preserve source language, provenance and review requirements appropriate to risk; machine/script conversion is never canonical by itself.
- Country-specific rules live behind explicit country/jurisdiction boundaries rather than locale strings.
