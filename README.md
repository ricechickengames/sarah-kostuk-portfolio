# Sarah Kostuk portfolio

This is a read-only public portfolio hosted on Cloudflare Pages. Website editing and GitHub sign-in through the site have been disabled. Old /admin/ and /edit links return visitors to the portfolio. /auth and /callback return HTTP 410 without starting or completing authentication.

Run npm run build to produce dist, npm run dev for a local preview, and npm run check for the existing checks. Cloudflare uses npm run build with output directory dist and deploys changes committed to the GitHub main branch.

Make future changes in the project files, then commit them to GitHub:

- content/portfolio.json: page text, project folders, books, and links.
- art-library/media.json: the Art gallery media collection.
- assets/: photos, videos, and the resume PDF.
- project-bundles/: existing bundled HTML/CSS/JavaScript projects. The build continues to compile them and the Art collection without the CMS.

Projects is the landing page, followed by About and Contact. About includes a Resume card above the biography.

The old admin/ sources remain in the repository for reference, but the build excludes that directory and clears copies left by previous builds. OAuth credentials are no longer used by the site. No editor configuration or scripts are published.
