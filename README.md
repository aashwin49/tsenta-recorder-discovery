# Interview Recorder Guide

Independent proposal for Tsenta. The supplied job description summary reports a gap between enthusiasm among desktop users and installation. The supplied QA notes describe weak website links, conflicting recording guidance and confusion with mobile. GitHub’s latest-release API confirmed the three desktop assets in [v0.1.7](https://github.com/tsenta/desktop-releases/releases/tag/v0.1.7). The adoption hypothesis still needs testing.

A single page puts an installer within a few clicks of the product explanation and keeps permission guidance nearby. The recap is fictional. This site never accesses audio or records interviews.

## Run and check

Use Node 24 LTS or newer and npm. Run `npm ci`, then `npm run dev`. For tests, stop the dev server and run `npm test` with Google Chrome installed. Playwright starts Vite on port 5173 and simulates different user agents. Run `npm run build` for strict TypeScript checks and a static production bundle. Preview with `npx vite preview`.

## Architecture and deployment

Vite bundles React, TypeScript, local Inter fonts, Lucide icons and Tailwind CSS. main.tsx holds the page, detection and platform state. Browser hints can be wrong, so visitors can override them. Mac processor selection is manual. Only Windows x64 is linked. Check [release metadata](https://api.github.com/repos/tsenta/desktop-releases/releases/latest) before updating the pinned version and corresponding tests. Tests check URLs without executing installers.

Import the source repository in Vercel, select the project root and Vite, and use npm run build with dist output. No server or database is required. Optionally copy .env.example to .env.local for development or configure those variables in Vercel before building. Use only a public PostHog project token and the matching regional ingestion host. Redeploy after changes. Check links and events on the preview before publishing.

## Measurement

analytics.ts posts directly to PostHog’s capture endpoint. Without a project token it does nothing. A random ID lasts one page load. No cookies, personal profiles, full URLs, interview data or automatic capture are used. Source tags from utm_source, ref or source are allowlisted to avoid forwarding arbitrary personal data. Other values become “other”. Review consent requirements and configure IP anonymization at ingestion before enabling analytics.

Compare page loads (recorder_page_viewed), section exposure (download_section_viewed), platform choices (platform_selected), download intent (recorder_download_clicked) and guide exposure (setup_guide_viewed). Measure the fraction of page IDs with clicks by source and platform, plus processor choice drop-off. Visibility fires once per section at 15%. Blocking or network failures may undercount.

A download click cannot confirm transfer, installation or activation. Tsenta would need separate consent-aware desktop instrumentation for first launch and first recording. Compare those aggregate outcomes during a controlled rollout.

## Continuous deployment

Vercel builds pushes to `main` and publishes successful builds at [the production site](https://tsenta-recorder-discovery.vercel.app). Run `npm test` and `npm run build` before pushing.
