# Sarah Kostuk portfolio

This is a read-only public portfolio hosted on Cloudflare Pages. Website editing and GitHub sign-in through the site have been disabled. Old /admin/ and /edit links return visitors to the portfolio. /auth and /callback return HTTP 410 without starting or completing authentication.

Run npm run build to produce dist, npm run dev for a local preview, and npm run check for the existing checks. Cloudflare uses npm run build with output directory dist and deploys changes committed to the GitHub main branch.

Make future changes in the project files, then commit them to GitHub:

- content/writing/: readable page and project text; start with content/writing/README.md.
- content/portfolio.json: project folders, books, links, and references to writing files.
- art-library/media.json: the Art gallery media collection.
- content/graphic-design.json: the Graphic Design folder and its selected designs. These entries reference the existing compiled media files. The build removes them from the public Art & Craft gallery, so each piece appears in one collection.
- assets/: photos, videos, and the resume PDF.
- project-bundles/: existing bundled HTML/CSS/JavaScript projects. The build continues to compile them and the Art collection without the CMS.
- content/project-details.json: project titles, tools, links, screenshots, order, and references to each description file.

## Editing written content

Start with [content/writing/README.md](content/writing/README.md). The full bio is in content/writing/about.md, the homepage writing is in content/writing/home.md, and each project has its own content/writing/project-NAME.md file. Collection introductions, Contact, and My Library also have their own readable files. Keep the labelled section headings, and edit the paragraphs below them. Blank project detail sections stay hidden.

The build merges these files into the public JSON automatically using written-content.cjs. Do not edit generated dist files. Commit source changes to main to publish through Cloudflare Pages.

Projects is the landing page, followed by About and Contact. About includes a Resume card above the biography.

My Library lives at `/my-library`, with its own navigation link. Books and cover images still come from the `books` array in `content/portfolio.json`. The Projects page no longer displays the bookshelf. The new shelf uses code-drawn floating boards and linen-style book edges around the existing covers; selecting a book opens its cover at full size.

The old admin/ sources remain in the repository for reference, but the build excludes that directory and clears copies left by previous builds. OAuth credentials are no longer used by the site. No editor configuration or scripts are published.
