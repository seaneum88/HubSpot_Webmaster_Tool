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
  createFaqSchema,
  extractFaqItems,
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
<h2>Can I paste this into HubSpot?</h2>
<p>Yes. The output removes unsafe tags, strips inline style clutter, and keeps semantic content.</p>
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

type OutputTab = CleanPreset | "faq" | "preview";

const outputTabs: Array<{
  value: OutputTab;
  label: string;
}> = [
  {
    value: "clean",
    label: "Clean HTML",
  },
  {
    value: "blog",
    label: "HubSpot Blog",
  },
  {
    value: "landing",
    label: "Landing Page",
  },
  {
    value: "email",
    label: "Email",
  },
  {
    value: "hubdb",
    label: "HubDB",
  },
  {
    value: "faq",
    label: "FAQ Schema",
  },
  {
    value: "preview",
    label: "Preview",
  },
];

type AiEnhancement = {
  improvedHtml: string;
  metaTitle: string;
  metaDescription: string;
  faqItems: Array<{
    question: string;
    answer: string;
  }>;
  warnings: string[];
};

const subscribe = () => {
  return () => {};
};

export function CleanHtmlTool() {
  const editorRef = useRef<HTMLDivElement | null>(null);

  const [inputHtml, setInputHtml] = useState(sampleInput);
  const [activeTab, setActiveTab] = useState<OutputTab>("blog");
  const [previewSize, setPreviewSize] = useState<"desktop" | "mobile">("desktop");
  const [copyStatus, setCopyStatus] = useState("Copy");
  const [aiResult, setAiResult] = useState<AiEnhancement | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [aiError, setAiError] = useState("");

  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const outputs = useMemo<Record<CleanPreset, string>>(() => {
    if (!isClient) {
      return {
        clean: "",
        blog: "",
        landing: "",
        email: "",
        hubdb: "",
      };
    }

    return {
      clean: cleanHtml(inputHtml, "clean"),
      blog: cleanHtml(inputHtml, "blog"),
      landing: cleanHtml(inputHtml, "landing"),
      email: cleanHtml(inputHtml, "email"),
      hubdb: cleanHtml(inputHtml, "hubdb"),
    };
  }, [inputHtml, isClient]);

  const faqSchema = useMemo(() => {
    if (!isClient) {
      return "";
    }

    return createFaqSchema(extractFaqItems(outputs.blog));
  }, [isClient, outputs.blog]);

  const activeHtml = activeTab === "faq" || activeTab === "preview" ? outputs.blog : outputs[activeTab];
  const activeOutput = activeTab === "faq" ? faqSchema : activeHtml;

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

    return analyzeHtml(outputs.blog);
  }, [isClient, outputs.blog]);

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
        overflow-wrap: anywhere;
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

      pre,
      code {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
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
  <body>${activeHtml}</body>
</html>
`;

  function handleEditorInput() {
    const nextHtml = editorRef.current?.innerHTML ?? "";
    setInputHtml(nextHtml);
    clearAiEnhancement();
  }

  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    event.preventDefault();

    const html = event.clipboardData.getData("text/html");
    const text = event.clipboardData.getData("text/plain");

    const nextHtml = html || plainTextToHtml(text);

    setInputHtml(nextHtml);
    clearAiEnhancement();

    if (editorRef.current) {
      editorRef.current.innerHTML = nextHtml;
    }
  }

  async function handleCopy() {
    const valueToCopy = activeTab === "preview" ? activeHtml : activeOutput;

    try {
      await navigator.clipboard.writeText(valueToCopy);
      setCopyStatus("Copied!");
      window.setTimeout(() => setCopyStatus("Copy"), 1500);
    } catch {
      setCopyStatus("Copy failed");
      window.setTimeout(() => setCopyStatus("Copy"), 1500);
    }
  }

  function handleDownload() {
    const valueToDownload = activeTab === "preview" ? activeHtml : activeOutput;
    const extension = activeTab === "faq" ? "json" : "html";
    const blob = new Blob([valueToDownload], {
      type:
        activeTab === "faq"
          ? "application/ld+json;charset=utf-8"
          : "text/html;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `hubspot-${activeTab}.${extension}`;
    link.click();

    URL.revokeObjectURL(url);
  }

  function clearAiEnhancement() {
    setAiResult(null);
    setAiError("");
  }

  async function handleAiEnhance() {
    const htmlToEnhance = outputs.blog;

    if (!htmlToEnhance.trim()) {
      setAiError("Add some content before using AI Enhance.");
      return;
    }

    setIsEnhancing(true);
    setAiError("");

    try {
      const response = await fetch("/api/ai-enhance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          html: htmlToEnhance,
        }),
      });

      const data: unknown = await response.json();

      if (!response.ok) {
        throw new Error(getApiErrorMessage(data));
      }

      if (!isAiEnhancement(data)) {
        throw new Error("AI enhancement returned an unexpected response.");
      }

      setAiResult(data);
    } catch (error) {
      setAiError(
        error instanceof Error ? error.message : "AI enhancement failed."
      );
    } finally {
      setIsEnhancing(false);
    }
  }

  function handleResetSample() {
    setInputHtml(sampleInput);
    clearAiEnhancement();

    if (editorRef.current) {
      editorRef.current.innerHTML = sampleInput;
    }
  }

  function handleClear() {
    setInputHtml("");
    clearAiEnhancement();

    if (editorRef.current) {
      editorRef.current.innerHTML = "";
    }
  }

  return (
    <section className="grid min-w-0 gap-5 overflow-hidden lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <div className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">Input</h2>
            <p className="mt-1 text-sm text-slate-600">
              Paste rich text or messy HTML here.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleResetSample}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Sample
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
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
            className="min-h-[430px] max-w-full overflow-auto rounded-md border border-slate-300 bg-white p-4 text-sm leading-7 text-slate-900 outline-none ring-emerald-200 transition focus:ring-4"
          />
        </div>

        <p className="mt-4 text-xs leading-5 text-slate-500">
          Raw pasted HTML is never rendered directly. The preview uses the cleaned output.
        </p>
      </div>

      <div className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">Output</h2>
            <p className="mt-1 text-sm text-slate-600">
              Pick a HubSpot-ready format, preview it, then copy.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Download
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              {copyStatus}
            </button>

            <button
              type="button"
              onClick={handleAiEnhance}
              disabled={isEnhancing || !outputs.blog.trim()}
              className="rounded-md bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isEnhancing ? "Enhancing..." : "AI Enhance"}
            </button>
          </div>
        </div>

        <div className="mt-5 grid min-w-0 grid-cols-5 gap-2 text-center text-xs">
          <Stat label="Words" value={stats.words} />
          <Stat label="Headings" value={stats.headings} />
          <Stat label="Links" value={stats.links} />
          <Stat label="Images" value={stats.images} />
          <Stat label="Tables" value={stats.tables} />
        </div>

        <div className="mt-5 flex min-w-0 flex-wrap gap-2 border-b border-slate-200 pb-3">
          {outputTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                activeTab === tab.value
                  ? "bg-slate-950 text-white"
                  : "border border-slate-300 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid min-w-0 gap-5">
          {activeTab !== "preview" && (
            <div className="min-w-0">
              <h3 className="mb-2 text-sm font-semibold text-slate-700">
                {activeTab === "faq" ? "JSON-LD" : "HTML"}
              </h3>

              <pre className="max-h-[320px] max-w-full overflow-auto rounded-md border border-slate-200 bg-slate-950 p-4 text-xs leading-6 text-emerald-100">
                <code>
                  {activeOutput ||
                    (activeTab === "faq"
                      ? "Add question-style H2 or H3 headings to generate FAQ schema."
                      : "Cleaned HTML will appear here.")}
                </code>
              </pre>
            </div>
          )}

          <div className="min-w-0">
            <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-sm font-semibold text-slate-700">Preview</h3>

              <div className="inline-flex w-fit rounded-md border border-slate-300 bg-slate-50 p-1">
                {(["desktop", "mobile"] as const).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setPreviewSize(size)}
                    className={`rounded px-3 py-1.5 text-xs font-medium capitalize ${
                      previewSize === size
                        ? "bg-white text-slate-950 shadow-sm"
                        : "text-slate-600"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-[420px] max-w-full overflow-auto rounded-md border border-slate-300 bg-white">
              <iframe
                title="Clean HTML preview"
                sandbox=""
                srcDoc={previewDocument}
                className={`block h-[380px] border-0 ${
                  previewSize === "mobile" ? "mx-auto w-[390px] max-w-full" : "w-full min-w-full"
                }`}
              />
            </div>
          </div>

          {aiError && (
            <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {aiError}
            </div>
          )}

          {aiResult && <AiEnhancementPanel result={aiResult} />}
        </div>
      </div>
    </section>
  );
}

