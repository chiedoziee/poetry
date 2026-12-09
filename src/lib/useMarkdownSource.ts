import { useCallback, useEffect, useRef, useState } from "react";
import defaultDeck from "../presentation.md?raw";

type FileHandle = { kind: "file"; name: string; getFile(): Promise<File> };
type PickerWindow = Window & {
  showOpenFilePicker?: (opts?: unknown) => Promise<FileHandle[]>;
};
type HandleItem = DataTransferItem & { getAsFileSystemHandle?: () => Promise<FileHandle | null> };

const STORAGE_KEY = "poempulse:markdown";
const POLL_MS = 700;

export const canWatchFiles = typeof window !== "undefined" && "showOpenFilePicker" in window;

export type SourceState = {
  markdown: string;
  name: string;
  watching: boolean;
  lastSync: number | null;
  error: string | null;
};

export function useMarkdownSource() {
  const [state, setState] = useState<SourceState>(() => {
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    return { markdown: saved ?? defaultDeck, name: saved ? "Saved draft" : "presentation.md", watching: false, lastSync: null, error: null };
  });
  const handleRef = useRef<FileHandle | null>(null);
  const lastModified = useRef(0);

  useEffect(() => {
    if (state.markdown === defaultDeck) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, state.markdown);
  }, [state.markdown]);

  const stopWatching = useCallback(() => {
    handleRef.current = null;
    setState((s) => ({ ...s, watching: false }));
  }, []);

  const watch = useCallback(async (handle: FileHandle) => {
    const file = await handle.getFile();
    handleRef.current = handle;
    lastModified.current = file.lastModified;
    const markdown = await file.text();
    setState({ markdown, name: handle.name, watching: true, lastSync: Date.now(), error: null });
  }, []);

  useEffect(() => {
    if (!state.watching) return;
    let busy = false;
    const id = window.setInterval(async () => {
      const handle = handleRef.current;
      if (!handle || busy) return;
      busy = true;
      try {
        const file = await handle.getFile();
        if (file.lastModified !== lastModified.current) {
          lastModified.current = file.lastModified;
          const markdown = await file.text();
          setState((s) => ({ ...s, markdown, lastSync: Date.now(), error: null }));
        }
      } catch {
        handleRef.current = null;
        setState((s) => ({ ...s, watching: false, error: "Lost access to the watched file." }));
      } finally {
        busy = false;
      }
    }, POLL_MS);
    return () => window.clearInterval(id);
  }, [state.watching]);

  const openAndWatch = useCallback(async () => {
    const w = window as PickerWindow;
    if (!w.showOpenFilePicker) return false;
    try {
      const [handle] = await w.showOpenFilePicker({
        types: [{ description: "Markdown", accept: { "text/markdown": [".md", ".markdown", ".txt"] } }],
        excludeAcceptAllOption: false,
        multiple: false,
      });
      await watch(handle);
    } catch (e) {
      if ((e as DOMException)?.name !== "AbortError") setState((s) => ({ ...s, error: "Couldn't open that file." }));
    }
    return true;
  }, [watch]);

  const loadFile = useCallback(
    async (file: File) => {
      stopWatching();
      const markdown = await file.text();
      setState({ markdown, name: file.name, watching: false, lastSync: Date.now(), error: null });
    },
    [stopWatching],
  );

  /** Prefer a live handle (Chromium) so dropped files keep syncing; otherwise read once. */
  const loadDrop = useCallback(
    async (dt: DataTransfer) => {
      // DataTransfer is emptied once the drop event returns, so read everything synchronously first.
      const file = dt.files[0];
      const item = Array.from(dt.items).find((i) => i.kind === "file") as HandleItem | undefined;
      if (item?.getAsFileSystemHandle) {
        try {
          const handle = await item.getAsFileSystemHandle();
          if (handle?.kind === "file") return watch(handle);
        } catch {
          /* fall through to a one-off read */
        }
      }
      if (file) await loadFile(file);
    },
    [loadFile, watch],
  );

  const setMarkdown = useCallback((markdown: string) => setState((s) => ({ ...s, markdown })), []);

  const reset = useCallback(() => {
    handleRef.current = null;
    setState({ markdown: defaultDeck, name: "presentation.md", watching: false, lastSync: null, error: null });
  }, []);

  return { ...state, openAndWatch, loadFile, loadDrop, setMarkdown, stopWatching, reset };
}
