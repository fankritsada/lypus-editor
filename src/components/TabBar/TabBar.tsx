import { Plus, RotateCcw } from 'lucide-react';
import { Tab as TabType, ClosedTab } from '../../types/tabs';
import { Tab } from './Tab';

interface TabBarProps {
  tabs: TabType[];
  closedTabs: ClosedTab[];
  canCreateTab: boolean;
  onTabClick: (id: string) => void;
  onTabClose: (id: string) => void;
  onNewTab: () => void;
  onRestoreTab: (id: string) => void;
}

export function TabBar({
  tabs,
  closedTabs,
  canCreateTab,
  onTabClick,
  onTabClose,
  onNewTab,
  onRestoreTab,
}: TabBarProps) {
  const hasClosedTabs = closedTabs.length > 0;

  return (
    <div className="tab-bar">
      {tabs.map((tab) => (
        <Tab
          key={tab.id}
          tab={tab}
          onClick={() => onTabClick(tab.id)}
          onClose={() => onTabClose(tab.id)}
        />
      ))}

      {hasClosedTabs && (
        <div className="tab-bar-divider" />
      )}

      {hasClosedTabs && (
        <div className="tab-restore-menu">
          <button
            className="tab-restore-button"
            title="Restore closed tab"
            onClick={() => {
              // Restore the most recently closed tab
              const mostRecent = closedTabs[0];
              if (mostRecent) {
                onRestoreTab(mostRecent.id);
              }
            }}
          >
            <RotateCcw size={14} />
            <span className="tab-restore-count">{closedTabs.length}</span>
          </button>
        </div>
      )}

      <button
        className="tab-new"
        onClick={onNewTab}
        disabled={!canCreateTab}
        title={canCreateTab ? 'New Tab (Ctrl+N)' : 'Maximum tabs reached'}
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
