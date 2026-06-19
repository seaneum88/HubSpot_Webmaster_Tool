# HubSpot Clean HTML

Draft web app for cleaning messy Word, Google Docs, Notion, ChatGPT, and webpage content into HubSpot-ready HTML.

## Stack

- Next.js
- TypeScript
- Tailwind CSS
- Vercel

## Draft Features

- Paste rich text or messy HTML
- Remove unsafe scripts/styles
- Remove inline style clutter
- Clean Word/Google Docs-like markup
- Normalize headings, links, lists, images, and tables
- Switch between Clean HTML, HubSpot Blog, Landing Page, Email, HubDB, FAQ Schema, and Preview tabs
- Generate HubSpot Blog output
- Generate Landing Page Section output
- Generate HubSpot Email-safe output
- Generate HubDB Rich Text output
- Generate FAQ JSON-LD from question-style headings
- Preview cleaned HTML in desktop or mobile width
- Optional AI Enhance output with improved HTML, SEO metadata, FAQ suggestions, and warnings
- Copy/download output

## Optional AI Setup

Create `.env.local` in the project root when you are ready to use AI Enhance:

```bash
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-5.4-mini
```

Do not prefix the key with `NEXT_PUBLIC_`. Restart the dev server after adding or changing `.env.local`.

## Local Development

```bash
npm install
npm run dev
```
