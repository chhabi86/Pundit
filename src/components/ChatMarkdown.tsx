import { chatMarkdownParts } from "@/lib/chat-markdown";

export function ChatMarkdown({ text }: { text: string }) {
  return (
    <>
      {chatMarkdownParts(text).map((part, index) =>
        part.type === "bold" ? <strong key={index}>{part.value}</strong> : <span key={index}>{part.value}</span>,
      )}
    </>
  );
}
