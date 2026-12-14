/**
 * Experience highlights may start with a short bold label, written in the
 * admin as `**Auto-dispatch.** About half of all shipments…`. The label lets a
 * reader scan a role like a set of sections. A highlight without the marker
 * renders as plain text, so older entries keep working unchanged.
 */
const LABEL_PATTERN = /^\*\*(.+?)\*\*\s*/;

export type ParsedHighlight = {
  label: string | null;
  body: string;
};

export function parseHighlight(text: string): ParsedHighlight {
  const match = LABEL_PATTERN.exec(text);
  if (!match) return { label: null, body: text };
  return { label: match[1].trim(), body: text.slice(match[0].length) };
}

/** The highlight as one plain sentence, for places that show text only. */
export function plainHighlight(text: string): string {
  const { label, body } = parseHighlight(text);
  return label ? `${label} ${body}` : body;
}
