# Profile setup

## Publish

Place these files in the `ninbora780/ninbora780` repository on its default branch. GitHub displays that repository's `README.md` on the profile. Enable GitHub Actions and run **Update profile README** from the Actions tab once. The workflow also runs daily at 01:17 UTC and when the configuration or generators change on `main` or `master`.

The workflow fetches public GitHub data, renders the SVGs, and commits changes to the default branch. It needs permission to write repository contents. If GitHub's default workflow token cannot read the GraphQL calendar, the workflow also accepts an optional `PROFILE_READ_TOKEN` repository secret for public profile reads.

## Add contact and project links

Edit `profile.config.json`.

- Set `email` to your email address. The button becomes a mail link after rendering.
- Set each project's `url` to its project or repository URL. Each card becomes a separate clickable image.
- Add each screenshot to the repository and set `screenshot` to its relative path, such as `assets/portfolio.png`. PNG, JPEG, and WebP are supported. Screenshots are embedded into the generated SVGs.

Until those details are provided, project cards show original illustrations and the email button is inactive.

## Local rendering

With Node.js 22 or newer, run `node scripts/render-profile.mjs` to regenerate the SVGs and README from the saved data and configuration. To refresh data locally, set `GITHUB_TOKEN` or `GH_TOKEN` and run `node scripts/update-profile.mjs`, then render again.

The initial calendar was seeded from GitHub's public profile calendar. Daily updates use the GitHub GraphQL contribution calendar. Repository counts, stars, forks, and language bytes come from the GitHub REST API. Counts cover public repositories owned by the account. Language shares use byte totals across non-fork public repositories, with smaller languages grouped as Other. The contribution total covers the calendar period returned by GitHub.

## Contribution animation

`scripts/render-contributions.mjs` generates the self-contained SVG from the saved daily counts. Blue and purple indicate increasing counts, and zero-count days remain dark. The pixel cat chases each active square, nibbles its glow, and leaves a trail. The original square remains faintly visible and all glows return when the chase resets. Run `node --test scripts/render-contributions.test.mjs` after rendering to check the generated calendar.

GitHub renders the SVG through an image element. The animation uses CSS within the SVG and needs no JavaScript or external resources. GitHub's Markdown does not run scripts or page-level CSS, and image links must be placed in the README. Reduced-motion preferences disable the animation. Some clients may display a static image. The scheduled workflow runs on the default branch and may be delayed by GitHub.

The header artwork was cropped from the supplied reference. To rebuild the header SVG from the saved crop, run `./scripts/build-header.ps1` in PowerShell. The optional `-ReferencePath` argument recreates the crop from the original 1402 × 1122 reference image.
