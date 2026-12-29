# Publish Creative Edition V2 on your existing GitHub Pages site

## 1. Preserve your current site
Download and extract Magic-Workx-Hosting-Package.zip. Do not upload the ZIP
itself as a website. In your existing Magic Workx GitHub repository, check
Settings > Pages > Build and deployment. Note the existing publishing
source and folder. Keep the current branch and folder unless deliberately
migrating. Create a backup branch from the deployed branch, or tag its
current commit, so you can roll back.

## 2. Upload the production files
In the currently configured publishing folder (branch root or /docs),
replace the previous website's corresponding files with:
- index.html
- style.css
- creative.css
- app.js
- motion.js
- enquiry.js
- assets/ (including fonts and original logo)
- .nojekyll (include if using branch-based static publishing)

Keep the directory structure and relative paths exactly as extracted.
Do not delete unrelated repository content, workflows, a current CNAME,
or necessary configuration. README.txt, GITHUB-PAGES.md, QA-REPORT.md and
tests/ are for your reference and need not be deployed. Verify any other
existing pages are preserved.

For a Pages source set to GitHub Actions, retain the existing workflow,
its deployment artifact and source folder; ensure the production files
are included in the workflow's published directory. Do not replace that
workflow with a new one just to publish this static site.

## 3. Preview and review your changes
Create a feature branch and commit the changed files:
  git add index.html style.css creative.css app.js motion.js enquiry.js assets .nojekyll
  git commit -m "Refine Magic Workx creative edition V2"
If Pages serves /docs, use the corresponding docs/ paths instead.
Push the feature branch (normal, non-force push), inspect the diff, and
open a pull request into the existing publishing branch. Locally test
with Python's http.server, or show the standalone HTML preview to the team.
Merge only after your team approves.

## 4. Configure GitHub Pages only if necessary
Settings > Pages > Build and deployment:
- Source: Deploy from a branch (for a simple branch-hosted project).
- Branch: choose the existing intended deployment branch.
- Folder: / (root), or /docs if that is where the site lives.
- Save.
If GitHub Actions is already configured, keep Actions instead.
Inspect Actions/Pages deployment status, and open the URL shown in Pages.

Official guide:
https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## 5. Verify the live site
Open the displayed URL in desktop and mobile browsers. Check the logo,
the six service CTAs, navigation, concept filters, and enquiry message.
Do not send a test enquiry unless you intend to contact the studio.
Confirm existing custom domain (if any) is still selected under Pages.
Preserve its DNS and CNAME; do not redirect or buy a domain yet.
Enable Enforce HTTPS when GitHub provides it. If no custom domain is
already configured, use the official Pages URL until the team chooses one.

For custom domain setup:
https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site

Rollback: revert the V2 merge commit through a normal Git commit and let
the existing deployment rebuild. Your backup branch provides the prior source.

No GitHub repository or domain has been changed by this delivery.
