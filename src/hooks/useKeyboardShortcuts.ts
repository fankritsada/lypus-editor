import { useEffect, useCallback } from "react";

interface UseKeyboardShortcutsOptions {
  onOpen: () => void;
  onSave: () => void;
  onSaveAs: () => void;
  onNew: () => void;
  onNewJson: () => void;
  onNewMarkdown: () => void;
  onFormat: () => void;
  onTogglePreview: () => void;
  onToggleTheme: () => void;
  onNextTab?: () => void;
  onPreviousTab?: () => void;
  onCloseTab?: () => void;
  onRestoreTab?: () => void;
}

export function useKeyboardShortcuts({
  onOpen,
  onSave,
  onSaveAs,
  onNew,
  onNewJson,
  onNewMarkdown,
  onFormat,
  onTogglePreview,
  onToggleTheme,
  onNextTab,
  onPreviousTab,
  onCloseTab,
  onRestoreTab,
}: UseKeyboardShortcutsOptions) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const isMeta = event.metaKey || event.ctrlKey;

      if (isMeta) {
        switch (event.key.toLowerCase()) {
          case "o":
            event.preventDefault();
            onOpen();
            break;
          case "s":
            event.preventDefault();
            if (event.shiftKey) {
              onSaveAs();
            } else {
              onSave();
            }
            break;
          case "n":
            if (!event.shiftKey) {
              event.preventDefault();
              onNew();
            }
            break;
          case "p":
            event.preventDefault();
            onTogglePreview();
            break;
          case "\\":
            event.preventDefault();
            onToggleTheme();
            break;
          case "tab":
            event.preventDefault();
            if (event.shiftKey) {
              onPreviousTab?.();
            } else {
              onNextTab?.();
            }
            break;
          case "w":
            event.preventDefault();
            onCloseTab?.();
            break;
          case "t":
            if (event.shiftKey) {
              event.preventDefault();
              onRestoreTab?.();
            }
            break;
        }
      }

      // Format shortcut: Shift+Alt+F
      if (event.shiftKey && event.altKey && event.key.toLowerCase() === "f") {
        event.preventDefault();
        onFormat();
      }
    },
    [onOpen, onSave, onSaveAs, onNew, onNewJson, onNewMarkdown, onFormat, onTogglePreview, onToggleTheme, onNextTab, onPreviousTab, onCloseTab, onRestoreTab]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}
