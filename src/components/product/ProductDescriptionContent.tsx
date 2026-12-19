import type { ReactNode } from "react";

type Block =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[] };

/**
 * Normalizes single-line product copy from the database that uses inline
 * markdown bullets such as:
 *   "Intro sentence. - **Item A** – desc - **Item B** – desc"
 * into proper newline-separated markdown blocks.
 */
function normalizeContent(raw: string): string {
  let text = raw
    .replace(/\r\n?/g, "\n")
    .replace(/\\n/g, "\n")
    .trim();

  // Break inline bullet lists that follow punctuation or text before "- **Title**" or "– **Title**"
  text = text.replace(/\s+[-•]\s+(?=\*\*[^*]+\*\*)/g, "\n- ");

  // Handle a dangling trailing " -" before a newline or another bullet
  text = text.replace(/\s+-\s*\n-\s+/g, "\n- ");

  // Break inline numbered items like "1. First 2. Second" when preceded by sentence end
  text = text.replace(/([.!?])\s+(\d+[.)]\s+)/g, "$1\n$2");

  // Break markdown headings that weren't placed on their own line
  text = text.replace(/([^\n])\s+(#{2,6}\s+)/g, "$1\n\n$2");

  return text;
}

function isListItem(line: string) {
  return /^\s*(?:[-*+•]|\d+[.)])\s+/.test(line);
}

function parseBlocks(content: string): Block[] {
  const lines = normalizeContent(content).split("\n");
  const blocks: Block[] = [];
  let index = 0;

  while (index < lines.length) {
    const rawLine = lines[index];
    const line = rawLine.trim();

    if (!line || line === "-" || line === "•") {
      index += 1;
      continue;
    }

    const heading = line.match(/^#{1,6}\s+(.+)$/);
    if (heading) {
      blocks.push({ type: "heading", text: heading[1].trim() });
      index += 1;
      continue;
    }

    if (isListItem(rawLine)) {
      const items: string[] = [];
      const ordered = /^\s*\d+[.)]\s+/.test(rawLine);

      while (index < lines.length) {
        const current = lines[index];
        const trimmed = current.trim();
        if (!trimmed) break;

        if (isListItem(current)) {
          const cleaned = current
            .replace(/^\s*(?:[-*+•]|\d+[.)])\s+/, "")
            .replace(/\s+-\s*$/, "")
            .trim();
          if (cleaned) items.push(cleaned);
          index += 1;
          continue;
        }

        // Continuation line for the previous list item
        if (items.length > 0 && !/^#{1,6}\s+/.test(trimmed)) {
          items[items.length - 1] = `${items[items.length - 1]} ${trimmed}`;
          index += 1;
          continue;
        }

        break;
      }

      if (items.length > 0) {
        blocks.push({ type: "list", ordered, items });
      }
      continue;
    }

    const paragraph: string[] = [];
    while (
      index < lines.length &&
      lines[index].trim() &&
      lines[index].trim() !== "-" &&
      !/^#{1,6}\s+/.test(lines[index].trim()) &&
      !isListItem(lines[index])
    ) {
      paragraph.push(lines[index].trim().replace(/\s+-\s*$/, ""));
      index += 1;
    }

    const text = paragraph.join(" ").trim();
    if (text) {
      blocks.push({ type: "paragraph", text });
    }
  }

  return blocks;
}

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[\s\S]+?\*\*|\*[^*\n]+?\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-charcoal">
          {part.slice(2, -2).trim()}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={index} className="italic text-charcoal/90">
          {part.slice(1, -1).trim()}
        </em>
      );
    }
    return part;
  });
}

export function ProductDescriptionContent({
  content,
  className,
}: {
  content?: string | null;
  className?: string;
}) {
  if (!content?.trim()) return null;

  return (
    <div className={className}>
      {parseBlocks(content).map((block, index) => {
        if (block.type === "heading") {
          return (
            <h3
              key={index}
              className="pt-2 text-sm font-semibold text-charcoal font-heading"
            >
              {renderInline(block.text)}
            </h3>
          );
        }

        if (block.type === "list") {
          if (block.ordered) {
            return (
              <ol
                key={index}
                className="list-decimal space-y-2 pl-5 marker:font-semibold marker:text-forest"
              >
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex} className="leading-relaxed">
                    {renderInline(item)}
                  </li>
                ))}
              </ol>
            );
          }

          return (
            <ul
              key={index}
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 pt-1"
            >
              {block.items.map((item, itemIndex) => (
                <li
                  key={itemIndex}
                  className="flex items-start gap-2.5 rounded-xl bg-ivory/80 px-3.5 py-2.5 text-sm leading-relaxed text-charcoal/80"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest"
                  />
                  <span>{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={index} className="leading-relaxed">
            {renderInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}
