export type CleanPreset = "clean" | "blog" | "landing" | "email" | "hubdb";

export type HtmlStats = {
  words: number;
  headings: number;
  links: number;
  images: number;
  tables: number;
};

const removeTags = new Set([
  "script",
  "style",
  "meta",
  "link",
  "object",
  "embed",
  "iframe",
  "form",
  "input",
  "button",
  "textarea",
  "select",
  "option",
  "svg",
  "canvas",
  "xml",
]);

const allowedTags = new Set([
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "ul",
  "ol",
  "li",
  "strong",
  "em",
  "a",
  "br",
  "blockquote",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "img",
  "code",
  "pre",
  "hr",
]);

const inlineTags = new Set(["strong", "em", "a", "code", "br", "img"]);

const blockTags = new Set([
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "ul",
  "ol",
  "li",
  "blockquote",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "pre",
  "hr",
]);

const keepEmptyTags = new Set(["br", "hr", "img", "td", "th"]);

export function cleanHtml(input: string, preset: CleanPreset = "blog") {
  if (typeof window === "undefined") {
    return "";
  }

  const preparedInput = prepareInput(input);
  const parser = new window.DOMParser();
  const document = parser.parseFromString(preparedInput, "text/html");

  sanitizeTree(document.body);

  let output = document.body.innerHTML.trim();

  output = normalizeHeadings(output, preset);

  if (preset === "blog") {
    output = wrapTables(output);
  }

  if (preset === "landing") {
    output = wrapTables(output);

    output = `
<section class="content-section">
  <div class="content-wrapper">
${indentHtml(formatHtml(output), 4)}
  </div>
</section>
`.trim();
  }

  if (preset === "email") {
    output = removeUnsupportedEmailMarkup(output);
  }

  if (preset === "hubdb") {
    output = removeLayoutWrappers(output);
  }

  return formatHtml(output);
}

export function analyzeHtml(html: string): HtmlStats {
  if (typeof window === "undefined" || !html.trim()) {
    return {
      words: 0,
      headings: 0,
      links: 0,
      images: 0,
      tables: 0,
    };
  }

  const parser = new window.DOMParser();
  const document = parser.parseFromString(html, "text/html");
  const text = document.body.textContent?.trim() ?? "";

  return {
    words: text ? text.split(/\s+/).filter(Boolean).length : 0,
    headings: document.body.querySelectorAll("h1,h2,h3,h4,h5,h6").length,
    links: document.body.querySelectorAll("a").length,
    images: document.body.querySelectorAll("img").length,
    tables: document.body.querySelectorAll("table").length,
  };
}

export type FaqItem = {
  question: string;
  answer: string;
};

export function extractFaqItems(html: string): FaqItem[] {
  if (typeof window === "undefined" || !html.trim()) {
    return [];
  }

  const parser = new window.DOMParser();
  const document = parser.parseFromString(html, "text/html");
  const questions = Array.from(document.body.querySelectorAll("h2,h3"))
    .map((heading) => {
      const question = heading.textContent?.trim() ?? "";

      if (!question || !question.endsWith("?")) {
        return null;
      }

      const answerParts: string[] = [];
      let sibling = heading.nextElementSibling;

      while (sibling && !/^H[2-3]$/.test(sibling.tagName)) {
        const text = sibling.textContent?.trim();

        if (text) {
          answerParts.push(text);
        }

        sibling = sibling.nextElementSibling;
      }

      const answer = answerParts.join(" ").replace(/\s+/g, " ").trim();

      if (!answer) {
        return null;
      }

      return { question, answer };
    })
    .filter((item): item is FaqItem => Boolean(item));

  return questions.slice(0, 8);
}

export function createFaqSchema(items: FaqItem[]) {
  if (items.length === 0) {
    return "";
  }

  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: items.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
    null,
    2
  );
}

export function plainTextToHtml(text: string) {
  const safeText = escapeHtml(text.trim());

  if (!safeText) {
    return "";
  }

  const blocks = safeText
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return blocks
    .map((block) => {
      const lines = block.split("\n").map((line) => line.trim());

      const looksLikeList = lines.every((line) => /^[-*•]\s+/.test(line));

      if (looksLikeList) {
        const items = lines
          .map((line) => line.replace(/^[-*•]\s+/, ""))
          .map((line) => `<li>${line}</li>`)
          .join("");

        return `<ul>${items}</ul>`;
      }

      return `<p>${lines.join("<br>")}</p>`;
    })
    .join("");
}

