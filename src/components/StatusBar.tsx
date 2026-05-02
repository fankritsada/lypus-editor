import { CheckCircle, AlertCircle, Type } from "lucide-react";
import { ValidationResult, getFileExtension } from "../utils/validation";

interface StatusBarProps {
  fileName: string;
  content: string;
  isDirty: boolean;
  validation: ValidationResult | null;
  autoSaveStatus: "idle" | "saving" | "saved" | "error";
}

export function StatusBar({
  fileName,
  content,
  isDirty,
  validation,
  autoSaveStatus,
}: StatusBarProps) {
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;
  const lineCount = content.split("\n").length;

  const ext = getFileExtension(fileName);

  const getFileBadgeClass = () => {
    switch (ext) {
      case "json":
        return "json";
      case "md":
      case "markdown":
        return "markdown";
      default:
        return "plaintext";
    }
  };

  const getFileTypeLabel = () => {
    switch (ext) {
      case "json":
        return "JSON";
      case "md":
      case "markdown":
        return "Markdown";
      default:
        return "Plain Text";
    }
  };

  return (
    <div className="status-bar">
      <div className="status-left">
        <span className="status-item" title={getFileTypeLabel()}>
          {fileName}
          {isDirty && <span className="status-indicator saving" />}
        </span>
        <span className={`status-badge ${getFileBadgeClass()}`}>
          {getFileTypeLabel()}
        </span>

        {validation && !validation.valid && (
          <span className="status-item error">
            <AlertCircle size={12} />
            {validation.error}
          </span>
        )}

        {validation?.valid && (
          <span className="status-item success">
            <CheckCircle size={12} />
            Valid
          </span>
        )}
      </div>

      <div className="status-right">
        <span className="status-item">
          <Type size={12} />
          {lineCount} lines · {wordCount} words · {charCount} chars
        </span>

        {autoSaveStatus === "saving" && (
          <span className="status-item">
            <span className="status-indicator saving" />
            Saving...
          </span>
        )}
        {autoSaveStatus === "saved" && (
          <span className="status-item success">
            <span className="status-indicator saved" />
            Saved
          </span>
        )}
        {autoSaveStatus === "error" && (
          <span className="status-item error">
            <span className="status-indicator error" />
            Save failed
          </span>
        )}
      </div>
    </div>
  );
}
