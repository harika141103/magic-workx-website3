# Magic Workx Creative Edition V2 — verification

Tested on 29 December 2026 against the existing site's updated actual source.

## Responsive and interaction browser matrix

Chrome, same actual index.html in adjustable browser frame; 651/651 assertions
passed in final run, zero failures. One earlier run (650/651) caught an image
decode race in the test: at 820px, switching responsive image candidates was
still in flight. The harness now waits for the selected image to decode and
the full second run passed, including both WebP candidates.

| Viewport | Passed |
|---|---:|
| 320 × 568 | 49/49 |
| 360 × 800 | 28/28 |
| 375 × 667 | 28/28 |
| 390 × 844 | 28/28 |
| 430 × 932 | 28/28 |
| 540 × 720 | 28/28 |
| 560 × 720 | 28/28 |
| 561 × 800 | 28/28 |
| 640 × 800 | 28/28 |
| 641 × 800 | 28/28 |
| 768 × 1024 | 49/49 |
| 820 × 1180 | 28/28 |
| 844 × 390 | 28/28 |
| 900 × 600 | 28/28 |
| 901 × 600 | 24/24 |
| 950 × 768 | 24/24 |
| 951 × 768 | 24/24 |
| 1024 × 768 | 24/24 |
| 1280 × 720 | 24/24 |
| 1440 × 900 | 45/45 |
| 1920 × 1080 | 24/24 |
| 568 × 320 | 28/28 |

Checks included horizontal overflow, key element bounds, headline and hero
asset, mobile navigation open/escape/short viewport, touch target height,
responsive service/form grid, expanded service details, service enquiry
selection, portfolio filters, concept-dialog fit and scroll/keyboard focus,
required fields, long and special-character enquiry fit, exact WhatsApp
address/message, edit-and-retain fields, process stage number positioning,
non-concealed staged animation content and page JS runtime errors.

## Visual review
Desktop hero, services, concepts, studio story, timeline and contact were
reviewed in the rendered browser. The 390px mobile hero was visually reviewed.
Desktop navigation was used to visit each section and the active indicator
observed. The responsive matrix exercised all viewport categories, not
separate mobile pages. No page-origin error was found; the cloud browser's
own extension reported unrelated metadata errors.

## Motion checks
Nine functional motion assertions passed in Chrome: preference-aware
initialization, headline animation, finite hero gradient effect, absence
of an infinite hero loop, pointer-responsive transforms, pointer reset,
portfolio switching, timeline activation, and pending content visibility.
The frame-time sampling assertion was inconclusive: only five intervals
collected within the time limit in this cloud/browser session. Median and
mean values are not representative of normal device animation performance.
No 60 FPS or Lighthouse score is asserted. The test remains included so
the team can measure on normal browsers and target devices.

## Unit and static checks
20/20 Node tests passed, including WhatsApp URL/text generation, whitespace /
unsupported-service validation, special characters and HTML-like input,
all service options, one-shot scroll observer, keyboard focus, reduced-motion
startup and preference changes, parallax batching/clamping/reset, touch
safeguards, no-observer fallback, and timeline/filter state. All three JS
files passed syntax checks. Static HTML audit: 51 unique IDs, 33 internal
anchor occurrences all resolving, referenced local assets present,
original logo SHA-256:
4c4d57f0da6ed56914b409374101c900182cbdf78f83096c8ffb8da756c9bdf2
Contact email and phone are unchanged.

## Remaining limitations
Tests are browser-based viewport simulations and source tests, not a
physical-device lab. Real mobile Safari/Firefox, real hardware performance
and WhatsApp app delivery have not been verified. Message generation and
review/edit were verified; no message was transmitted to Magic Workx.
No GitHub deployment or custom domain change was performed. The final
production URL depends on your existing repository and Pages settings.
