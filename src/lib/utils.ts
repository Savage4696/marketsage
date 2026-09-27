import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Removes distracting asterisks, hashes, and noisy markdown artifacts
 * while preserving structured table pipes and numerical formatting.
 */
export function cleanResearchText(raw: string): string {
  if (!raw) return '';
  let text = raw;
  // Convert list markers (* or -) to clean bullet symbol •
  text = text.replace(/^[ \t]*[\*\-]\s+/gm, '• ');
  // Remove bold/italic stars: ***text*** -> text, **text** -> text, *text* -> text
  text = text.replace(/\*\*\*([^*\n]+)\*\*\*/g, '$1');
  text = text.replace(/\*\*([^*\n]+)\*\*/g, '$1');
  text = text.replace(/\*([^*\n]+)\*/g, '$1');
  // Strip any remaining orphan asterisks
  text = text.replace(/(^|\s)\*+(\s|$)/g, '$1$2');
  text = text.replace(/\*/g, '');
  // Strip markdown hashtags from section headers (e.g. ### Header -> Header)
  text = text.replace(/^#{1,6}\s+/gm, '');
  // Clean backticks
  text = text.replace(/`{1,3}/g, '');
  // Clean redundant blank lines
  text = text.replace(/\n{3,}/g, '\n\n');
  return text.trim();
}

export type ParsedResearchSection =
  | {
      type: 'text';
      content: string;
    }
  | {
      type: 'table';
      headers: string[];
      rows: string[][];
    };

/**
 * Parses cleaned research output into structured sections (text paragraphs vs data tables).
 */
export function parseResearchContent(raw: string): ParsedResearchSection[] {
  const cleaned = cleanResearchText(raw);
  const lines = cleaned.split('\n');
  const sections: ParsedResearchSection[] = [];
  let currentTable: string[] | null = null;
  let currentText: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    // Detect table rows: must contain '|' and have at least 2 pipes
    if (trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.split('|').length >= 3) {
      if (currentText.length > 0) {
        const textContent = currentText.join('\n').trim();
        if (textContent.length > 0) {
          sections.push({ type: 'text', content: textContent });
        }
        currentText = [];
      }
      if (!currentTable) {
        currentTable = [];
      }
      currentTable.push(trimmed);
    } else {
      if (currentTable) {
        const tableObj = formatRawTable(currentTable);
        if (tableObj) sections.push(tableObj);
        currentTable = null;
      }
      currentText.push(line);
    }
  }

  if (currentTable) {
    const tableObj = formatRawTable(currentTable);
    if (tableObj) sections.push(tableObj);
  }
  if (currentText.length > 0) {
    const textContent = currentText.join('\n').trim();
    if (textContent.length > 0) {
      sections.push({ type: 'text', content: textContent });
    }
  }

  return sections;
}

function formatRawTable(rawLines: string[]): ParsedResearchSection | null {
  // Filter out markdown divider lines like |:---|:---|:---|
  const contentLines = rawLines.filter((l) => !/^\|[\s\-:|]+\|$/.test(l));
  if (contentLines.length === 0) return null;

  const parsed = contentLines.map((l) =>
    l
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim())
  );

  const headers = parsed[0] || [];
  const rows = parsed.slice(1).filter((r) => r.some((c) => c.length > 0));

  if (headers.length === 0 && rows.length === 0) return null;

  return {
    type: 'table',
    headers,
    rows,
  };
}
