export interface ValidationResult {
  valid: boolean;
  error?: string;
  position?: number;
}

export function validateJson(content: string): ValidationResult {
  try {
    JSON.parse(content);
    return { valid: true };
  } catch (e) {
    if (e instanceof SyntaxError) {
      const match = e.message.match(/position (\d+)/);
      const position = match ? parseInt(match[1], 10) : undefined;
      return {
        valid: false,
        error: e.message,
        position,
      };
    }
    return { valid: false, error: "Invalid JSON" };
  }
}

export function validateMarkdown(content: string): ValidationResult {
  const errors: string[] = [];

  const codeBlockMatches = content.match(/```/g);
  if (codeBlockMatches && codeBlockMatches.length % 2 !== 0) {
    errors.push("Unclosed code block detected");
  }

  const lines = content.split("\n");
  let inCodeBlock = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("```")) {
      inCodeBlock = !inCodeBlock;
    }
    if (!inCodeBlock) {
      const headerMatch = line.match(/^(#{1,6})\s/);
      if (headerMatch && line.length > headerMatch[1].length + 1) {
        continue;
      }
    }
  }

  if (errors.length > 0) {
    return { valid: false, error: errors.join("; ") };
  }

  return { valid: true };
}

export function getFileExtension(filename: string): string {
  const match = filename.match(/\.([^.]+)$/);
  return match ? match[1].toLowerCase() : "";
}

export function detectLanguage(filename: string): "json" | "markdown" | "plaintext" {
  const ext = getFileExtension(filename);
  switch (ext) {
    case "json":
      return "json";
    case "md":
    case "markdown":
      return "markdown";
    default:
      return "plaintext";
  }
}
