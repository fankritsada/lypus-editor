import { Save, SaveAll, FolderOpen, Sun, Moon, Eye, EyeOff, FilePlus, FileJson, FileText, AlignLeft, ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface ToolbarProps {
  isDirty: boolean;
  theme: "dark" | "light";
  showPreview: boolean;
  onNew: () => void;
  onNewJson: () => void;
  onNewMarkdown: () => void;
  onOpen: () => void;
  onSave: () => void;
  onSaveAs: () => void;
  onFormat: () => void;
  onToggleTheme: () => void;
  onTogglePreview: () => void;
}

export function Toolbar({
  isDirty,
  theme,
  showPreview,
  onNew,
  onNewJson,
  onNewMarkdown,
  onOpen,
  onSave,
  onSaveAs,
  onFormat,
  onToggleTheme,
  onTogglePreview,
}: ToolbarProps) {
  const [showNewMenu, setShowNewMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowNewMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="toolbar">
      <div className="toolbar-group">
        <div className="toolbar-dropdown" ref={menuRef}>
          <button
            className="toolbar-button primary with-text"
            onClick={() => setShowNewMenu(!showNewMenu)}
            title="New File (Ctrl+N)"
          >
            <FilePlus size={16} />
            <span>New</span>
            <ChevronDown size={14} />
          </button>
          {showNewMenu && (
            <div className="toolbar-dropdown-menu">
              <button
                className="toolbar-dropdown-item"
                onClick={() => {
                  onNew();
                  setShowNewMenu(false);
                }}
              >
                <FileText size={16} />
                <span>Plain Text</span>
              </button>
              <button
                className="toolbar-dropdown-item"
                onClick={() => {
                  onNewJson();
                  setShowNewMenu(false);
                }}
              >
                <FileJson size={16} />
                <span>JSON File</span>
              </button>
              <button
                className="toolbar-dropdown-item"
                onClick={() => {
                  onNewMarkdown();
                  setShowNewMenu(false);
                }}
              >
                <FileText size={16} />
                <span>Markdown File</span>
              </button>
            </div>
          )}
        </div>
        <button
          className="toolbar-button"
          onClick={onOpen}
          title="Open (Ctrl+O)"
        >
          <FolderOpen size={16} />
        </button>
        <button
          className="toolbar-button"
          onClick={onSave}
          disabled={!isDirty}
          title="Save (Ctrl+S)"
        >
          <Save size={16} />
          {isDirty && <span className="dirty-indicator">●</span>}
        </button>
        <button
          className="toolbar-button"
          onClick={onSaveAs}
          title="Save As (Ctrl+Shift+S)"
        >
          <SaveAll size={16} />
        </button>
        <button
          className="toolbar-button"
          onClick={onFormat}
          title="Format (Shift+Alt+F)"
        >
          <AlignLeft size={16} />
        </button>
      </div>

      <div className="toolbar-group">
        <button
          className="toolbar-button"
          onClick={onTogglePreview}
          title={showPreview ? "Hide Preview (Ctrl+P)" : "Show Preview (Ctrl+P)"}
        >
          {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
        <button
          className="toolbar-button"
          onClick={onToggleTheme}
          title={theme === "dark" ? "Light Mode (Ctrl+\\)" : "Dark Mode (Ctrl+\\)"}
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </div>
  );
}
