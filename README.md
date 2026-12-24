# University Workshop Feedback Manager

A small web application for collecting, cleaning, reviewing, and summarizing university workshop feedback.

## Stack

- Next.js App Router
- TypeScript
- React
- Plain CSS
- Browser local storage for the first MVP

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel

1. Import this GitHub repository into Vercel.
2. Select the Next.js framework preset.
3. Keep the default build command and output settings.
4. Deploy.

## MVP scope

- Submit workshop feedback.
- Normalize whitespace and text, and replace "speaker" with "presenter".
- Save and retrieve feedback in the current browser.
- View feedback entries.
- Count entries containing "great" without regard to case.

## Storage note

The first MVP uses browser local storage. Entries remain in the same browser on the same device, but are not shared between users or devices. A hosted database can be connected in the next iteration for shared, persistent records.

## Project status

Initial MVP implementation is being developed on a feature branch for review before merging into `main`.
