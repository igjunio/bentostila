export interface HelpSection {
  title: string;
  body: string;
  raw: string;
}

export interface ParsedHelp {
  intro: string;
  sections: HelpSection[];
  hasSteps: boolean;
}

/**
 * Splits `ajuda_md` automatically by `###` headings so the UI can reveal
 * the guided explanation progressively step by step without giving away the answer.
 */
export function parseProgressiveHelp(markdown: string): ParsedHelp {
  const normalized = markdown.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return { intro: '', sections: [], hasSteps: false };
  }

  const lines = normalized.split('\n');
  const introLines: string[] = [];
  const sections: HelpSection[] = [];

  let currentTitle: string | null = null;
  let currentBodyLines: string[] = [];

  const flushSection = () => {
    if (currentTitle !== null) {
      const body = currentBodyLines.join('\n').trim();
      sections.push({
        title: currentTitle,
        body,
        raw: `### ${currentTitle}\n\n${body}`.trim(),
      });
    }
  };

  for (const line of lines) {
    const match = line.match(/^###\s+(.+)$/);
    if (match) {
      flushSection();
      currentTitle = match[1].trim();
      currentBodyLines = [];
    } else if (currentTitle === null) {
      introLines.push(line);
    } else {
      currentBodyLines.push(line);
    }
  }

  flushSection();

  return {
    intro: introLines.join('\n').trim(),
    sections,
    hasSteps: sections.length > 0,
  };
}
