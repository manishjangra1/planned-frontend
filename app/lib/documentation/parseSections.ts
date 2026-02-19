/**
 * Parses project documentation markdown into clearly defined sections.
 * Sections are used for retrieval only; the full document is never sent to the model.
 */

import type { DocumentationSection } from './types';

/** Split markdown by ## and ### headings so each block has a clear section title */
const SECTION_HEADING = /^(#{2,3})\s+(.+)$/m;

/** Derive a stable id from a section title (e.g. "6.9 Vault (Encrypted Storage)" -> "vault") */
function sectionTitleToId(title: string): string {
  const cleaned = title
    .replace(/^\d+(\.\d+)*\.?\s*/, '') // "6.9 " or "8.3 "
    .replace(/\s*\([^)]*\)\s*$/, '')   // "(Encrypted Storage)"
    .trim();
  const slug = cleaned
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (slug) return slug;
  return title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

/** Extract keywords from title and first line of content for matching */
function extractKeywords(title: string, content: string): string[] {
  const fromTitle = title
    .replace(/^\d+(\.\d+)*\.?\s*/, '')
    .toLowerCase()
    .split(/[\s(),/]+/)
    .filter((w) => w.length > 1 && !/^(the|and|for|with|from|how|what|why|is|are|can|does|do)$/.test(w));
  const firstLine = content.split('\n').find((l) => l.trim().length > 10) ?? '';
  const fromFirst = firstLine
    .toLowerCase()
    .replace(/[#*_`]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3)
    .slice(0, 15);
  const combined = [...new Set([...fromTitle, ...fromFirst])];
  return combined.filter(Boolean);
}

/**
 * Parse full markdown into sections. Each section has id, title, keywords, and content.
 * Does not expose or return the full document.
 */
export function parseDocumentationSections(markdown: string): DocumentationSection[] {
  const sections: DocumentationSection[] = [];
  const blocks = markdown.split(/(?=^#{2,3}\s)/m).filter((b) => b.trim());

  for (const block of blocks) {
    const match = block.match(/^(#{2,3})\s+(.+?)(?:\n|$)/);
    if (!match) continue;
    const title = match[2].trim();
    const content = block.replace(/^#{2,3}\s+.+?\n?/, '').trim();
    if (content.length < 20) continue;

    const id = sectionTitleToId(title);
    const keywords = extractKeywords(title, content);
    sections.push({
      id,
      title,
      keywords,
      content,
    });
  }

  return sections;
}
