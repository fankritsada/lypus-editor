import { useState, useCallback, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open, save } from "@tauri-apps/plugin-dialog";
import { formatJson, formatMarkdown } from "../utils/formatting";
import { detectLanguage } from "../utils/validation";
import { RecentFile } from "../types/tabs";

// Wait for Tauri APIs to be ready
const waitForTauri = (maxAttempts = 50): Promise<boolean> => {
  return new Promise((resolve) => {
    let attempts = 0;
    const check = () => {
      attempts++;
      const win = window as any;
      const hasInternals = win?.__TAURI_INTERNALS__?.invoke;
      const hasGlobalTauri = win?.__TAURI__?.core?.invoke;
      const isReady = typeof window !== "undefined" && (hasInternals || hasGlobalTauri);
      
      console.log(`Tauri check attempt ${attempts}:`, { hasInternals, hasGlobalTauri, isReady });
      
      if (isReady || attempts >= maxAttempts) {
        resolve(isReady);
        return;
      }
      setTimeout(check, 100);
    };
    check();
  });
};

export interface FileOperationResult {
  success: boolean;
  path?: string;
  name?: string;
  content?: string;
  error?: string;
}

export interface SaveFileResult {
  success: boolean;
  path?: string;
  name?: string;
  error?: string;
}

export function useFileOperations() {
  const [recentFiles, setRecentFiles] = useState<RecentFile[]>([]);
  const [isTauriReady, setIsTauriReady] = useState(false);

  useEffect(() => {
    waitForTauri().then((ready) => {
      setIsTauriReady(ready);
      console.log("Tauri API ready:", ready);
    });
  }, []);

  const loadRecentFiles = useCallback(async () => {
    if (!isTauriReady) {
      console.warn("Tauri not ready yet, skipping loadRecentFiles");
      return;
    }
    try {
      const files = await invoke<RecentFile[]>("get_recent_files");
      setRecentFiles(files);
    } catch (error) {
      console.error("Failed to load recent files:", error);
    }
  }, [isTauriReady]);

  const addToRecentFiles = useCallback(async (path: string) => {
    if (!isTauriReady) {
      console.warn("Tauri not ready yet, skipping addToRecentFiles");
      return;
    }
    try {
      await invoke("add_recent_file", { path });
      const files = await invoke<RecentFile[]>("get_recent_files");
      setRecentFiles(files);
    } catch (error) {
      console.error("Failed to add recent file:", error);
    }
  }, [isTauriReady]);

  const removeRecentFile = useCallback(async (path: string) => {
    if (!isTauriReady) {
      console.warn("Tauri not ready yet, skipping removeRecentFile");
      return;
    }
    try {
      await invoke("remove_recent_file", { path });
      const files = await invoke<RecentFile[]>("get_recent_files");
      setRecentFiles(files);
    } catch (error) {
      console.error("Failed to remove recent file:", error);
    }
  }, [isTauriReady]);

  // Open file dialog and return file content
  const openFile = useCallback(async (): Promise<FileOperationResult> => {
    if (!isTauriReady) {
      console.warn("Tauri not ready yet, cannot open file dialog");
      return { success: false, error: "Tauri not ready" };
    }
    try {
      const selected = await open({
        multiple: false,
        directory: false,
        filters: [
          { name: "Text Files", extensions: ["txt", "json", "md", "markdown"] },
          { name: "JSON Files", extensions: ["json"] },
          { name: "Markdown Files", extensions: ["md", "markdown"] },
          { name: "All Files", extensions: ["*"] },
        ],
      });

      if (selected && typeof selected === "string") {
        const fileContent = await invoke<string>("read_file", { path: selected });
        const name = selected.split("/").pop() || "Untitled";
        await addToRecentFiles(selected);
        return { success: true, content: fileContent, path: selected, name };
      }
      return { success: false };
    } catch (error) {
      console.error("Failed to open file:", error);
      return { success: false, error: String(error) };
    }
  }, [addToRecentFiles, isTauriReady]);

  // Open a specific recent file by path
  const openRecentFile = useCallback(async (path: string): Promise<FileOperationResult> => {
    if (!isTauriReady) {
      console.warn("Tauri not ready yet, cannot open recent file");
      return { success: false, error: "Tauri not ready" };
    }
    try {
      const fileContent = await invoke<string>("read_file", { path });
      const name = path.split("/").pop() || "Untitled";
      await addToRecentFiles(path);
      return { success: true, content: fileContent, path, name };
    } catch (error) {
      console.error("Failed to open recent file:", error);
      return { success: false, error: String(error) };
    }
  }, [addToRecentFiles, isTauriReady]);

  // Save file to existing path
  const saveFile = useCallback(async (filePath: string, content: string): Promise<SaveFileResult> => {
    if (!isTauriReady) {
      console.warn("Tauri not ready yet, cannot save file");
      return { success: false, error: "Tauri not ready" };
    }
    try {
      await invoke("write_file", { path: filePath, contents: content });
      await addToRecentFiles(filePath);
      return { success: true, path: filePath };
    } catch (error) {
      console.error("Failed to save file:", error);
      return { success: false, error: String(error) };
    }
  }, [addToRecentFiles, isTauriReady]);

  // Save file with dialog (Save As)
  const saveFileAs = useCallback(async (content: string): Promise<SaveFileResult> => {
    if (!isTauriReady) {
      console.warn("Tauri not ready yet, cannot show save dialog");
      return { success: false, error: "Tauri not ready" };
    }
    try {
      const selected = await save({
        filters: [
          { name: "Text Files", extensions: ["txt", "json", "md"] },
          { name: "JSON Files", extensions: ["json"] },
          { name: "Markdown Files", extensions: ["md"] },
          { name: "All Files", extensions: ["*"] },
        ],
      });

      if (selected && typeof selected === "string") {
        const path = selected;
        await invoke("write_file", { path, contents: content });
        const name = path.split("/").pop() || "Untitled";
        await addToRecentFiles(path);
        return { success: true, path, name };
      }
      return { success: false };
    } catch (error) {
      console.error("Failed to save file as:", error);
      return { success: false, error: String(error) };
    }
  }, [addToRecentFiles, isTauriReady]);

  // Format content based on file extension
  const formatContent = useCallback((content: string, fileName: string): string => {
    const lang = detectLanguage(fileName);
    if (lang === "json") {
      return formatJson(content);
    } else if (lang === "markdown") {
      return formatMarkdown(content);
    }
    return content;
  }, []);

  return {
    recentFiles,
    isTauriReady,
    openFile,
    openRecentFile,
    saveFile,
    saveFileAs,
    formatContent,
    loadRecentFiles,
    addToRecentFiles,
    removeRecentFile,
  };
}
