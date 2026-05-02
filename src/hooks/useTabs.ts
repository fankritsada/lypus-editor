import { useState, useCallback, useMemo } from 'react';
import {
  Tab,
  ClosedTab,
  MAX_TABS,
  CLOSED_TAB_RETENTION_MS,
  createEmptyTab,
  createJsonTab,
  createMarkdownTab,
  createFileTab,
  detectLanguage,
} from '../types/tabs';

export interface UseTabsReturn {
  tabs: Tab[];
  activeTab: Tab | null;
  closedTabs: ClosedTab[];
  canCreateTab: boolean;
  
  // Tab lifecycle
  createTab: (type: 'empty' | 'json' | 'markdown') => Tab | null;
  openFileInTab: (filePath: string, content: string, fileName: string) => Tab | null;
  switchTab: (id: string) => void;
  closeTab: (id: string) => void;
  restoreTab: (id: string) => void;
  clearClosedTabs: () => void;
  
  // Content management
  updateTabContent: (id: string, content: string) => void;
  markTabSaved: (id: string, filePath?: string, fileName?: string) => void;
  markTabDirty: (id: string, isDirty: boolean) => void;
  
  // Navigation
  nextTab: () => void;
  previousTab: () => void;
}

export function useTabs(): UseTabsReturn {
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [closedTabs, setClosedTabs] = useState<ClosedTab[]>([]);

  const activeTab = useMemo(() => {
    return tabs.find((t) => t.id === activeTabId) || null;
  }, [tabs, activeTabId]);

  const canCreateTab = useMemo(() => {
    return tabs.length < MAX_TABS;
  }, [tabs.length]);

  const getExistingTabForFile = useCallback((filePath: string): Tab | undefined => {
    return tabs.find((t) => t.filePath === filePath);
  }, [tabs]);

  const createTab = useCallback((type: 'empty' | 'json' | 'markdown'): Tab | null => {
    if (tabs.length >= MAX_TABS) {
      return null;
    }

    // Check if we should reuse an empty unchanged tab
    if (type === 'empty' && activeTab) {
      const isEmptyUnchanged = 
        activeTab.filePath === null && 
        activeTab.content === '' && 
        !activeTab.isDirty;
      
      if (isEmptyUnchanged) {
        return activeTab;
      }
    }

    let newTab: Tab;
    switch (type) {
      case 'json':
        newTab = createJsonTab();
        break;
      case 'markdown':
        newTab = createMarkdownTab();
        break;
      default:
        newTab = createEmptyTab();
    }

    newTab.isActive = true;

    setTabs((prev) => {
      // Deactivate current active tab
      const updated = prev.map((t) => ({ ...t, isActive: false }));
      return [...updated, newTab];
    });
    setActiveTabId(newTab.id);

    return newTab;
  }, [tabs.length, activeTab]);

  const openFileInTab = useCallback((filePath: string, content: string, fileName: string): Tab | null => {
    // Check if file is already open
    const existingTab = getExistingTabForFile(filePath);
    if (existingTab) {
      switchTab(existingTab.id);
      return existingTab;
    }

    if (tabs.length >= MAX_TABS) {
      return null;
    }

    const newTab = createFileTab(filePath, content, fileName);
    newTab.isActive = true;

    setTabs((prev) => {
      const updated = prev.map((t) => ({ ...t, isActive: false }));
      return [...updated, newTab];
    });
    setActiveTabId(newTab.id);

    return newTab;
  }, [tabs.length, getExistingTabForFile]);

  const switchTab = useCallback((id: string) => {
    setTabs((prev) =>
      prev.map((t) => ({
        ...t,
        isActive: t.id === id,
      }))
    );
    setActiveTabId(id);
  }, []);

  const closeTab = useCallback((id: string) => {
    const tabToClose = tabs.find((t) => t.id === id);
    if (!tabToClose) return;

    // Add to closed tabs for potential restoration
    const closedTab: ClosedTab = {
      ...tabToClose,
      closedAt: Date.now(),
    };

    setClosedTabs((prev) => {
      // Remove any existing closed tab with same ID (shouldn't happen, but safety)
      const filtered = prev.filter((t) => t.id !== id);
      // Add to front of list
      return [closedTab, ...filtered].slice(0, 20); // Keep max 20 closed tabs
    });

    // Remove from active tabs
    setTabs((prev) => {
      const remaining = prev.filter((t) => t.id !== id);
      
      // If we closed the active tab, switch to another
      if (id === activeTabId && remaining.length > 0) {
        const closedIndex = prev.findIndex((t) => t.id === id);
        const newActiveIndex = Math.max(0, closedIndex - 1);
        const newActiveId = remaining[newActiveIndex]?.id || remaining[0]?.id;
        
        if (newActiveId) {
          setActiveTabId(newActiveId);
          return remaining.map((t) => ({
            ...t,
            isActive: t.id === newActiveId,
          }));
        }
      }
      
      if (remaining.length === 0) {
        setActiveTabId(null);
      }
      
      return remaining;
    });
  }, [tabs, activeTabId]);

  const restoreTab = useCallback((id: string) => {
    const tabToRestore = closedTabs.find((t) => t.id === id);
    if (!tabToRestore) return;

    if (tabs.length >= MAX_TABS) {
      return;
    }

    // Remove from closed tabs
    setClosedTabs((prev) => prev.filter((t) => t.id !== id));

    // Add back to tabs
    const restoredTab: Tab = {
      ...tabToRestore,
      isActive: true,
    };

    setTabs((prev) => {
      const updated = prev.map((t) => ({ ...t, isActive: false }));
      return [...updated, restoredTab];
    });
    setActiveTabId(restoredTab.id);
  }, [closedTabs, tabs.length]);

  const clearClosedTabs = useCallback(() => {
    const now = Date.now();
    setClosedTabs((prev) =>
      prev.filter((t) => now - t.closedAt < CLOSED_TAB_RETENTION_MS)
    );
  }, []);

  const updateTabContent = useCallback((id: string, content: string) => {
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const isDirty = content !== t.originalContent;
        return { ...t, content, isDirty };
      })
    );
  }, []);

  const markTabSaved = useCallback((id: string, filePath?: string, fileName?: string) => {
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        return {
          ...t,
          filePath: filePath ?? t.filePath,
          fileName: fileName ?? t.fileName,
          originalContent: t.content,
          isDirty: false,
          language: detectLanguage(fileName ?? t.fileName),
        };
      })
    );
  }, []);

  const markTabDirty = useCallback((id: string, isDirty: boolean) => {
    setTabs((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isDirty } : t))
    );
  }, []);

  const nextTab = useCallback(() => {
    if (tabs.length <= 1) return;
    const currentIndex = tabs.findIndex((t) => t.id === activeTabId);
    const nextIndex = (currentIndex + 1) % tabs.length;
    switchTab(tabs[nextIndex].id);
  }, [tabs, activeTabId, switchTab]);

  const previousTab = useCallback(() => {
    if (tabs.length <= 1) return;
    const currentIndex = tabs.findIndex((t) => t.id === activeTabId);
    const prevIndex = currentIndex <= 0 ? tabs.length - 1 : currentIndex - 1;
    switchTab(tabs[prevIndex].id);
  }, [tabs, activeTabId, switchTab]);

  return {
    tabs,
    activeTab,
    closedTabs,
    canCreateTab,
    createTab,
    openFileInTab,
    switchTab,
    closeTab,
    restoreTab,
    clearClosedTabs,
    updateTabContent,
    markTabSaved,
    markTabDirty,
    nextTab,
    previousTab,
  };
}
