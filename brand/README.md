# InstaGrowth brand assets

Generated 2026-09-06 from the Gemini logo render, black background removed by
un-multiplying the anti-aliased edge (divide each edge pixel by its own alpha) so
the mark has no dark fringe on light backgrounds.

Master: `master/logo-trimmed-948x755.png` — content-tight, transparent, no padding.
Everything else is derived from it. **Re-derive from the master, never from a
derivative** — rescaling an already-scaled icon compounds softness.

## Where each file is used

| Target | Path | Notes |
|---|---|---|
| In-app logo | `mobile/src/assets/logo{,@2x,@3x}.png` | Login + Onboarding screens. RN picks the density automatically from `require('../assets/logo.png')`. |
| Android launcher (API 26+) | `res/mipmap-anydpi-v26/ic_launcher{,_round}.xml` | Adaptive: `@color/ic_launcher_background` + `@drawable/ic_launcher_foreground`. |
| Android foreground layer | `res/drawable-*/ic_launcher_foreground.png` | 108dp canvas, art width 54dp — see "Adaptive icon scale" below. |
| Android legacy (pre-26) | `res/mipmap-*/ic_launcher{,_round}.png` | Flat, opaque `#0A0A0F`. `_round` is circle-masked. |
| Play Store listing | `brand/play-store-icon-512.png` | 512×512, opaque — Play rejects alpha. |
| iOS app icon | `mobile/ios/InstaGrowth/Images.xcassets/AppIcon.appiconset/` | Opaque, flattened — iOS rejects alpha. `Contents.json` regenerated with filenames. |
| Web favicon | `brand/web/favicon.ico` + `favicon-*.png` | `.ico` packs 16/32/48. |
| iOS web clip | `brand/web/apple-touch-icon.png` | 180×180 opaque — Safari composites no background. |
| PWA maskable | `brand/web/icon-512-maskable.png` | Art at 58% so it survives Android's 80% maskable crop. |

## Adaptive icon scale — don't "fix" this by enlarging it

The foreground art is 54dp wide on the 108dp canvas (frac 0.50). That looks
conservative next to the usual "fit the 72dp box" rule, and it is deliberate.

This mark's extremes are **diagonal** — arrow tip at top-right, blue loop at
bottom-left — so a bounding box that fits the 72dp viewport still pushes those
corners outside the circular mask. Measured from the master: the farthest painted
pixel sits at 0.6384 × art-width from centre, so at a 70dp width it reaches
**R=44.7dp against the 36dp circle radius** and the arrowhead gets sheared flat on
any launcher using a round mask. 54dp puts that pixel at R=34.5dp, just inside.

If the artwork is ever recomposed to a squarer footprint, recompute rather than
reusing 0.50: `frac = (36 / 0.6384) / 108`, with 0.6384 remeasured from the new master.

## Background colour

`#0A0A0F`, matching `mobile/src/theme.js` `bg`. Changing it means updating three
places: `res/values/colors.xml`, the flattened iOS icons, and `site.webmanifest`.

## Transparency

The source used near-black as internal separation lines between the heads and the
loops. Removing the background removed those too, so they read as gaps. Intended —
but it means the mark should sit on a dark or plain background, not a busy photo.
