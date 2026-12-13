import { parseHighlight } from "@/lib/highlight";

/** One experience highlight, with its optional `**Label.**` shown in bold. */
export function HighlightText({ text }: { text: string }) {
  const { label, body } = parseHighlight(text);
  if (!label) return <>{body}</>;
  return (
    <>
      <strong className="font-medium text-foreground">{label}</strong> {body}
    </>
  );
}
