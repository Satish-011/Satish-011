# Editing the profile

Make changes in [config.json](config.json). Keep the display name to eight letters or fewer. The About section is a stylized timeline. Its short IDs come from the text of each entry. Project and contact buttons open the URLs specified in the configuration.

## Preview

Start with a current copy of `main` and Node.js 22 or later. Run the following from the repository root.

```sh
npm ci --ignore-scripts
npm test
npm run render
npm run check
npm run preview
```

Open [the local preview](http://127.0.0.1:4173/) and switch between light and dark. To change the portrait, put a square close-up against a light background in `profile/avatar.jpg`, run the renderer, then review `profile/portrait.json` and both header images. The original JPG stays local. The grid and generated cards are public.

## Data and automation

The Profile cards workflow runs at 02:17 UTC each day, on changes to the renderer or its inputs, and on manual dispatch. It uses the built-in GitHub Actions token. A failed fetch stops the job before it can replace any cards. A successful run commits only the README and generated SVGs if they have changed. Pull the latest changes before editing locally.

The calendar covers 365 days. An active streak through yesterday is retained until today ends. The highlighted run is the longest in that window. Stars and language bytes are totals from owned public repositories, excluding forks. Language percentages use byte counts, and the 100 squares use largest-remainder rounding.

For an offline preview the renderer uses the bundled public snapshot dated 23 December 2026. Its counts come from GitHub public search, the contribution calendar and the repository languages API. GitHub Actions uses contribution counts from GraphQL, which can differ from commit search. The graph shows the exact period. To refresh locally, run `npm run fetch` with a GitHub token already in the environment, then render. Keep credentials out of the repository.

Embedded font subsets use JetBrains Mono under the [SIL Open Font License](../FONT-LICENSE.txt). Brand marks come from [Simple Icons](https://simpleicons.org/) or are drawn from basic shapes. The trademarks belong to their owners.
