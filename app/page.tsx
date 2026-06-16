import { CleanHtmlTool } from "@/components/CleanHtmlTool";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto flex max-w-7xl flex-col gap-10 px-6 py-10 lg:px-8">
        <header className="flex flex-col gap-5">
          <div className="inline-flex w-fit rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200">
            Draft v1 — no login, no payment, no API key
          </div>

          <div className="max-w-4xl">
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              Clean HTML for HubSpot in seconds.
            </h1>

            <p className="mt-5 text-lg leading-8 text-slate-300">
              Paste messy content from Word, Google Docs, Notion, ChatGPT, or an
              old webpage. Convert it into clean, HubSpot-friendly HTML with a
              live preview and one-click copy.
            </p>
          </div>
        </header>

        <CleanHtmlTool />

        <section className="grid gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6 md:grid-cols-3">
          <div>
            <h2 className="text-lg font-semibold">1. Paste content</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Paste rich text or messy HTML from Word, Google Docs, Notion,
              ChatGPT, or existing webpages.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold">2. Clean HTML</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              The app removes scripts, inline styles, Word junk, unsafe
              attributes, and unnecessary wrappers.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold">3. Copy to HubSpot</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Copy semantic HTML for HubSpot blogs, landing pages, or HubDB rich
              text fields.
            </p>
          </div>
        </section>
      </section>
    </main>
  );
}