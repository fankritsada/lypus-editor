import { useState, useEffect, useCallback } from "react";
import { SplitPane } from "../SplitPane";
import { CodeEditor } from "../Editor/CodeEditor";
import { PreviewPane } from "../Preview/PreviewPane";
import { Toolbar } from "../Toolbar";
import { StatusBar } from "../StatusBar";
import { TabBar } from "../TabBar";
import { useFileOperations } from "../../hooks/useFileOperations";
import { useTheme } from "../../hooks/useTheme";
import { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts";
import { useAutoSave } from "../../hooks/useAutoSave";
import { validateJson, validateMarkdown, detectLanguage, ValidationResult } from "../../utils/validation";
import { invoke } from "@tauri-apps/api/core";
import { useTabs } from "../../hooks/useTabs";
import { useSession } from "../../hooks/useSession";

export function AppLayout() {
  const {
    tabs,
    activeTab,
    closedTabs,
    canCreateTab,
    createTab,
    openFileInTab,
    switchTab,
    closeTab,
    restoreTab,
    updateTabContent,
    markTabSaved,
    nextTab,
    previousTab,
  } = useTabs();

  // Set up session persistence
  const [hasInitialized, setHasInitialized] = useState(false);
  
  const {
    openFile,
    saveFile,
    saveFileAs,
    formatContent,
    loadRecentFiles,
    isTauriReady,
  } = useFileOperations();

  // Session persistence - restore on mount, save on change
  useSession({
    tabs,
    activeTabId: activeTab?.id || null,
    closedTabs,
    setTabs: () => {},
    setActiveTabId: () => {},
    setClosedTabs: () => {},
  });

  // Restore session on mount
  useEffect(() => {
    if (hasInitialized) return;
    
    console.log("AppLayout mounted");
    const win = window as any;
    console.log("Tauri internals:", !!win.__TAURI_INTERNALS__);
    console.log("Tauri global:", !!win.__TAURI__);
    console.log("Tauri global.core:", !!win.__TAURI__?.core);
    console.log("Window location:", window.location.href);
    
    // Load recent files only when Tauri is ready
    if (isTauriReady) {
      console.log("Tauri ready, loading recent files...");
      loadRecentFiles();
    }
    
    // Restore previous session or create initial tab
    const saved = localStorage.getItem('editor-tab-session');
    if (saved) {
      try {
        const session = JSON.parse(saved);
        if (session.tabs && session.tabs.length > 0) {
          // Session found but proper restoration not yet implemented
          // Create a new tab for now
        } else {
          createTab('empty');
        }
      } catch {
        createTab('empty');
      }
    } else {
      createTab('empty');
    }
    
    setHasInitialized(true);
  }, [hasInitialized, createTab, loadRecentFiles, isTauriReady]);

  const { theme, toggleTheme } = useTheme();
  const [showPreview, setShowPreview] = useState(true);
  const [validation, setValidation] = useState<ValidationResult | null>(null);

  // Update validation when active tab changes
  useEffect(() => {
    if (!activeTab) {
      setValidation(null);
      return;
    }
    
    const lang = detectLanguage(activeTab.fileName);
    if (lang === "json") {
      setValidation(validateJson(activeTab.content));
    } else if (lang === "markdown") {
      setValidation(validateMarkdown(activeTab.content));
    } else {
      setValidation(null);
    }
  }, [activeTab]);

  // Auto-save for active tab
  const handleSave = useCallback(async (path: string, contentToSave: string) => {
    if (!isTauriReady) {
      console.warn("Tauri not ready, skipping auto-save");
      return;
    }
    await invoke("write_file", { path, contents: contentToSave });
  }, [isTauriReady]);

  const { getSaveStatus } = useAutoSave({
    content: activeTab?.content || '',
    filePath: activeTab?.filePath || null,
    isDirty: activeTab?.isDirty || false,
    onSave: handleSave,
    delay: 800,
  });

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onOpen: async () => {
      const result = await openFile();
      if (result.success && result.path && result.content && result.name) {
        openFileInTab(result.path, result.content, result.name);
      }
    },
    onSave: async () => {
      if (!activeTab || !activeTab.filePath) {
        const result = await saveFileAs(activeTab?.content || '');
        if (result.success && result.path && activeTab) {
          markTabSaved(activeTab.id, result.path, result.name);
        }
      } else {
        const result = await saveFile(activeTab.filePath, activeTab.content);
        if (result.success && activeTab) {
          markTabSaved(activeTab.id, activeTab.filePath, activeTab.fileName);
        }
      }
    },
    onSaveAs: async () => {
      if (!activeTab) return;
      const result = await saveFileAs(activeTab.content);
      if (result.success && result.path && result.name) {
        markTabSaved(activeTab.id, result.path, result.name);
      }
    },
    onNew: () => createTab('empty'),
    onNewJson: () => createTab('json'),
    onNewMarkdown: () => createTab('markdown'),
    onFormat: () => {
      if (!activeTab) return;
      const formatted = formatContent(activeTab.content, activeTab.fileName);
      if (formatted !== activeTab.content) {
        updateTabContent(activeTab.id, formatted);
      }
    },
    onTogglePreview: () => setShowPreview((prev) => !prev),
    onToggleTheme: toggleTheme,
    onNextTab: nextTab,
    onPreviousTab: previousTab,
    onCloseTab: () => {
      if (activeTab) {
        closeTab(activeTab.id);
      }
    },
    onRestoreTab: () => {
      if (closedTabs.length > 0) {
        restoreTab(closedTabs[0].id);
      }
    },
  });

  // Toolbar handlers
  const handleToolbarOpen = async () => {
    const result = await openFile();
    if (result.success && result.path && result.content && result.name) {
      openFileInTab(result.path, result.content, result.name);
    }
  };

  const handleToolbarSave = async () => {
    if (!activeTab) return;
    
    if (!activeTab.filePath) {
      const result = await saveFileAs(activeTab.content);
      if (result.success && result.path && result.name) {
        markTabSaved(activeTab.id, result.path, result.name);
      }
    } else {
      const result = await saveFile(activeTab.filePath, activeTab.content);
      if (result.success) {
        markTabSaved(activeTab.id, activeTab.filePath, activeTab.fileName);
      }
    }
  };

  const handleToolbarSaveAs = async () => {
    if (!activeTab) return;
    const result = await saveFileAs(activeTab.content);
    if (result.success && result.path && result.name) {
      markTabSaved(activeTab.id, result.path, result.name);
    }
  };

  const handleToolbarFormat = () => {
    if (!activeTab) return;
    const formatted = formatContent(activeTab.content, activeTab.fileName);
    if (formatted !== activeTab.content) {
      updateTabContent(activeTab.id, formatted);
    }
  };

  const handleNewTab = () => createTab('empty');
  const handleNewJson = () => createTab('json');
  const handleNewMarkdown = () => createTab('markdown');

  const handleTabClick = (id: string) => {
    switchTab(id);
  };

  const handleTabClose = (id: string) => {
    closeTab(id);
  };

  const handleRestoreTab = (id: string) => {
    restoreTab(id);
  };

  const handleEditorChange = (value: string) => {
    if (activeTab) {
      updateTabContent(activeTab.id, value);
    }
  };

  const isPreviewable = activeTab ? detectLanguage(activeTab.fileName) !== "plaintext" : false;

  // Update window title based on active tab
  useEffect(() => {
    if (activeTab) {
      const dirtyIndicator = activeTab.isDirty ? '● ' : '';
      document.title = `${dirtyIndicator}${activeTab.fileName} - Editor`;
    } else {
      document.title = 'Editor';
    }
  }, [activeTab]);

  return (
    <div className={`app-layout theme-${theme}`}>
      <Toolbar
        isDirty={activeTab?.isDirty || false}
        theme={theme}
        showPreview={showPreview}
        onNew={handleNewTab}
        onNewJson={handleNewJson}
        onNewMarkdown={handleNewMarkdown}
        onOpen={handleToolbarOpen}
        onSave={handleToolbarSave}
        onSaveAs={handleToolbarSaveAs}
        onFormat={handleToolbarFormat}
        onToggleTheme={toggleTheme}
        onTogglePreview={() => setShowPreview((prev) => !prev)}
      />

      <TabBar
        tabs={tabs}
        closedTabs={closedTabs}
        canCreateTab={canCreateTab}
        onTabClick={handleTabClick}
        onTabClose={handleTabClose}
        onNewTab={handleNewTab}
        onRestoreTab={handleRestoreTab}
      />

      <div className="main-content">
        {activeTab ? (
          showPreview && isPreviewable ? (
            <SplitPane initialSize={50} minSize={15}>
              <div className="editor-pane">
                <CodeEditor
                  content={activeTab.content}
                  fileName={activeTab.fileName}
                  theme={theme}
                  onChange={handleEditorChange}
                />
              </div>
              <div className="preview-pane-wrapper">
                <PreviewPane content={activeTab.content} fileName={activeTab.fileName} />
              </div>
            </SplitPane>
          ) : (
            <div className="editor-pane full">
              <CodeEditor
                content={activeTab.content}
                fileName={activeTab.fileName}
                theme={theme}
                onChange={handleEditorChange}
              />
            </div>
          )
        ) : (
          <div className="editor-pane full" style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: 'var(--text-secondary)'
          }}>
            <p>No tabs open. Press Ctrl+N to create a new file.</p>
          </div>
        )}
      </div>

      <StatusBar
        fileName={activeTab?.fileName || 'Untitled'}
        content={activeTab?.content || ''}
        isDirty={activeTab?.isDirty || false}
        validation={validation}
        autoSaveStatus={getSaveStatus()}
      />
    </div>
  );
}
