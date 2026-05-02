import { useState, useRef, useCallback, ReactNode } from "react";

interface SplitPaneProps {
  children: [ReactNode, ReactNode];
  initialSize?: number;
  minSize?: number;
}

export function SplitPane({ children, initialSize = 50, minSize = 100 }: SplitPaneProps) {
  const [size, setSize] = useState(initialSize);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback(() => {
    setIsDragging(true);
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const percentage = ((e.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.max(minSize, Math.min(100 - minSize, percentage));
      setSize(clamped);
    },
    [isDragging, minSize]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  return (
    <div
      ref={containerRef}
      className={`split-pane ${isDragging ? "dragging" : ""}`}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div className="split-pane-left" style={{ width: `${size}%` }}>
        {children[0]}
      </div>
      <div className="split-divider" onMouseDown={handleMouseDown} />
      <div className="split-pane-right" style={{ width: `${100 - size}%` }}>
        {children[1]}
      </div>
    </div>
  );
}
