import { useMemo, useState, useCallback } from "react";
import { ChevronRight, ChevronDown, Copy, Search, X } from "lucide-react";

interface JsonPreviewProps {
  content: string;
}

interface JsonNodeProps {
  name: string;
  value: unknown;
  depth: number;
  path: string;
  expanded: Set<string>;
  onToggle: (path: string) => void;
  searchTerm: string;
}

function JsonNode({ name, value, depth, path, expanded, onToggle, searchTerm }: JsonNodeProps) {
  const currentPath = path ? `${path}.${name}` : name;
  const isExpandable = value !== null && typeof value === "object";
  const isExpanded = expanded.has(currentPath);
  const hasMatch = searchTerm && JSON.stringify(value).toLowerCase().includes(searchTerm.toLowerCase());

  const handleCopyValue = () => {
    navigator.clipboard.writeText(JSON.stringify(value, null, 2));
  };

  const handleCopyPath = () => {
    navigator.clipboard.writeText(currentPath);
  };

  const renderValue = () => {
    if (value === null) return <span className="json-null">null</span>;
    if (typeof value === "boolean") return <span className="json-boolean">{String(value)}</span>;
    if (typeof value === "number") return <span className="json-number">{value}</span>;
    if (typeof value === "string") return <span className="json-string">"{value}"</span>;
    return null;
  };

  const indent = depth * 16;

  if (!isExpandable) {
    return (
      <div className="json-node json-leaf" style={{ paddingLeft: indent }}>
        <span className={hasMatch ? "json-match" : ""}>
          <span className="json-key">"{name}"</span>
          <span className="json-colon">: </span>
          {renderValue()}
        </span>
        <button className="json-copy-btn" onClick={handleCopyValue} title="Copy value">
          <Copy size={12} />
        </button>
      </div>
    );
  }

  const isArray = Array.isArray(value);
  const entries = Object.entries(value as Record<string, unknown>);
  const isEmpty = entries.length === 0;

  return (
    <div className="json-node">
      <div className="json-branch-header" style={{ paddingLeft: indent }}>
        <button
          className="json-toggle-btn"
          onClick={() => onToggle(currentPath)}
          disabled={isEmpty}
        >
          {isEmpty ? (
            <span className="json-empty-space" />
          ) : isExpanded ? (
            <ChevronDown size={14} />
          ) : (
            <ChevronRight size={14} />
          )}
        </button>
        <span className={hasMatch ? "json-match" : ""}>
          <span className="json-key">"{name}"</span>
          <span className="json-colon">: </span>
          <span className="json-bracket">{isArray ? "[" : "{"}</span>
          {!isExpanded && !isEmpty && (
            <span className="json-ellipsis"> ...{entries.length} items...</span>
          )}
          {!isExpanded && <span className="json-bracket">{isArray ? "]" : "}"}</span>}
        </span>
        <button className="json-copy-btn" onClick={handleCopyPath} title="Copy path">
          <Copy size={12} />
        </button>
      </div>
      {isExpanded && !isEmpty && (
        <div className="json-children">
          {entries.map(([key, val]) => (
            <JsonNode
              key={key}
              name={key}
              value={val}
              depth={depth + 1}
              path={currentPath}
              expanded={expanded}
              onToggle={onToggle}
              searchTerm={searchTerm}
            />
          ))}
          <div style={{ paddingLeft: indent + 16 }}>
            <span className="json-bracket">{isArray ? "]" : "}"}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function JsonPreview({ content }: JsonPreviewProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["root"]));
  const [searchTerm, setSearchTerm] = useState("");

  const parsed = useMemo(() => {
    try {
      return JSON.parse(content);
    } catch {
      return null;
    }
  }, [content]);

  const handleToggle = useCallback((path: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  }, []);

  const expandAll = () => {
    if (!parsed) return;
    const allPaths = new Set<string>();
    const collectPaths = (obj: unknown, path: string) => {
      if (obj === null || typeof obj !== "object") return;
      allPaths.add(path);
      Object.entries(obj).forEach(([key, val]) => {
        collectPaths(val, path ? `${path}.${key}` : key);
      });
    };
    collectPaths(parsed, "root");
    setExpanded(allPaths);
  };

  const collapseAll = () => {
    setExpanded(new Set(["root"]));
  };

  if (!parsed) {
    return (
      <div className="preview-content json-preview">
        <div className="json-error">Invalid JSON</div>
        <pre className="json-raw">{content}</pre>
      </div>
    );
  }

  const entries = Object.entries(parsed);
  const isArray = Array.isArray(parsed);

  return (
    <div className="preview-content json-preview">
      <div className="json-toolbar">
        <div className="json-search">
          <Search size={14} />
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="json-clear-search" onClick={() => setSearchTerm("")}>
              <X size={14} />
            </button>
          )}
        </div>
        <div className="json-controls">
          <button onClick={expandAll}>Expand All</button>
          <button onClick={collapseAll}>Collapse All</button>
        </div>
      </div>
      <div className="json-tree-container">
        <div className="json-branch-header" style={{ paddingLeft: 0 }}>
          <button
            className="json-toggle-btn"
            onClick={() => handleToggle("root")}
          >
            {expanded.has("root") ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          <span className="json-bracket">{isArray ? "[" : "{"}</span>
          {!expanded.has("root") && entries.length > 0 && (
            <span className="json-ellipsis"> ...{entries.length} items...</span>
          )}
          {!expanded.has("root") && <span className="json-bracket">{isArray ? "]" : "}"}</span>}
        </div>
        {expanded.has("root") && (
          <div className="json-children">
            {entries.map(([key, val]) => (
              <JsonNode
                key={key}
                name={key}
                value={val}
                depth={1}
                path=""
                expanded={expanded}
                onToggle={handleToggle}
                searchTerm={searchTerm}
              />
            ))}
            <div style={{ paddingLeft: 16 }}>
              <span className="json-bracket">{isArray ? "]" : "}"}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
