---
name: verify
description: Prove a page change on the running blueskyz-web site before committing. Builds and opens the real pages, uses them as a visitor would, tries to break them. Not the same as the merge gate (static checks and tests).
user-invocable: true
---

# Verify on the running site

Goal: before a commit that changes what a visitor sees, you have used the changed page on the real site, tried to break it, and can say what you saw. Skip it for docs, tests, tooling and pure refactors with no reachable screen.

The merge gate stays. It cannot see a dead end, a cut-off word or a confusing step on a real page; this can.

## Tools

```bash
node scripts/verify-app.mjs up                             # builds the site (~5 s), serves dist/ on 127.0.0.1:4173; `down` and `up` again after each change
node scripts/verify-app.mjs probe --routes /vi/,/en/products/  # small screen at 200% text, phone dark, desktop; reload, back, forward
node scripts/verify-app.mjs monkey --start /vi/            # three seeded random walks with odd input
node scripts/verify-app.mjs drive <file.mjs>               # your own script: export default async ({ page, shot, step, web }) => {}
node scripts/verify-app.mjs down
```

Exit 1 means something blocks. Use the final address with its language (`/vi/about/`): `/` and `/about` are language gateways and report `moved` or `dead-end`. Screenshots are in `test-results/verify-app/<command>/`. To replay a walk: `down`, `up`, then that `--seed` alone.

## What "verified" means

1. You drove the changed journey to its real end, not just opened the page: the visitor reaches a product, a proof or a way to contact us. A change in one language was opened in all four.
2. You tried what a hurried customer does: open from a shared link, double tap, back halfway, reload, switch language and theme in the middle, no JavaScript, Escape or a closed sheet halfway, and the flag off when the change sits behind a flag.
3. You ran `probe` on every screen the diff touches and `monkey` starting from one of them. All pages at once is about two minutes with one `probe` per language.
4. You opened the screenshots and looked. The next step is on the screen, there is no dead end, and nobody needs an extra tap compared with before.

## Use a workflow to find edge cases

When the change touches a whole journey, money, signing or sign-in, or before a release, one pair of eyes is not enough. Use a workflow: one tester per journey with this skill, then a different agent that tries to refute every finding on another record. Read-only, under 10 agents, a mid-size model is enough. Each tester adds `--as <name>` to its commands, or the runs wipe each other's screenshots, and gives the steps, what happened and what a visitor expects. Only findings the second agent saw itself count; also list what held up and what nobody tried.

How you get there is your choice. Go deeper where the change is risky, and stay short where it is not.

## What to do with findings

- Caused by your change: fix it and run that part again.
- Already there: list it in the pull request under "Found while verifying"; do not hide it and do not widen the change. A false claim or a wrong fact is reported at once.
- `http4xx`, `console` and `error-text` are warnings: read each one.
- Pull request line: `Verified in the app: <journey, what you tried to break, result>`. If you could not run it, write `NOT VERIFIED` and why.

## Say what you ran

Give the commands, what they showed and the screens you looked at. If the app did not build or start, that is the result: paste the exact error, never a guess and never "should work".

## Limits

- Local static output only. Cloudflare headers, redirects and the live domain are `scripts/smoke-production.mjs` after a deploy. It is not proof for a phone, a screen reader or a real visitor.
