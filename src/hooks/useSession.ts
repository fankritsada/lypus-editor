import { useEffect, useCallback, useRef } from 'react';
import { Tab, ClosedTab, TabSession, SESSION_STORAGE_KEY } from '../types/tabs';

export interface UseSessionOptions {
  tabs: Tab[];
  activeTabId: string | null;
  closedTabs: ClosedTab[];
  setTabs: (tabs: Tab[]) => void;
  setActiveTabId: (id: string | null) => void;
  setClosedTabs: (tabs: ClosedTab[]) => void;
}

export interface UseSessionReturn {
  hasRestored: boolean;
  restoreLastSession: () => void;
  clearSession: () => void;
}

export function useSession({
  tabs,
  activeTabId,
  closedTabs,
  setTabs,
  setActiveTabId,
  setClosedTabs,
}: UseSessionOptions): UseSessionReturn {
  const hasRestoredRef = useRef(false);

  // Save session whenever tabs/activeTab change
  useEffect(() => {
    if (!hasRestoredRef.current) return;

    const session: TabSession = {
      activeTabId,
      tabs,
      closedTabs,
    };

    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch (error) {
      console.error('Failed to save session:', error);
    }
  }, [tabs, activeTabId, closedTabs]);

  const restoreLastSession = useCallback(() => {
    if (hasRestoredRef.current) return;
    hasRestoredRef.current = true;

    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!saved) {
        // No saved session - create a single empty tab
        return;
      }

      const session: TabSession = JSON.parse(saved);
      
      if (session.tabs && session.tabs.length > 0) {
        // Restore tabs
        const restoredTabs = session.tabs.map((t) => ({
          ...t,
          isActive: t.id === session.activeTabId,
        }));
        
        setTabs(restoredTabs);
        setActiveTabId(session.activeTabId);
        
        // Restore closed tabs (only if within retention period)
        const now = Date.now();
        const validClosedTabs = (session.closedTabs || []).filter(
          (t) => now - t.closedAt < 30 * 60 * 1000 // 30 minutes
        );
        
        if (validClosedTabs.length > 0) {
          setClosedTabs(validClosedTabs);
        }
      }
    } catch (error) {
      console.error('Failed to restore session:', error);
      // Clear corrupted session
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }, [setTabs, setActiveTabId, setClosedTabs]);

  const clearSession = useCallback(() => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }, []);

  return {
    hasRestored: hasRestoredRef.current,
    restoreLastSession,
    clearSession,
  };
}
