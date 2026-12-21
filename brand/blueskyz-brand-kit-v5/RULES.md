# BlueSkyz House Kit 5.1.0: rules

Status: CANDIDATE. Becomes effective when the Owner approves the 5.1.0 PR.
5.1.0 changes no logo geometry. It adds the rules 5.0.0 left unwritten and
two small-size icon drawings. Shape changes (a true one-colour sail, a drawn
wordmark) are 6.0.0 and need a separate Owner decision.

## 1. Words

| Language | Tagline |
| --- | --- |
| en | Technology for everyday life. |
| vi | Công nghệ cho việc đời thường. |
| zh | 为日常生活而做的科技 |
| zh-hant | 為日常生活而做的科技 |

- One tagline, the same meaning in every language. Change all four together,
  with titles, meta descriptions, the link preview image and the test pins.
- "House of BlueSkyz. One sky. Many worlds." is the kit's internal line, not
  public copy.
- Voice: concrete, modest, checkable. Say what the product does in a scene
  from real life. No superlatives, no promise the product cannot show.
- zh and zh-hant taglines are NOT VERIFIED by a native speaker.

## 2. Mark sizes

| Size | Use |
| --- | --- |
| under 24 px | one-block sail (`favicon-16`), no facets, no ring |
| 24 to 47 px | three-facet sail, no ring |
| 48 px and up | three-facet sail; the hairline ring is allowed |

- Small icons: square Ink ground, sail height 80% of the canvas.
- Clear space around any lockup: the height of the sail on every side.
- Minimum lockup width: 120 px on screen.

## 3. Colour roles

| Colour | Value | Role |
| --- | --- | --- |
| Ink | `#0B1020` | dark ground; text on light |
| Porcelain | `#F7F8FA` | light ground; text on dark |
| Mist | `#CBD5E1` | hairlines; secondary text on dark (12.7:1 on Ink) |
| Slate | `#566178` | new: secondary text on light (5.8:1 on Porcelain) |
| Cobalt | `#2564FF` | action fills only (4.5:1 on Porcelain: never small text) |
| Cobalt Text | `#1D4ED8` | new: links and labels on light (6.3:1 on Porcelain) |
| Cobalt Sky | `#8EA8FF` | links and labels on dark (8.3:1 on Ink) |
| Night | `#05070B` | link preview image ground only; never beside Ink |
| Champagne | `#D9C08C` | inside illustrations only; never text or interface |

- Area on one screen: one ground (Porcelain, or Ink in dark mode) about 90%,
  Mist about 5%, Cobalt at most 5%.
- State colours (error, success, warning) belong to each product's own kit;
  the house site has no such states.

## 4. Type

| Role | Rule |
| --- | --- |
| Display | Noto Serif Display 300, 40 px and up, line height 1.08 |
| Heading | Noto Serif Display 400, 24 to 39 px, line height 1.15 |
| Section heading | Inter 600, under 24 px, line height 1.2 |
| Label | Inter 600, 13 px, tracking 0.04em |
| Body | Inter 400, 17 px, line height 1.55 |
| Figures in documents | IBM Plex Mono |
| Chinese | the system sans (PingFang, Noto Sans CJK); no serif display |

## 5. Product brands

- A product keeps its own name, mark and colour.
- Under the name, one line names the house, in the page's language only:
  `by BlueSkyz Labs`, `của BlueSkyz Labs`, `BlueSkyz Labs 出品`.
- The line is Inter 400 at 50% of the name's size, never under 13 px, in the
  secondary text colour of its ground.

## 6. Pictures

- Watercolour stays the house picture voice. A picture shows an everyday
  scene; it never shows people's faces, app screens or text.
- No hard gradient mask on a picture edge: use a clean rectangle.
