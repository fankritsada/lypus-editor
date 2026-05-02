import { Clock, X } from "lucide-react";
import { RecentFile } from "../types/tabs";

interface RecentFilesProps {
  recentFiles: RecentFile[];
  onOpenFile: (path: string) => void;
  onRemoveFile: (path: string) => void;
}

export function RecentFiles({
  recentFiles,
  onOpenFile,
  onRemoveFile,
}: RecentFilesProps) {
  if (recentFiles.length === 0) {
    return null;
  }

  return (
    <div className="recent-files">
      <div className="recent-files-header">
        <Clock size={14} />
        <span>Recent Files</span>
      </div>
      <ul className="recent-files-list">
        {recentFiles.map((file) => (
          <li key={file.path} className="recent-file-item">
            <button
              className="recent-file-button"
              onClick={() => onOpenFile(file.path)}
              title={file.path}
            >
              <span className="recent-file-name">{file.name}</span>
            </button>
            <button
              className="recent-file-remove"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveFile(file.path);
              }}
              title="Remove from recent"
            >
              <X size={12} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
