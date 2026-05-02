import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { useMemo, useState, useCallback } from "react";
import { Copy, Check, List } from "lucide-react";

interface MarkdownPreviewProps {
  content: string;
}

interface TocItem {
  level: number;
  text: string;
  id: string;
}

function CodeBlock({ inline, className, children, ...props }: any) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(String(children).replace(/\n$/, ""));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [children]);

  if (inline) {
    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  }

  return (
    <div className="code-block-wrapper">
      <button className="code-copy-btn" onClick={handleCopy} title="Copy code">
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
      <code className={className} {...props}>
        {children}
      </code>
    </div>
  );
}

export function MarkdownPreview({ content }: MarkdownPreviewProps) {
  const [showToc, setShowToc] = useState(true);

  const toc = useMemo(() => {
    const items: TocItem[] = [];
    const lines = content.split("\n");
    lines.forEach((line) => {
      const match = line.match(/^(#{1,6})\s+(.+)$/);
      if (match) {
        const level = match[1].length;
        const text = match[2].trim();
        const id = text.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
        items.push({ level, text, id });
      }
    });
    return items;
  }, [content]);

  const scrollToHeading = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="preview-content markdown-preview">
      {toc.length > 0 && (
        <div className={`markdown-toc ${showToc ? "expanded" : "collapsed"}`}>
          <div className="toc-header" onClick={() => setShowToc(!showToc)}>
            <List size={16} />
            <span>Table of Contents</span>
            <span className="toc-toggle">{showToc ? "−" : "+"}</span>
          </div>
          {showToc && (
            <ul className="toc-list">
              {toc.map((item, index) => (
                <li
                  key={index}
                  className={`toc-item level-${item.level}`}
                  style={{ paddingLeft: (item.level - 1) * 12 }}
                >
                  <button onClick={() => scrollToHeading(item.id)}>{item.text}</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className="markdown-body">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight]}
          components={{
            code: CodeBlock,
            h1: ({ children }) => {
              const id = String(children).toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
              return <h1 id={id}>{children}</h1>;
            },
            h2: ({ children }) => {
              const id = String(children).toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
              return <h2 id={id}>{children}</h2>;
            },
            h3: ({ children }) => {
              const id = String(children).toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
              return <h3 id={id}>{children}</h3>;
            },
            h4: ({ children }) => {
              const id = String(children).toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
              return <h4 id={id}>{children}</h4>;
            },
            h5: ({ children }) => {
              const id = String(children).toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
              return <h5 id={id}>{children}</h5>;
            },
            h6: ({ children }) => {
              const id = String(children).toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
              return <h6 id={id}>{children}</h6>;
            },
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
