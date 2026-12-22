# Security Doctrine

- Security/privacy boundaries are blocking quality, not post-launch polish.
- Secrets and sensitive content never enter source, generic logs or AI context without explicit approved need.
- Default-sensitive telemetry is allowlist-first and metadata-minimized.
- Authentication/authorization fail closed at authoritative boundaries.
- Third-party runtime SDK/provider additions require purpose, data classes, destinations, store/privacy impact and exit strategy.
- Data deletion/migration/recovery semantics must be tested at the layer that owns truth.
- Supply-chain inputs are pinned/locked where practical and exact release dependencies are auditable.
- AI is a data processor boundary: classify before routing; forbid silent fallback across data-class policy.
- Security test green alone is insufficient when the guard/test does not measure the real boundary.
