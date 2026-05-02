import { useEffect, useRef, useCallback } from "react";

type SaveStatus = "idle" | "saving" | "saved" | "error";

interface UseAutoSaveOptions {
  content: string;
  filePath: string | null;
  isDirty: boolean;
  onSave: (path: string, content: string) => Promise<void>;
  delay?: number;
}

export function useAutoSave({
  content,
  filePath,
  isDirty,
  onSave,
  delay = 800,
}: UseAutoSaveOptions) {
  const saveStatusRef = useRef<SaveStatus>("idle");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const getSaveStatus = useCallback(() => saveStatusRef.current, []);

  useEffect(() => {
    if (!filePath || !isDirty) {
      return;
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    saveStatusRef.current = "idle";
    timeoutRef.current = setTimeout(async () => {
      if (filePath && isDirty) {
        saveStatusRef.current = "saving";
        try {
          await onSave(filePath, content);
          saveStatusRef.current = "saved";
        } catch {
          saveStatusRef.current = "error";
        }
      }
    }, delay);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [content, filePath, isDirty, onSave, delay]);

  return { getSaveStatus };
}
