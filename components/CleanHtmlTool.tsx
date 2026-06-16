"use client";

import {
  type ClipboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  analyzeHtml,
  cleanHtml,
  plainTextToHtml,
  type CleanPreset,
} from "@/lib/cleanHtml";

const sampleInput = `
<h1 style="font-family: Calibri; color: #222;">Sample HubSpot Blog Post</h1>
<p style="margin: 0in; font-size: 11pt; font-family: Calibri;">
  This is <span style="color: red;">messy content</span> pasted from Word or Google Docs.
</p>
<p>
  Visit <a href="https://www.hubspot.com" style="color: blue;">HubSpot</a> for more.
</p>
<ul style="margin-left: 40px;">
  <li><span style="font-family: Arial;">First messy bullet</span></li>
  <li><b>Second bold bullet</b></li>
</ul>
<table style="width: 100%; border: 1px solid red;">
  <tr>
    <th style="background: yellow;">Feature</th>
    <th style="background: yellow;">Status</th>
  </tr>
  <tr>
    <td style="color: green;">Clean HTML</td>
    <td style="color: green;">Ready</td>
  </tr>
</table>
<script>alert("bad")</script>
`;

const presetOptions: Array<{
  value: CleanPreset;
  label: string;
  description: string;
}> = [
  {
    value: "blog",
    label: "HubSpot Blog",
    description: "Clean semantic HTML for blog post body content.",
  },
  {
    value: "landing",
    label: "Landing Page Section",
    description: "Wraps output in a reusable section/container structure.",
  },
  {
    value: "hubdb",
    label: "HubDB Rich Text",
    description: "Simpler output for HubDB rich text fields.",
  },
];

const subscribe = () => {
  return () => {};
};

export function CleanHtmlTool() {
  const editorRef = useRef<HTMLDivElement | null>(null);

  const [inputHtml, setInputHtml] = useState(sampleInput);
  const [preset, setPreset] = useState<CleanPreset>("blog");
  const [copyStatus, setCopyStatus] = useState("Copy HTML");

  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const cleanedHtml = useMemo(() => {
    if (!isClient) {
      return "";
    }

    return cleanHtml(inputHtml, preset);
  }, [inputHtml, isClient, preset]);

  const stats = useMemo(() => {
    if (!isClient) {
      return {
        words: 0,
        headings: 0,
        links: 0,
        images: 0,
        tables: 0,
      };
    }

    return analyzeHtml(cleanedHtml);
  }, [cleanedHtml, isClient]);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = sampleInput;
    }
  }, []);

  const previewDocument = `
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      body {
        font-family: Arial, sans-serif;
        line-height: 1.65;
        color: #1f2937;
        padding: 24px;
        max-width: 760px;
        margin: 0 auto;
      }

      h1, h2, h3, h4 {
        line-height: 1.2;
        color: #111827;
      }

      a {
        color: #2563eb;
      }

      table {
        width: 100%;
        border-collapse: collapse;
        margin: 20px 0;
      }

      th, td {
        border: 1px solid #d1d5db;
        padding: 10px;
        text-align: left;
      }

      blockquote {
        border-left: 4px solid #d1d5db;
        margin-left: 0;
        padding-left: 16px;
        color: #4b5563;
      }

      .hs-table-wrapper {
        overflow-x: auto;
        width: 100%;
      }

      .hs-content-section {
        padding: 48px 0;
      }

      .hs-content-wrapper {
        max-width: 760px;
        margin: 0 auto;
        padding: 0 20px;
      }
    </style>
  </head>
  <body>${cleanedHtml}</body>
</html>
`;

  function handleEditorInput() {
    const nextHtml = editorRef.current?.innerHTML ?? "";
    setInputHtml(nextHtml);
  }

  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    event.preventDefault();

    const html = event.clipboardData.getData("text/html");
    const text = event.clipboardData.getData("text/plain");

    const nextHtml = html || plainTextToHtml(text);

    setInputHtml(nextHtml);

    if (editorRef.current) {
      editorRef.current.innerHTML = nextHtml;
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(cleanedHtml);
      setCopyStatus("Copied!");
      window.setTimeout(() => setCopyStatus("Copy HTML"), 1500);
    } catch {
      setCopyStatus("Copy failed");
      window.setTimeout(() => setCopyStatus("Copy HTML"), 1500);
    }
  }

  function handleDownload() {
    const blob = new Blob([cleanedHtml], {
      type: "text/html;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "hubspot-clean-html.html";
    link.click();

    URL.revokeObjectURL(url);
  }

  function handleResetSample() {
    setInputHtml(sampleInput);

    if (editorRef.current) {
      editorRef.current.innerHTML = sampleInput;
    }
  }

  function handleClear() {
    setInputHtml("");

    if (editorRef.current) {
      editorRef.current.innerHTML = "";
    }
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-cyan-950/30">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Input</h2>
            <p className="mt-1 text-sm text-slate-400">
              Paste rich text or messy HTML here.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleResetSample}
              className="rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
            >
              Sample
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="mt-5">
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleEditorInput}
            onPaste={handlePaste}
            className="min-h-[420px] rounded-2xl border border-white/10 bg-slate-900 p-4 text-sm leading-7 text-slate-100 outline-none ring-cyan-400/30 transition focus:ring-4"
          />
        </div>

        <div className="mt-5 grid gap-3">
          <label className="text-sm font-medium text-slate-300">
            Output preset
          </label>

          <div className="grid gap-3 sm:grid-cols-3">
            {presetOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setPreset(option.value)}
                className={`rounded-2xl border p-4 text-left transition ${
                  preset === option.value
                    ? "border-cyan-300 bg-cyan-400/15"
                    : "border-white/10 bg-white/[0.03] hover:bg-white/[0.07]"
                }`}
              >
                <span className="block text-sm font-semibold">
                  {option.label}
                </span>
                <span className="mt-1 block text-xs leading-5 text-slate-400">
                  {option.description}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-cyan-950/30">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Clean Output</h2>
            <p className="mt-1 text-sm text-slate-400">
              Copy this into HubSpot.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
            >
              Download
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="rounded-xl bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-200"
            >
              {copyStatus}
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-5 gap-2 text-center text-xs">
          <Stat label="Words" value={stats.words} />
          <Stat label="Headings" value={stats.headings} />
          <Stat label="Links" value={stats.links} />
          <Stat label="Images" value={stats.images} />
          <Stat label="Tables" value={stats.tables} />
        </div>

        <div className="mt-5 grid gap-5">
          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-300">HTML</h3>

            <pre className="max-h-[260px] overflow-auto rounded-2xl border border-white/10 bg-slate-950 p-4 text-xs leading-6 text-cyan-100">
              <code>{cleanedHtml || "Cleaned HTML will appear here."}</code>
            </pre>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-300">
              Preview
            </h3>

            <iframe
              title="Clean HTML preview"
              sandbox=""
              srcDoc={previewDocument}
              className="h-[360px] w-full rounded-2xl border border-white/10 bg-white"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900 p-3">
      <div className="text-lg font-bold text-white">{value}</div>
      <div className="mt-1 text-slate-500">{label}</div>
    </div>
  );
}