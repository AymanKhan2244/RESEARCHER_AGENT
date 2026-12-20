/* ─────────────────────────────────────────
   Dossier Parser — extracts structured
   editorial findings, media, callouts &
   tables from backend Markdown output
───────────────────────────────────────── */

import type { AnalysisMode, LightboxImage } from "./types";

export type DossierSectionKind = "finding" | "snapshot" | "takeaway";

export type DossierSection = {
  id: string;
  index: number;
  kind: DossierSectionKind;
  title: string;
  body: string;
  calloutLabel?: string;
  calloutText?: string;
  images: LightboxImage[];
};

export type ParsedDossier = {
  mode: AnalysisMode;
  kind: "dossier" | "guardrail" | "error" | "plain";
  intro: string;
  sections: DossierSection[];
  images: LightboxImage[];
  wordCount: number;
  readTimeMin: number;
};

/** Remove leading decorative emojis/symbols from headings so typography stays clean */
function stripLeadingEmoji(raw: string): string {
  return raw
    .replace(
      /^[\p{Extended_Pictographic}\u2600-\u27BF\uFE0F\u200D🔹📈⚡🧭🎯⚠️🛑]+\s*/gu,
      ""
    )
    .trim();
}

/** Slugify heading for reliable jump-links in the Outline Inspector */
function makeSectionId(prefix: string, index: number, title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 36);
  return `${prefix}-${index}-${slug || "item"}`;
}

/** Auto-detect analysis mode from stored Markdown when reloading from SQLite */
export function detectAnalysisMode(
  content: string,
  explicitMode?: AnalysisMode
): AnalysisMode {
  if (explicitMode) return explicitMode;
  if (
    /Trend Momentum Snapshot/i.test(content) ||
    /###\s*📈/.test(content) ||
    /\*Market Impact:\*/i.test(content) ||
    /\*Signal & Drivers:\*/i.test(content)
  ) {
    return "market_trends";
  }
  if (
    /Signal-to-Noise Takeaway/i.test(content) ||
    /###\s*⚡/.test(content) ||
    /\*Why It Matters:\*/i.test(content) ||
    /\*Briefing:\*/i.test(content)
  ) {
    return "ai_news";
  }
  return "deep_research";
}

/** Extract markdown images and return clean body without raw image lines */
function extractImages(
  markdown: string,
  sectionTitle?: string
): { clean: string; images: LightboxImage[] } {
  const images: LightboxImage[] = [];
  const regex = /!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g;

  const clean = markdown
    .replace(regex, (_, alt: string, url: string) => {
      if (!images.some((i) => i.url === url)) {
        images.push({
          url: url.trim(),
          alt: (alt || sectionTitle || "Research visual").trim(),
          sectionTitle,
        });
      }
      return "";
    })
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return { clean, images };
}

/** Pull out trailing editorial callouts like *Market Impact:* or *Why It Matters:* */
function extractCallout(
  body: string
): { mainBody: string; calloutLabel?: string; calloutText?: string } {
  const match = body.match(
    /(?:^|\n)\s*\*{1,2}(Market Impact|Why It Matters):\*{1,2}\s*([\s\S]+?)(?=\n\s*\*{1,2}[A-Z]|\n---|$)/i
  );
  if (!match) return { mainBody: body };

  const mainBody = body.replace(match[0], "").trim();
  return {
    mainBody,
    calloutLabel: match[1].trim(),
    calloutText: match[2].trim(),
  };
}

