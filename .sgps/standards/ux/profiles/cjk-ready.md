# UX Profile: cjk-ready

Use with `multilingual-core` when Simplified or Traditional Chinese is an active target.

- Treat `zh-Hans` and `zh-Hant` as distinct script targets. Optional regional presentation profiles such as `zh-Hans-CN`, `zh-Hant-TW` or `zh-Hant-HK` do not redefine country/jurisdiction truth.
- Do not equate Traditional Chinese with Cantonese; spoken-language support such as Yue is a separate requirement.
- Test CJK-capable font stacks and regional glyph fallback; generic `sans-serif` appearance alone is not evidence.
- Test line breaking without whitespace assumptions and avoid word-based algorithms that depend on `split(' ')`.
- Test IME composition (`compositionstart/update/end`) so Enter, validation, search, autocomplete, command palettes and chat composers do not submit during composition.
- Use grapheme-aware limits where UI promises a character count.
- Use locale-aware search/collation when ordering or matching user-facing Chinese text.
- Preserve raw authorial text; normalization/transliteration/search aliases belong in derived indexes.
- Test mixed Latin/Han strings, numbers, data tables, 320 px, 200% text scaling/zoom, dark/light themes and critical error/empty states.
- Add mutation/negative proofs for missing Hant/Hans keys, accidental script leakage, wrong `lang`/hreflang, IME premature submit and locale→jurisdiction coupling.