function prepareInput(input: string) {
  const trimmed = input.trim();

  if (!trimmed) {
    return "";
  }

  const looksLikeHtml = /<\/?[a-z][\s\S]*>/i.test(trimmed);

  if (!looksLikeHtml) {
    return plainTextToHtml(trimmed);
  }

  return trimmed
    .replace(/<!\[if[\s\S]*?<!\[endif\]>/gi, "")
    .replace(/<!--\[if[\s\S]*?<!\[endif\]-->/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<o:p>\s*<\/o:p>/gi, "")
    .replace(/<\/?o:p[^>]*>/gi, "")
    .replace(/<\/?st1:[^>]*>/gi, "")
    .replace(/<\/?w:[^>]*>/gi, "")
    .replace(/\sclass=(["']?)Mso[a-zA-Z0-9_-]*\1/gi, "")
    .replace(/\s*mso-[^:]+:[^;"']+;?/gi, "")
    .replace(/\s*margin(?:-[^:]+)?:[^;"']+;?/gi, "")
    .replace(/\s*font(?:-[^:]+)?:[^;"']+;?/gi, "")
    .replace(/\s*line-height:[^;"']+;?/gi, "")
    .replace(/&nbsp;/gi, " ");
}

function sanitizeTree(root: HTMLElement) {
  const elements = Array.from(root.querySelectorAll("*"));

  for (const element of elements) {
    if (!element.parentElement) {
      continue;
    }

    let currentElement = element as HTMLElement;
    const originalTag = currentElement.tagName.toLowerCase();

    if (removeTags.has(originalTag)) {
      currentElement.remove();
      continue;
    }

    if (originalTag === "b") {
      currentElement = replaceTag(currentElement, "strong");
    }

    if (originalTag === "i") {
      currentElement = replaceTag(currentElement, "em");
    }

    if (originalTag === "u") {
      currentElement = replaceTag(currentElement, "em");
    }

    const tag = currentElement.tagName.toLowerCase();

    if (tag === "h1") {
      currentElement = replaceTag(currentElement, "h2");
    }

    if (tag === "h5" || tag === "h6") {
      currentElement = replaceTag(currentElement, "h4");
    }

    const nextTag = currentElement.tagName.toLowerCase();

    if (nextTag === "div") {
      if (hasBlockChild(currentElement)) {
        unwrapElement(currentElement);
        continue;
      }

      currentElement = replaceTag(currentElement, "p");
    }

    if (tag === "span" || tag === "font") {
      unwrapElement(currentElement);
      continue;
    }

    const normalizedTag = currentElement.tagName.toLowerCase();

    if (!allowedTags.has(normalizedTag)) {
      unwrapElement(currentElement);
      continue;
    }

    cleanAttributes(currentElement);
  }

  removeEmptyElements(root);
}

function cleanAttributes(element: HTMLElement) {
  const tag = element.tagName.toLowerCase();

  const href = element.getAttribute("href");
  const src = element.getAttribute("src");
  const alt = element.getAttribute("alt");
  const title = element.getAttribute("title");
  const colspan = element.getAttribute("colspan");
  const rowspan = element.getAttribute("rowspan");

  for (const attribute of Array.from(element.attributes)) {
    element.removeAttribute(attribute.name);
  }

  if (tag === "a" && href && isSafeUrl(href)) {
    element.setAttribute("href", href.trim());

    if (title) {
      element.setAttribute("title", title.trim());
    }

    if (/^https?:\/\//i.test(href)) {
      element.setAttribute("rel", "noopener");
    }
  }

  if (tag === "img" && src && isSafeImageUrl(src)) {
    element.setAttribute("src", src.trim());
    element.setAttribute("alt", alt?.trim() || "");
  }

  if ((tag === "td" || tag === "th") && colspan && /^\d+$/.test(colspan)) {
    element.setAttribute("colspan", colspan);
  }

  if ((tag === "td" || tag === "th") && rowspan && /^\d+$/.test(rowspan)) {
    element.setAttribute("rowspan", rowspan);
  }
}

function isSafeUrl(url: string) {
  const trimmed = url.trim();

  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("./") ||
    trimmed.startsWith("../")
  ) {
    return true;
  }

  try {
    const parsedUrl = new URL(trimmed, window.location.origin);

    return ["http:", "https:", "mailto:", "tel:"].includes(parsedUrl.protocol);
  } catch {
    return false;
  }
}

function isSafeImageUrl(url: string) {
  const trimmed = url.trim();

  if (trimmed.startsWith("/") || trimmed.startsWith("./")) {
    return true;
  }

  try {
    const parsedUrl = new URL(trimmed, window.location.origin);

    return ["http:", "https:"].includes(parsedUrl.protocol);
  } catch {
    return false;
  }
}

function replaceTag(element: HTMLElement, newTagName: string) {
  const replacement = element.ownerDocument.createElement(newTagName);

  while (element.firstChild) {
    replacement.appendChild(element.firstChild);
  }

  element.replaceWith(replacement);

  return replacement;
}

function unwrapElement(element: HTMLElement) {
  const parent = element.parentElement;

  if (!parent) {
    return;
  }

  while (element.firstChild) {
    parent.insertBefore(element.firstChild, element);
  }

  element.remove();
}

function hasBlockChild(element: HTMLElement) {
  return Array.from(element.children).some((child) =>
    blockTags.has(child.tagName.toLowerCase())
  );
}

function removeEmptyElements(root: HTMLElement) {
  let removedSomething = true;

  while (removedSomething) {
    removedSomething = false;

    const elements = Array.from(root.querySelectorAll("*")).reverse();

    for (const element of elements) {
      const tag = element.tagName.toLowerCase();

      if (keepEmptyTags.has(tag)) {
        continue;
      }

      const hasChildren = element.children.length > 0;
      const hasText = Boolean(element.textContent?.trim());

      if (!hasChildren && !hasText) {
        element.remove();
        removedSomething = true;
      }
    }
  }
}

function wrapTables(html: string) {
  if (typeof window === "undefined" || !html.trim()) {
    return html;
  }

  const parser = new window.DOMParser();
  const document = parser.parseFromString(html, "text/html");

  for (const table of Array.from(document.body.querySelectorAll("table"))) {
    if (table.parentElement?.classList.contains("hs-table-wrapper")) {
      continue;
    }

    const wrapper = document.createElement("div");
    wrapper.className = "hs-table-wrapper";
    table.replaceWith(wrapper);
    wrapper.appendChild(table);
  }

  return document.body.innerHTML;
}

function removeLayoutWrappers(html: string) {
  return html
    .replace(/<section[^>]*>/g, "")
    .replace(/<\/section>/g, "")
    .replace(/<div class="(?:hs-)?content-wrapper">/g, "")
    .replace(/<div class="hs-table-wrapper">/g, "")
    .replace(/<\/div>/g, "");
}

function removeUnsupportedEmailMarkup(html: string) {
  if (typeof window === "undefined" || !html.trim()) {
    return html;
  }

  const parser = new window.DOMParser();
  const document = parser.parseFromString(html, "text/html");

  for (const element of Array.from(document.body.querySelectorAll("img,pre,code,hr"))) {
    element.remove();
  }

  for (const table of Array.from(document.body.querySelectorAll("table"))) {
    unwrapElement(table as HTMLElement);
  }

  return document.body.innerHTML;
}

function normalizeHeadings(html: string, preset: CleanPreset) {
  if (typeof window === "undefined" || !html.trim()) {
    return html;
  }

  const parser = new window.DOMParser();
  const document = parser.parseFromString(html, "text/html");

  for (const heading of Array.from(document.body.querySelectorAll("h1"))) {
    replaceTag(heading as HTMLElement, preset === "clean" ? "h1" : "h2");
  }

  for (const heading of Array.from(document.body.querySelectorAll("h5,h6"))) {
    replaceTag(heading as HTMLElement, "h4");
  }

  return document.body.innerHTML;
}

function formatHtml(html: string) {
  const compact = html
    .replace(/\s+/g, " ")
    .replace(/>\s+</g, "><")
    .trim();

  if (!compact) {
    return "";
  }

  const lines = compact.replace(/></g, ">\n<").split("\n");

  let indent = 0;
  const formatted: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (/^<\/[^>]+>/.test(line)) {
      indent = Math.max(indent - 2, 0);
    }

    formatted.push(`${" ".repeat(indent)}${line}`);

    const tagName = line.match(/^<\/?([a-z0-9-]+)/i)?.[1]?.toLowerCase();
    const isOpeningTag = /^<[^/!][^>]*>$/.test(line);
    const hasClosingTagOnSameLine = /<\/[^>]+>$/.test(line);
    const isVoidTag = /^<(br|hr|img)\b/i.test(line);
    const isInlineTag = tagName ? inlineTags.has(tagName) : false;

    if (isOpeningTag && !hasClosingTagOnSameLine && !isVoidTag && !isInlineTag) {
      indent += 2;
    }
  }

  return formatted.join("\n");
}

function indentHtml(html: string, spaces: number) {
  return html
    .split("\n")
    .map((line) => `${" ".repeat(spaces)}${line}`)
    .join("\n");
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
