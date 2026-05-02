export type Language = 'json' | 'markdown' | 'plaintext';

export interface Tab {
  id: string;
  filePath: string | null;
  fileName: string;
  content: string;
  originalContent: string;
  language: Language;
  isDirty: boolean;
  isActive: boolean;
  cursorPosition?: { line: number; column: number };
  scrollPosition?: number;
}

export interface ClosedTab extends Tab {
  closedAt: number;
}

export interface TabSession {
  activeTabId: string | null;
  tabs: Tab[];
  closedTabs: ClosedTab[];
}

export interface RecentFile {
  path: string;
  name: string;
}

export const MAX_TABS = 30;
export const CLOSED_TAB_RETENTION_MS = 30 * 60 * 1000; // 30 minutes
export const SESSION_STORAGE_KEY = 'editor-tab-session';

export function generateTabId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function createEmptyTab(): Tab {
  return {
    id: generateTabId(),
    filePath: null,
    fileName: 'Untitled',
    content: '',
    originalContent: '',
    language: 'plaintext',
    isDirty: false,
    isActive: false,
  };
}

export function createJsonTab(): Tab {
  return {
    id: generateTabId(),
    filePath: null,
    fileName: 'untitled.json',
    content: '{}',
    originalContent: '{}',
    language: 'json',
    isDirty: false,
    isActive: false,
  };
}

export function createMarkdownTab(): Tab {
  const template = `---\ntitle: "Untitled"\ndate: ${new Date().toISOString().split('T')[0]}\n---\n\n# Untitled\n\nStart writing here...\n`;
  return {
    id: generateTabId(),
    filePath: null,
    fileName: 'untitled.md',
    content: template,
    originalContent: template,
    language: 'markdown',
    isDirty: false,
    isActive: false,
  };
}

export function createFileTab(filePath: string, content: string, fileName: string): Tab {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  let language: Language = 'plaintext';
  if (ext === 'json') language = 'json';
  else if (ext === 'md' || ext === 'markdown') language = 'markdown';

  return {
    id: generateTabId(),
    filePath,
    fileName,
    content,
    originalContent: content,
    language,
    isDirty: false,
    isActive: false,
  };
}

export function detectLanguage(fileName: string): Language {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  if (ext === 'json') return 'json';
  if (ext === 'md' || ext === 'markdown') return 'markdown';
  return 'plaintext';
}
