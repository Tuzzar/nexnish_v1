import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/seo/jsonld";

// Dynamic OG image generator — returns a 1200x630 SVG.
// SVG is Worker-safe (no sharp/canvas), fast, and cachable.
// Usage: /api/og?title=Hello&subtitle=World&tag=Blog

const W = 1200;
const H = 630;

const escapeXml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

function wrap(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length <= maxChars) {
      cur = (cur ? cur + " " : "") + w;
    } else {
      if (cur) lines.push(cur);
      cur = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length) {
    lines[maxLines - 1] = lines[maxLines - 1].replace(/.{0,3}$/, "…");
  }
  return lines;
}

function renderSvg(title: string, subtitle: string, tag: string) {
  const titleLines = wrap(title, 26, 3);
  const subLines = wrap(subtitle, 60, 2);
  const titleSize = titleLines.length >= 3 ? 76 : titleLines.length === 2 ? 92 : 108;
  const titleLineHeight = titleSize * 1.1;
  const titleStartY = 300 - ((titleLines.length - 1) * titleLineHeight) / 2;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0B0F1A"/>
      <stop offset="100%" stop-color="#1A1208"/>
    </linearGradient>
    <linearGradient id="sunset" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFB347"/>
      <stop offset="55%" stop-color="#FF8A2B"/>
      <stop offset="100%" stop-color="#F26A1F"/>
    </linearGradient>
    <radialGradient id="orb1" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FF8A2B" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#FF8A2B" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="orb2" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#F26A1F" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#F26A1F" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <circle cx="180" cy="120" r="360" fill="url(#orb1)"/>
  <circle cx="1050" cy="560" r="380" fill="url(#orb2)"/>

  <!-- grid -->
  <g stroke="#FFFFFF" stroke-opacity="0.04" stroke-width="1">
    ${Array.from({ length: 12 }, (_, i) => `<line x1="${i * 100}" y1="0" x2="${i * 100}" y2="${H}"/>`).join("")}
    ${Array.from({ length: 7 }, (_, i) => `<line x1="0" y1="${i * 100}" x2="${W}" y2="${i * 100}"/>`).join("")}
  </g>

  <!-- brand mark -->
  <g transform="translate(72 72)">
    <g transform="scale(0.9)">
      <path d="M14 16 Q14 12 18 12 L26 12 Q30 12 32 15 L54 49 L54 16 Q54 12 58 12 L62 12 Q66 12 66 16 L66 64 Q66 68 62 68 L54 68 Q50 68 48 65 L26 31 L26 64 Q26 68 22 68 L18 68 Q14 68 14 64 Z" fill="url(#sunset)"/>
    </g>
    <text x="80" y="52" font-family="Space Grotesk, Inter, system-ui, sans-serif" font-size="40" font-weight="700" fill="#F8FAFC">Nex<tspan fill="url(#sunset)">Nish</tspan></text>
  </g>

  ${
    tag
      ? `<g transform="translate(72 200)">
    <rect rx="999" ry="999" width="${Math.max(120, tag.length * 16 + 40)}" height="46" fill="#FFFFFF" fill-opacity="0.08" stroke="#FF8A2B" stroke-opacity="0.4"/>
    <text x="24" y="31" font-family="Inter, system-ui, sans-serif" font-size="20" font-weight="600" fill="#FFB347">${escapeXml(tag)}</text>
  </g>`
      : ""
  }

  <g font-family="Space Grotesk, Inter, system-ui, sans-serif" font-weight="700" fill="#F8FAFC">
    ${titleLines
      .map(
        (l, i) =>
          `<text x="72" y="${titleStartY + i * titleLineHeight}" font-size="${titleSize}" letter-spacing="-2">${escapeXml(l)}</text>`,
      )
      .join("")}
  </g>

  <g font-family="Inter, system-ui, sans-serif" font-size="28" fill="#CBD5E1">
    ${subLines
      .map((l, i) => `<text x="72" y="${H - 120 + i * 40}">${escapeXml(l)}</text>`)
      .join("")}
  </g>

  <text x="${W - 72}" y="${H - 56}" text-anchor="end" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="600" fill="#FF8A2B">${new URL(SITE_URL).host}</text>
</svg>`;
}

export const Route = createFileRoute("/api/og")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const clamp = (v: string | null, max: number) => (v ?? "").slice(0, max).trim();
        const title = clamp(url.searchParams.get("title"), 120) || "NexNish";
        const subtitle =
          clamp(url.searchParams.get("subtitle"), 200) ||
          "Digital Products, Services & Free Tools";
        const tag = clamp(url.searchParams.get("tag"), 32);

        const svg = renderSvg(title, subtitle, tag);
        return new Response(svg, {
          headers: {
            "Content-Type": "image/svg+xml; charset=utf-8",
            "Cache-Control": "public, max-age=86400, s-maxage=86400, immutable",
          },
        });
      },
    },
  },
});
