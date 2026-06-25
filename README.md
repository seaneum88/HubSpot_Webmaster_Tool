# HubSpot Clean HTML

A free Next.js web app for converting messy pasted content into clean, HubSpot-ready HTML.

Paste content from Word, Google Docs, Notion, ChatGPT, or an old webpage, then copy or download cleaned output for HubSpot blogs, landing pages, emails, HubDB rich text fields, or FAQ schema.

## Current Features

- Paste rich text or messy HTML into an editable input area
- Strip scripts, styles, unsafe tags, inline clutter, Word/Google Docs markup, and unsafe attributes
- Preserve semantic content such as headings, paragraphs, lists, links, images, tables, code, and blockquotes
- Generate output presets for:
  - Clean HTML
  - HubSpot Blog
  - Landing Page
  - Email
  - HubDB
  - FAQ JSON-LD
- Preview cleaned HTML in desktop or mobile width
- Show quick content stats for words, headings, links, images, and tables
- Copy output to the clipboard
- Download generated HTML or JSON-LD
- Keep generated HTML and preview panes scrollable inside the layout

## Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Vercel

## Local Development

```bash
npm install
npm run dev
```

Open the local URL shown by Next.js, usually:

```bash
http://localhost:3000
```

## Available Scripts

```bash
npm run dev
npm run lint
npm run build
npm run start
```

## Environment Variables

No environment variables are required for the current browser-first version.

The app does not currently use AI, auth, a database, Stripe, HubSpot OAuth, or server-side crawling.

## Project Structure

```text
app/
  page.tsx          Main app page
  layout.tsx        Root layout and metadata
  privacy/page.tsx  Privacy page
  terms/page.tsx    Terms page
components/
  CleanHtmlTool.tsx Main converter UI
lib/
  cleanHtml.ts      HTML cleaning, presets, stats, and FAQ schema helpers
```

## Deployment

The app is designed for Vercel deployment from GitHub.

Before pushing a deployment build, run:

```bash
npm run lint
npm run build
```