function AiEnhancementPanel({ result }: { result: AiEnhancement }) {
  return (
    <div className="min-w-0 space-y-5 rounded-md border border-violet-200 bg-violet-50 p-5">
      <div>
        <h3 className="text-sm font-semibold text-violet-950">SEO title</h3>
        <p className="mt-2 text-sm leading-6 text-slate-700">
          {result.metaTitle || "No SEO title returned."}
        </p>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-violet-950">
          Meta description
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-700">
          {result.metaDescription || "No meta description returned."}
        </p>
      </div>

      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-violet-950">
          Improved HTML
        </h3>

        <pre className="mt-2 max-h-64 max-w-full overflow-auto rounded-md bg-slate-950 p-4 text-xs leading-6 text-violet-100">
          <code>{result.improvedHtml || "No improved HTML returned."}</code>
        </pre>
      </div>

      {result.faqItems.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-violet-950">
            Suggested FAQs
          </h3>

          <div className="mt-3 space-y-3">
            {result.faqItems.map((item, index) => (
              <div
                key={`${item.question}-${index}`}
                className="rounded-md border border-violet-100 bg-white p-4"
              >
                <p className="font-medium text-slate-950">{item.question}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.warnings.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-amber-800">Warnings</h3>

          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-700">
            {result.warnings.map((warning, index) => (
              <li key={`${warning}-${index}`}>{warning}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
      <div className="text-lg font-bold text-slate-950">{value}</div>
      <div className="mt-1 text-slate-500">{label}</div>
    </div>
  );
}

function getApiErrorMessage(data: unknown) {
  if (
    typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "string"
  ) {
    return data.error;
  }

  return "AI enhancement failed.";
}

function isAiEnhancement(value: unknown): value is AiEnhancement {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Partial<AiEnhancement>;

  return (
    typeof candidate.improvedHtml === "string" &&
    typeof candidate.metaTitle === "string" &&
    typeof candidate.metaDescription === "string" &&
    Array.isArray(candidate.faqItems) &&
    candidate.faqItems.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof item.question === "string" &&
        typeof item.answer === "string"
    ) &&
    Array.isArray(candidate.warnings) &&
    candidate.warnings.every((warning) => typeof warning === "string")
  );
}
