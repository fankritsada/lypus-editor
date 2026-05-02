import { useMemo, useCallback } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { json } from "@codemirror/lang-json";
import { markdown } from "@codemirror/lang-markdown";
import { oneDark } from "@codemirror/theme-one-dark";
import { Extension } from "@codemirror/state";
import { detectLanguage } from "../../utils/validation";

interface CodeEditorProps {
  content: string;
  fileName: string;
  theme: "dark" | "light";
  onChange: (value: string) => void;
}

export function CodeEditor({ content, fileName, theme, onChange }: CodeEditorProps) {
  const languageExtension = useMemo<Extension[]>(() => {
    const lang = detectLanguage(fileName);
    switch (lang) {
      case "json":
        return [json()];
      case "markdown":
        return [markdown()];
      default:
        return [];
    }
  }, [fileName]);

  const extensions = useMemo(() => {
    const exts: Extension[] = [...languageExtension];
    if (theme === "dark") {
      exts.push(oneDark);
    }
    return exts;
  }, [languageExtension, theme]);

  const handleChange = useCallback(
    (value: string) => {
      onChange(value);
    },
    [onChange]
  );

  return (
    <div className="editor-container">
      <CodeMirror
        value={content}
        height="100%"
        theme={theme === "dark" ? "dark" : "light"}
        extensions={extensions}
        onChange={handleChange}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          highlightActiveLine: true,
          foldGutter: true,
          dropCursor: true,
          allowMultipleSelections: true,
          indentOnInput: true,
          bracketMatching: true,
          closeBrackets: true,
          autocompletion: true,
          highlightSelectionMatches: true,
          searchKeymap: true,
        }}
      />
    </div>
  );
}
