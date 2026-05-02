import { MarkdownPreview } from "./MarkdownPreview";
import { JsonPreview } from "./JsonPreview";
import { detectLanguage } from "../../utils/validation";

interface PreviewPaneProps {
  content: string;
  fileName: string;
}

export function PreviewPane({ content, fileName }: PreviewPaneProps) {
  const language = detectLanguage(fileName);

  return (
    <div className="preview-pane">
      <div className="preview-header">
        <span className="preview-title">Preview</span>
      </div>
      <div className="preview-body">
        {language === "markdown" && <MarkdownPreview content={content} />}
        {language === "json" && <JsonPreview content={content} />}
        {language === "plaintext" && (
          <div className="preview-content">
            <pre>{content}</pre>
          </div>
        )}
      </div>
    </div>
  );
}
