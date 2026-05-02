import { X, FileText, FileJson, FileCode } from 'lucide-react';
import { Tab as TabType, Language } from '../../types/tabs';

interface TabProps {
  tab: TabType;
  onClick: () => void;
  onClose: (e: React.MouseEvent) => void;
}

function getFileIcon(language: Language) {
  switch (language) {
    case 'json':
      return <FileJson size={14} />;
    case 'markdown':
      return <FileCode size={14} />;
    default:
      return <FileText size={14} />;
  }
}

export function Tab({ tab, onClick, onClose }: TabProps) {
  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClose(e);
  };

  return (
    <div
      className={`tab ${tab.isActive ? 'active' : ''} ${tab.isDirty ? 'dirty' : ''}`}
      onClick={onClick}
      onMouseDown={(e) => {
        // Middle mouse button to close
        if (e.button === 1) {
          e.preventDefault();
          onClose(e as unknown as React.MouseEvent);
        }
      }}
    >
      <span className="tab-icon">{getFileIcon(tab.language)}</span>
      <span className="tab-name" title={tab.fileName}>
        {tab.fileName}
      </span>
      <button
        className="tab-close"
        onClick={handleClose}
        title="Close tab (Click or Middle-click)"
      >
        <X size={12} />
      </button>
    </div>
  );
}
