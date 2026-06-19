import { CleanHtmlTool } from "@/components/CleanHtmlTool";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-8 lg:px-8">
        <header className="flex flex-col gap-4">
          <div className="inline-flex w-fit rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800">
            Free v1: paste, clean, preview, copy
          </div>

          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold sm:text-5xl">
              Clean HTML for HubSpot in Seconds
            </h1>

            <p className="mt-4 text-lg leading-8 text-slate-600">
              Paste messy content from Word, Google Docs, Notion, ChatGPT, or an
              old webpage and convert it into clean, HubSpot-ready HTML.
            </p>
          </div>
        </header>

        <CleanHtmlTool />

        <section className="grid gap-4 border-t border-slate-200 pt-6 md:grid-cols-3">
          <div>
            <h2 className="text-lg font-semibold">1. Paste content</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Paste rich text or messy HTML from Word, Google Docs, Notion,
              ChatGPT, or existing webpages.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold">2. Clean HTML</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              The app removes scripts, inline styles, Word junk, unsafe
              attributes, and unnecessary wrappers.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold">3. Copy to HubSpot</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Copy semantic HTML for HubSpot blogs, landing pages, emails, HubDB
              rich text fields, or FAQ schema.
            </p>
          </div>
        </section>
      </section>
    </main>
  );
}
