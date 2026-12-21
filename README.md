# Tsenta Recorder Discovery — Independent Product Experiment

[Live demo](https://tsenta-recorder-discovery.vercel.app) · [Try installer selection](https://tsenta-recorder-discovery.vercel.app/#download)

## Project overview

I built this prototype to explore the desktop recorder adoption problem described in Tsenta’s Founding Product Engineer job description. It is independent and has no affiliation with or endorsement from Tsenta.

## Problem

**Observed:** Tsenta publishes a [desktop interview recorder on GitHub](https://github.com/tsenta/desktop-releases/releases). In an independent QA walkthrough, I found no clear path from the website to those installers. Tsenta also has a [separate mobile app](https://tsenta.com/mobile).

**Hypothesis:** Visitors may overlook the recorder or mistake the mobile app for it. A direct path to the right installer could help more people reach their first recording.

## Proposed solution

1. **Discover.** Explain the recorder’s value with a fictional interview recap.
2. **Download.** Suggest an OS, let Mac users choose their processor and link directly to verified v0.1.7 installers for Apple Silicon, Intel or Windows x64.
3. **Get started.** Show platform-specific installation steps, audio permissions and a reminder to obtain consent.

This isolates one decision in the existing journey. Tsenta could test the download path without changing its recorder or redesigning onboarding.

## Tech stack

React and TypeScript, Vite, Tailwind CSS, optional PostHog event capture over HTTP, Playwright and Vercel. The page runs entirely in the browser and never records audio.

## Screenshots

![Desktop homepage with the illustrative recap](docs/screenshots/desktop.png)

![Apple Silicon selected and macOS setup instructions](docs/screenshots/installer.png)

<img src="docs/screenshots/mobile.png" width="300" alt="Mobile homepage with both navigation links">

## Running locally

Use Node.js 24 LTS or newer, npm and Google Chrome.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. No credentials are required. To enable analytics, copy `.env.example` to `.env.local`, set `VITE_POSTHOG_KEY` to a public project token and `VITE_POSTHOG_HOST` to the regional ingestion origin. Never put private keys in browser variables. The live demo has tracking disabled.

Vercel builds pushes to `main` with `npm run build` and publishes `dist/`. Hash navigation needs no server rewrites. Recheck the pinned installer URLs before updating versions.

## Testing

Stop the dev server before running the suite. Playwright starts its own server on port 5173.

```sh
npm test
npx tsc --noEmit
npm run build
```

All nine Chrome tests passed, as did type checking and the production build. Browser QA covered direct links and refreshes, immediate processor selection, installer targets, unsupported devices, setup guidance, mobile navigation and overflow. The suite uses simulated platforms. Separate live checks confirmed the download links without executing installers.

## What this prototype does not prove

A download click signals intent. This page cannot confirm a successful installation or first recording. No external user testing has been conducted, and no lift in Tsenta’s installation conversion rate has been established.

## Proposed next experiment

Randomly show eligible desktop visitors either the current interview prep page or the same page with a recorder link. Measure **recorder discovery → download click → successful installation → first recording**. With consent, connect web events to installer completion and first-recording success without collecting interview content. Compare first recordings per eligible visitor within seven days across groups and inspect drop-off by OS.
