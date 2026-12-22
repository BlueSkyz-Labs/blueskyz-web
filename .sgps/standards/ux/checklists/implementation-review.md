# Golden UX Implementation Review

- Existing tokens/components were reused or a justified new contract was created.
- Primitive values do not leak where semantic tokens should be used.
- Applicable component states are implemented and testable.
- Keyboard/touch/native accessibility semantics match the selected profiles.
- Loading/success/error/partial/offline states do not lie about durable system state.
- Security/privacy errors reveal no secret/internal diagnostic.
- Required VN/EN strings fit and remain understandable at supported text scaling.
- Performance regressions are measured with the appropriate lab/runtime tools.
- AI external side effects retain required human control.
