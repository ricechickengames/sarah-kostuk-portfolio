# Sarah Kostuk portfolio

This is a read-only public portfolio hosted on Cloudflare Pages. Website editing and GitHub sign-in through the site have been disabled. Old /admin/ and /edit links return visitors to the portfolio. /auth and /callback return HTTP 410 without starting or completing authentication.

Run npm run build to produce dist, npm run dev for a local preview, and npm run check for the existing checks. Cloudflare uses npm run build with output directory dist and deploys changes committed to the GitHub main branch.

Make future changes in the project files, then commit them to GitHub:

- content/portfolio.json: page text, project folders, books, and links.
- art-library/media.json: the Art gallery media collection.
- content/graphic-design.json: the Graphic Design folder and its selected designs. These entries reference the existing compiled media files. The build removes them from the public Art & Craft gallery, so each piece appears in one collection.
- assets/: photos, videos, and the resume PDF.
- project-bundles/: existing bundled HTML/CSS/JavaScript projects. The build continues to compile them and the Art collection without the CMS.
- content/project-details.json: the introduction and individual project descriptions in the Folder studio layout.

## Project descriptions

In `content/project-details.json`, each project has the following sections:

- `title`, `category`, `summary`: the name, kind of work and a short explanation of what the project does.
- `image`: a screenshot path under `/assets/`.
- `url` and `repository`: the live project and optional source-code link.
- `featured`: show this project on the Projects landing page when true. All entries also appear on Computer Science.
- `role`: what you personally contributed.
- `tools`: an array of languages, platforms or tools actually used.
- `process`: a challenge, design decision, or approach you want to explain.
- `outcome`: the result, what you learned, and any next steps.
- `status`: an optional label such as "In progress".

Blank sections are hidden publicly. Fill them in when you are ready; no placeholder instructions appear on the live site. Keep claims factual and distinguish your contributions from AI-assisted work. The `introduction` object controls the homepage headline and short biography. Commit the updated JSON to publish it through Cloudflare Pages.

Projects is the landing page, followed by About and Contact. About includes a Resume card above the biography.

My Library lives at `/my-library`, with its own navigation link. Books and cover images still come from the `books` array in `content/portfolio.json`. The Projects page no longer displays the bookshelf. The new shelf uses code-drawn floating boards and linen-style book edges around the existing covers; selecting a book opens its cover at full size.

The old admin/ sources remain in the repository for reference, but the build excludes that directory and clears copies left by previous builds. OAuth credentials are no longer used by the site. No editor configuration or scripts are published.
