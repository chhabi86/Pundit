export type ChatMarkdownPart = { type: "text" | "bold"; value: string };

/** Split a chat answer into plain text and **bold** spans. HTML is left as text. */
export function chatMarkdownParts(text: string): ChatMarkdownPart[] {
  const parts: ChatMarkdownPart[] = [];
  const pattern = /\*\*([^*]+)\*\*/g;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > cursor) parts.push({ type: "text", value: text.slice(cursor, index) });
    parts.push({ type: "bold", value: match[1] });
    cursor = index + match[0].length;
  }
  if (cursor < text.length) parts.push({ type: "text", value: text.slice(cursor) });
  return parts.length ? parts : [{ type: "text", value: text }];
}
