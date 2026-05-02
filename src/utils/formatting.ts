export function formatJson(content: string, indent: number = 2): string {
  try {
    const parsed = JSON.parse(content);
    return JSON.stringify(parsed, null, indent);
  } catch (e) {
    // If JSON is invalid, return original content
    console.warn("Cannot format invalid JSON:", e);
    return content;
  }
}

export function formatMarkdown(content: string): string {
  let formatted = content;

  // Normalize headers (ensure space after #)
  formatted = formatted.replace(/^(#{1,6})([^#\s])/gm, "$1 $2");

  // Normalize list items (ensure space after -, *, or number.)
  formatted = formatted.replace(/^([\s]*)([-*])([^\s\-\*])/gm, "$1$2 $3");
  formatted = formatted.replace(/^([\s]*)(\d+\.)([^\s])/gm, "$1$2 $3");

  // Ensure blank line before headers (except at start of file)
  formatted = formatted.replace(/([^\n])\n(#{1,6}\s)/g, "$1\n\n$2");

  // Ensure blank line after headers
  formatted = formatted.replace(/^(#{1,6}.*)\n([^\n#])/gm, "$1\n\n$2");

  // Normalize code block fences (ensure language tag has no extra spaces)
  formatted = formatted.replace(/```\s+(\w+)\s*/g, "```$1\n");

  // Trim trailing whitespace from each line
  formatted = formatted
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n");

  // Ensure single newline at end of file
  formatted = formatted.trimEnd() + "\n";

  return formatted;
}
