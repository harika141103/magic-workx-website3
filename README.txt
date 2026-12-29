MAGIC WORKX — CREATIVE EDITION V2
We Make Ideas Happen.

This is the revised source of the existing Magic Workx responsive website.
No framework, build step, external animation library, API key or backend
is required. The entire site is static and works with GitHub Pages.

PREVIEW
Open index.html in a browser, or serve locally from the extracted folder:
  python -m http.server 8080
  http://localhost:8080/
The separate Magic-Workx-Preview.html is a self-contained, offline-friendly
presentation copy. Use the ZIP's modular files for publishing.

PRODUCTION FILES
  index.html            semantic markup, service content and enquiry
  style.css             existing responsive structure and base styles
  creative.css          new creative direction, interaction and motion
  app.js                navigation, service CTAs, concepts and form UI
  motion.js             preference-aware scroll and pointer effects
  enquiry.js            validation and WhatsApp URL/message generation
  assets/               original logo, WebP imagery, licensed local fonts
  .nojekyll             static GitHub Pages hosting (dotfile)

DOCUMENTATION AND TESTS
  GITHUB-PAGES.md        step-by-step deployment, rollback and custom domain
  QA-REPORT.md           verification and known limits
  tests/                 repeatable unit and browser responsive checks

Run automated JS tests using Node 18+ (no installation required):
  node --test tests/enquiry.test.cjs tests/motion.test.cjs
With the local server running, open http://localhost:8080/tests/creative-qa.html
and select Run responsive test matrix, then Run motion checks.
The QA page is not a separate mobile site; it loads the identical page
at multiple viewport sizes. Frame timing varies across browser/hardware.

CONTACT / INTEGRITY
  magicworkxofficial@gmail.com
  +91 70934 32005
  Srikakulam, Andhra Pradesh, India
The original logo image is preserved byte-for-byte. The three portfolio
pieces, studio image and new hero artwork are explicitly illustrative.
Nothing is sent automatically: visitors prepare a message locally, review
it, then choose whether to open WhatsApp and send it themselves.
