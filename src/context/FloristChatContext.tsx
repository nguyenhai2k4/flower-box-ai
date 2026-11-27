import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { useAgent } from 'agents/react';
import { useAgentChat } from '@cloudflare/ai-chat/react';
import type {
  BespokeBouquetOutput,
  CatalogProductMatch,
  FloristUIMessage,
  SearchCatalogOutput,
} from '../../shared/chatTypes';

const SESSION_STORAGE_KEY = 'fb_cf_florist_session_id';

function getOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && existing.length >= 6) return existing;
    const created = `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return `guest-${Date.now().toString(36)}`;
  }
}

export type StudioShowcaseItem =
  | { kind: 'catalog'; product: CatalogProductMatch }
  | { kind: 'bespoke'; concept: BespokeBouquetOutput };

interface FloristChatContextValue {
  messages: FloristUIMessage[];
  status: 'submitted' | 'streaming' | 'ready' | 'error';
  error: Error | undefined;
  sendPrompt: (text: string, options?: { openWidget?: boolean }) => void;
  stop: () => void;
  regenerate: () => void;
  resetChat: () => void;
  clearError: () => void;
  isWidgetOpen: boolean;
  openWidget: () => void;
  closeWidget: () => void;
  toggleWidget: () => void;
  latestSearchResult: SearchCatalogOutput | null;
  latestBespokeConcept: BespokeBouquetOutput | null;
  activeShowcase: StudioShowcaseItem | null;
  selectCatalogPreview: (product: CatalogProductMatch) => void;
  selectBespokePreview: (concept: BespokeBouquetOutput) => void;
}

const FloristChatContext = createContext<FloristChatContextValue | undefined>(undefined);

export const FloristChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessionId] = useState<string>(() => getOrCreateSessionId());

  const agent = useAgent({
    agent: 'FloristAgent',
    name: sessionId,
  });

  const {
    messages,
    sendMessage,
    status,
    stop,
    error,
    regenerate,
    clearError,
    clearHistory,
    connectionError,
  } = useAgentChat<unknown, FloristUIMessage>({
    agent,
    throttle: 50,
  });

  const [isWidgetOpen, setIsWidgetOpen] = useState(false);
  const [manualShowcase, setManualShowcase] = useState<StudioShowcaseItem | null>(null);

  const openWidget = useCallback(() => setIsWidgetOpen(true), []);
  const closeWidget = useCallback(() => setIsWidgetOpen(false), []);
  const toggleWidget = useCallback(() => setIsWidgetOpen((prev) => !prev), []);

  const selectCatalogPreview = useCallback((product: CatalogProductMatch) => {
    setManualShowcase({ kind: 'catalog', product });
  }, []);

  const selectBespokePreview = useCallback((concept: BespokeBouquetOutput) => {
    setManualShowcase({ kind: 'bespoke', concept });
  }, []);

  const sendPrompt = useCallback(
    (rawText: string, options?: { openWidget?: boolean }) => {
      const text = rawText.trim();
      if (!text) return;
      if (options?.openWidget) {
        setIsWidgetOpen(true);
      }
      setManualShowcase(null);
      void sendMessage({ text });
    },
    [sendMessage]
  );

  const resetChat = useCallback(() => {
    stop();
    clearError();
    clearHistory();
    setManualShowcase(null);
  }, [stop, clearError, clearHistory]);

  const { latestSearchResult, latestBespokeConcept, autoShowcase } = useMemo(() => {
    let searchRes: SearchCatalogOutput | null = null;
    let bespokeRes: BespokeBouquetOutput | null = null;
    let newestShowcase: StudioShowcaseItem | null = null;

    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      if (msg.role !== 'assistant') continue;
      for (let j = msg.parts.length - 1; j >= 0; j--) {
        const part = msg.parts[j];
        if (part.type === 'tool-generate_bouquet_image' && part.state === 'output-available') {
          if (part.output.success && part.output.image_url) {
            if (!bespokeRes) bespokeRes = part.output;
            if (!newestShowcase) newestShowcase = { kind: 'bespoke', concept: part.output };
          }
        } else if (part.type === 'tool-search_catalog' && part.state === 'output-available') {
          if (!searchRes) searchRes = part.output;
          if (!newestShowcase && part.output.products.length > 0) {
            newestShowcase = { kind: 'catalog', product: part.output.products[0] };
          }
        }
      }
    }

    return {
      latestSearchResult: searchRes,
      latestBespokeConcept: bespokeRes,
      autoShowcase: newestShowcase,
    };
  }, [messages]);

  const activeShowcase = manualShowcase ?? autoShowcase;
  const combinedError = error ?? connectionError ?? undefined;

  const value = useMemo<FloristChatContextValue>(
    () => ({
      messages,
      status,
      error: combinedError,
      sendPrompt,
      stop,
      regenerate,
      resetChat,
      clearError,
      isWidgetOpen,
      openWidget,
      closeWidget,
      toggleWidget,
      latestSearchResult,
      latestBespokeConcept,
      activeShowcase,
      selectCatalogPreview,
      selectBespokePreview,
    }),
    [
      messages,
      status,
      combinedError,
      sendPrompt,
      stop,
      regenerate,
      resetChat,
      clearError,
      isWidgetOpen,
      openWidget,
      closeWidget,
      toggleWidget,
      latestSearchResult,
      latestBespokeConcept,
      activeShowcase,
      selectCatalogPreview,
      selectBespokePreview,
    ]
  );

  return (
    <FloristChatContext.Provider value={value}>{children}</FloristChatContext.Provider>
  );
};

export function useFloristChat(): FloristChatContextValue {
  const ctx = useContext(FloristChatContext);
  if (!ctx) {
    throw new Error('useFloristChat must be used inside FloristChatProvider');
  }
  return ctx;
}