/** Parse a full assistant Markdown response into an editorial dossier structure */
export function parseDossier(
  content: string,
  msgId: string,
  explicitMode?: AnalysisMode,
  explicitGuardrail?: boolean
): ParsedDossier {
  const trimmed = (content || "").trim();
  const mode = detectAnalysisMode(trimmed, explicitMode);
  const words = trimmed.split(/\s+/).filter(Boolean).length;
  const readTimeMin = Math.max(1, Math.round(words / 210));

  if (
    trimmed.startsWith("⚠️ **Connection Error**") ||
    trimmed.startsWith("🛑 **Research Cancelled**")
  ) {
    return {
      mode,
      kind: "error",
      intro: trimmed,
      sections: [],
      images: [],
      wordCount: words,
      readTimeMin,
    };
  }

  const looksLikeGuardrail =
    explicitGuardrail ||
    (!trimmed.includes("###") &&
      trimmed.length < 480 &&
      /\b(cannot|unable|not able|off-topic|inappropriate|restricted|guardrail|policy|violates)\b/i.test(
        trimmed
      ));

  if (looksLikeGuardrail) {
    return {
      mode,
      kind: "guardrail",
      intro: trimmed,
      sections: [],
      images: [],
      wordCount: words,
      readTimeMin,
    };
  }

  // Split by markdown level-3 headings (### ...)
  const parts = trimmed.split(/(?=^###\s+)/m);
  if (parts.length < 2) {
    const { clean, images } = extractImages(trimmed);
    return {
      mode,
      kind: "plain",
      intro: clean,
      sections: [],
      images,
      wordCount: words,
      readTimeMin,
    };
  }

  let intro = "";
  const sections: DossierSection[] = [];
  const allImages: LightboxImage[] = [];
  let findingCounter = 0;

  for (const part of parts) {
    const block = part.trim();
    if (!block) continue;

    if (!block.startsWith("###")) {
      const cleaned = block.replace(/^---\s*$/gm, "").trim();
      if (cleaned) {
        const { clean, images } = extractImages(cleaned);
        intro = intro ? `${intro}\n\n${clean}` : clean;
        allImages.push(...images);
      }
      continue;
    }

    const firstNewline = block.indexOf("\n");
    const rawHeading =
      firstNewline === -1
        ? block.replace(/^###\s+/, "").trim()
        : block.slice(0, firstNewline).replace(/^###\s+/, "").trim();
    const rawBody =
      firstNewline === -1
        ? ""
        : block
            .slice(firstNewline + 1)
            .replace(/\n---\s*$/g, "")
            .trim();

    const title = stripLeadingEmoji(rawHeading);

    let kind: DossierSectionKind = "finding";
    if (/trend momentum snapshot|momentum snapshot|summary table/i.test(title)) {
      kind = "snapshot";
    } else if (/signal-to-noise takeaway|key takeaway|bottom line/i.test(title)) {
      kind = "takeaway";
    }

    const { clean: bodyNoImgs, images } = extractImages(rawBody, title);
    allImages.push(...images);

    const { mainBody, calloutLabel, calloutText } =
      kind === "finding"
        ? extractCallout(bodyNoImgs)
        : { mainBody: bodyNoImgs, calloutLabel: undefined, calloutText: undefined };

    if (kind === "finding") {
      findingCounter += 1;
    }

    sections.push({
      id: makeSectionId(msgId.slice(0, 8), sections.length + 1, title),
      index: kind === "finding" ? findingCounter : 0,
      kind,
      title,
      body: mainBody.replace(/^---\s*$/gm, "").trim(),
      calloutLabel,
      calloutText,
      images,
    });
  }

  return {
    mode,
    kind: sections.length > 0 ? "dossier" : "plain",
    intro,
    sections,
    images: allImages,
    wordCount: words,
    readTimeMin,
  };
}

/** Check if a table cell looks like a directional trend signal */
export function getTrendDirectionStyle(
  text: string
): { label: string; className: string } | null {
  const clean = text.trim().toLowerCase();
  if (/bullish|rising|upward|accelerating|strong growth|surge|↑/.test(clean)) {
    return {
      label: text.trim(),
      className:
        "bg-[var(--mode-news-soft)] text-[var(--mode-news)] border border-[var(--mode-news-border)]",
    };
  }
  if (/bearish|declining|downward|cooling|headwind|contraction|↓/.test(clean)) {
    return {
      label: text.trim(),
      className:
        "bg-[var(--danger-soft)] text-[var(--danger)] border border-[var(--danger-border)]",
    };
  }
  if (/mixed|neutral|volatile|sideways|watch|cautious|steady|→|↔/.test(clean)) {
    return {
      label: text.trim(),
      className:
        "bg-[var(--mode-market-soft)] text-[var(--mode-market)] border border-[var(--mode-market-border)]",
    };
  }
  return null;
}
