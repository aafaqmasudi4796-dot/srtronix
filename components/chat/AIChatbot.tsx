'use client';

import React, { useState, useEffect, useRef, useCallback, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import {
  MessageSquare,
  X,
  Send,
  User,
  Trash2,
  Minimize2,
  ExternalLink,
  FileText,
  CheckCircle2,
  AlertTriangle,
  GripVertical,
  RotateCcw,
  Move,
  ArrowLeftToLine,
  ArrowRightToLine,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Square,
  AudioLines,
  PhoneOff,
} from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/WhatsAppButton';
import { products as fallbackLocalCatalog } from '@/data/products';
import {
  VOICE_LANGUAGES,
  type VoiceLanguage,
  type BrowserSpeechRecognition,
  getSpeechRecognitionConstructor,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  getLanguageConfig,
  mapSpeechErrorMessage,
  selectBestVoice,
  splitSpeechChunks,
} from '@/lib/voice/speechUtils';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isSystemNotice?: boolean;
}

interface CatalogProductOption {
  id: string;
  isSupabaseRecord: boolean;
  slug: string;
  name: string;
  category: string;
}

type ActiveTab = 'chat' | 'quote';
type VoiceActivityState = 'idle' | 'listening' | 'thinking' | 'speaking';

const MAX_MESSAGE_CHARS = 700;
const MAX_HISTORY_MESSAGES = 6;

const FALLBACK_PRODUCT_OPTIONS: CatalogProductOption[] = fallbackLocalCatalog.map((item) => ({
  id: item.id,
  isSupabaseRecord: false,
  slug: item.slug,
  name: item.name,
  category: item.category,
}));

const CUSTOM_PRODUCT_OPTIONS: CatalogProductOption[] = [
  {
    id: 'custom-turnkey-lab',
    isSupabaseRecord: false,
    slug: 'complete-turnkey-laboratory-setup',
    name: 'Complete Turnkey Laboratory Setup',
    category: 'Institutional Solutions',
  },
  {
    id: 'custom-other-instrumentation',
    isSupabaseRecord: false,
    slug: 'custom-instrumentation',
    name: 'Other / Custom Instrumentation Requirement',
    category: 'Custom Requirements',
  },
];

const INITIAL_SUGGESTIONS = [
  'Compare SDS1102 and TAO3000 oscilloscopes',
  'Recommend instruments for an embedded R&D lab',
  'Tell me about Smart Work Bench Station specs',
  'Which power supply suits low-noise analog testing?',
  'Request a Quote for bulk / institutional orders',
];

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome-1',
  role: 'assistant',
  content: `Welcome to **SRTRONIX Instruments** AI Support & Product Desk.

I can assist you with:
• **Instrument Specifications:** Detailed technical parameters, features, and applications
• **Recommendations & Comparisons:** Matching SRTRONIX test gear to your lab or engineering requirements
• **B2B & Institutional Quotations:** Request an official quote directly via the **Request a Quote** tab

Ask any technical question below or select a suggested topic to get started.`,
  timestamp: 'Online',
  isSystemNotice: true,
};

const emptySubscribe = () => () => {};
const getServerFalse = () => false;

function createMessageId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function getFormattedTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [hasOpenedBefore, setHasOpenedBefore] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [showTooltip, setShowTooltip] = useState(true);

  // Voice assistant state (SSR-safe capability checks via useSyncExternalStore)
  const speechInputSupported = useSyncExternalStore(
    emptySubscribe,
    isSpeechRecognitionSupported,
    getServerFalse
  );
  const speechOutputSupported = useSyncExternalStore(
    emptySubscribe,
    isSpeechSynthesisSupported,
    getServerFalse
  );
  const [voiceMode, setVoiceMode] = useState(false);
  const [voiceState, setVoiceState] = useState<VoiceActivityState>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [voiceAutoSend, setVoiceAutoSend] = useState(true);
  const [voiceLanguage, setVoiceLanguage] = useState<VoiceLanguage>('en');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);

  // Server AI configuration & active catalog state
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [catalogOptions, setCatalogOptions] = useState<CatalogProductOption[]>(FALLBACK_PRODUCT_OPTIONS);

  // Request a Quote Form State (saved via POST /api/enquiries -> Supabase enquiries)
  const [quoteForm, setQuoteForm] = useState({
    customerName: '',
    email: '',
    phone: '',
    companyName: '',
    selectedProductKey: FALLBACK_PRODUCT_OPTIONS[0]?.id ?? '',
    quantity: '1',
    message: '',
    website: '', // honeypot
  });
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [quoteSuccessRef, setQuoteSuccessRef] = useState<string | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragBoundaryRef = useRef<HTMLDivElement>(null);
  const streamAbortRef = useRef<AbortController | null>(null);
  const isSendingRef = useRef(false);
  const isSubmittingQuoteRef = useRef(false);
  const dragControls = useDragControls();

  // Voice lifecycle refs (prevent stale closures, duplicate triggers & infinite loops)
  const isOpenRef = useRef(isOpen);
  const activeTabRef = useRef(activeTab);
  const cooldownSecondsRef = useRef(cooldownSeconds);
  const voiceModeRef = useRef(voiceMode);
  const voiceStateRef = useRef<VoiceActivityState>(voiceState);
  const isMutedRef = useRef(isMuted);
  const voiceAutoSendRef = useRef(voiceAutoSend);
  const voiceLanguageRef = useRef<VoiceLanguage>(voiceLanguage);
  const availableVoicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const speechSessionIdRef = useRef(0);
  const recognitionFinalizedRef = useRef(false);
  const lastVoiceSubmitRef = useRef<{ text: string; at: number }>({ text: '', at: 0 });
  const consecutiveSilenceRef = useRef(0);
  const resumeListeningTimerRef = useRef<number | null>(null);
  const startListeningRef = useRef<() => void>(() => {});
  const handleSendMessageRef = useRef<
    (text?: string, options?: { fromVoice?: boolean }) => Promise<void>
  >(async () => {});

  // Side-docking state: bottom-right default
  const [dockSide, setDockSide] = useState<'right' | 'left'>('right');
  const [launcherY, setLauncherY] = useState(0);
  const [windowY, setWindowY] = useState(0);
  const [dragResetKey, setDragResetKey] = useState(0);

  // Load live catalog options when opened or once the main thread is idle after initial load
  useEffect(() => {
    if (aiConfigured === true) return;
    let cancelled = false;
    let idleTimer: number | null = null;

    async function loadChatbotMetadata() {
      try {
        const res = await fetch('/api/chat', { method: 'GET' });
        if (!res.ok) return;
        const data = (await res.json()) as {
          aiConfigured?: boolean;
          products?: CatalogProductOption[];
        };
        if (cancelled) return;

        if (typeof data.aiConfigured === 'boolean') {
          setAiConfigured(data.aiConfigured);
        }

        if (Array.isArray(data.products) && data.products.length > 0) {
          setCatalogOptions(data.products);
          setQuoteForm((prev) => {
            const exists = [...data.products!, ...CUSTOM_PRODUCT_OPTIONS].some(
              (item) => item.id === prev.selectedProductKey || item.slug === prev.selectedProductKey
            );
            return exists
              ? prev
              : { ...prev, selectedProductKey: data.products![0].id };
          });
        }
      } catch {
        // Keep initial fallback product list silently
      }
    }

    if (isOpen) {
      loadChatbotMetadata();
    } else {
      idleTimer = window.setTimeout(loadChatbotMetadata, 1800);
    }

    return () => {
      cancelled = true;
      if (idleTimer !== null) window.clearTimeout(idleTimer);
    };
  }, [isOpen, aiConfigured]);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  useEffect(() => {
    cooldownSecondsRef.current = cooldownSeconds;
  }, [cooldownSeconds]);

  useEffect(() => {
    voiceModeRef.current = voiceMode;
  }, [voiceMode]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    voiceAutoSendRef.current = voiceAutoSend;
  }, [voiceAutoSend]);

  useEffect(() => {
    voiceLanguageRef.current = voiceLanguage;
  }, [voiceLanguage]);

  // Subscribe to browser SpeechSynthesis voice list updates
  useEffect(() => {
    if (!speechOutputSupported) return;

    const loadVoices = () => {
      availableVoicesRef.current = window.speechSynthesis.getVoices();
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [speechOutputSupported]);

  useEffect(() => {
    return () => {
      streamAbortRef.current?.abort();
      if (resumeListeningTimerRef.current !== null) {
        window.clearTimeout(resumeListeningTimerRef.current);
      }
      speechSessionIdRef.current += 1;
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore recognition cleanup errors
      }
      recognitionRef.current = null;
      if (isSpeechSynthesisSupported()) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleResetPosition = () => {
    setDockSide('right');
    setLauncherY(0);
    setWindowY(0);
    setDragResetKey((k) => k + 1);
  };

  const toggleDockSide = () => {
    setDockSide((prev) => (prev === 'right' ? 'left' : 'right'));
    setDragResetKey((k) => k + 1);
  };

  const handleLauncherDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: { point: { x: number; y: number }; offset: { x: number; y: number } }
  ) => {
    if (typeof window === 'undefined') return;
    const screenMid = window.innerWidth / 2;
    const targetSide: 'left' | 'right' = info.point.x < screenMid ? 'left' : 'right';
    setDockSide(targetSide);

    setLauncherY((prev) => {
      const nextY = prev + info.offset.y;
      const maxUp = -(window.innerHeight - 150);
      const maxDown = 40;
      return Math.max(maxUp, Math.min(maxDown, nextY));
    });
    setDragResetKey((k) => k + 1);
  };

  const handleWindowDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: { point: { x: number; y: number }; offset: { x: number; y: number } }
  ) => {
    if (typeof window === 'undefined') return;
    const screenMid = window.innerWidth / 2;
    const targetSide: 'left' | 'right' = info.point.x < screenMid ? 'left' : 'right';
    setDockSide(targetSide);

    setWindowY((prev) => {
      const nextY = prev + info.offset.y;
      const maxUp = -(window.innerHeight - 250);
      const maxDown = 60;
      return Math.max(maxUp, Math.min(maxDown, nextY));
    });
    setDragResetKey((k) => k + 1);
  };

  // Auto-scroll to latest message
  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading, activeTab]);

  // Focus input when opened in chat tab
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setShowTooltip(false);
        setHasOpenedBefore(true);
        if (activeTab === 'chat') {
          inputRef.current?.focus();
        }
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen, activeTab]);

  // Dismiss tooltip after 8s
  useEffect(() => {
    const timer = setTimeout(() => setShowTooltip(false), 8000);
    return () => clearTimeout(timer);
  }, []);

  // Live rate-limit cooldown timer
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setTimeout(() => {
      setCooldownSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [cooldownSeconds]);

  const setVoiceActivity = useCallback((next: VoiceActivityState) => {
    voiceStateRef.current = next;
    setVoiceState(next);
  }, []);

  const clearResumeListeningTimer = useCallback(() => {
    if (resumeListeningTimerRef.current !== null) {
      window.clearTimeout(resumeListeningTimerRef.current);
      resumeListeningTimerRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    clearResumeListeningTimer();
    const active = recognitionRef.current;
    recognitionRef.current = null;
    if (active) {
      active.onstart = null;
      active.onresult = null;
      active.onerror = null;
      active.onend = null;
      try {
        active.abort();
      } catch {
        // Ignore browser recognition abort errors
      }
    }
    setInterimTranscript('');
    if (voiceStateRef.current === 'listening') {
      setVoiceActivity('idle');
    }
  }, [clearResumeListeningTimer, setVoiceActivity]);

  const stopSpeaking = useCallback(() => {
    clearResumeListeningTimer();
    speechSessionIdRef.current += 1;
    setSpeakingMessageId(null);
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
    if (voiceStateRef.current === 'speaking') {
      setVoiceActivity('idle');
    }
  }, [clearResumeListeningTimer, setVoiceActivity]);

  const stopAllVoiceActivity = useCallback(
    (exitVoiceMode = true) => {
      if (exitVoiceMode) {
        voiceModeRef.current = false;
        setVoiceMode(false);
        consecutiveSilenceRef.current = 0;
      }
      stopListening();
      stopSpeaking();
      setVoiceActivity('idle');
    },
    [stopListening, stopSpeaking, setVoiceActivity]
  );

  const speakText = useCallback(
    (text: string, messageId?: string) => {
      if (!isSpeechSynthesisSupported()) {
        setVoiceNotice('Voice playback is not supported in this browser.');
        return;
      }
      if (isMutedRef.current) return;

      stopListening();
      clearResumeListeningTimer();

      const needsCancel =
        window.speechSynthesis.speaking || window.speechSynthesis.pending;
      if (needsCancel) {
        window.speechSynthesis.cancel();
      }

      const chunks = splitSpeechChunks(text);
      if (chunks.length === 0) return;

      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        availableVoicesRef.current = voices;
      }

      const langConfig = getLanguageConfig(voiceLanguageRef.current);
      const { voice, exactLanguageAvailable } = selectBestVoice(
        availableVoicesRef.current,
        voiceLanguageRef.current
      );

      if (voiceLanguageRef.current !== 'en' && !exactLanguageAvailable) {
        setVoiceNotice(
          `${langConfig.label} speech voice is not installed in this browser; displaying ${langConfig.label} text.`
        );
      }

      const sessionId = ++speechSessionIdRef.current;
      setVoiceActivity('speaking');
      setSpeakingMessageId(messageId ?? null);

      const speakChunkAt = (idx: number) => {
        if (
          sessionId !== speechSessionIdRef.current ||
          !isOpenRef.current ||
          isMutedRef.current
        ) {
          return;
        }

        if (idx >= chunks.length) {
          setSpeakingMessageId(null);
          setVoiceActivity('idle');

          if (
            voiceModeRef.current &&
            isOpenRef.current &&
            activeTabRef.current === 'chat' &&
            !isSendingRef.current &&
            cooldownSecondsRef.current === 0
          ) {
            clearResumeListeningTimer();
            resumeListeningTimerRef.current = window.setTimeout(() => {
              resumeListeningTimerRef.current = null;
              if (
                voiceModeRef.current &&
                isOpenRef.current &&
                activeTabRef.current === 'chat' &&
                !isSendingRef.current
              ) {
                startListeningRef.current();
              }
            }, 350);
          }
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunks[idx]);
        utterance.lang = voice ? voice.lang : langConfig.bcp47;
        if (voice) {
          utterance.voice = voice;
        }
        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        utterance.onend = () => {
          if (sessionId !== speechSessionIdRef.current) return;
          speakChunkAt(idx + 1);
        };

        utterance.onerror = () => {
          if (sessionId !== speechSessionIdRef.current) return;
          setSpeakingMessageId(null);
          setVoiceActivity('idle');
        };

        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);
      };

      if (needsCancel) {
        resumeListeningTimerRef.current = window.setTimeout(() => {
          resumeListeningTimerRef.current = null;
          speakChunkAt(0);
        }, 60);
      } else {
        speakChunkAt(0);
      }
    },
    [clearResumeListeningTimer, setVoiceActivity, stopListening]
  );

  const startListening = useCallback(() => {
    if (!isOpenRef.current || activeTabRef.current !== 'chat') return;
    if (isSendingRef.current || cooldownSecondsRef.current > 0) return;

    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      setVoiceNotice(
        'Voice input is unavailable in this browser. Try Chrome or Edge, or use text chat below.'
      );
      if (voiceModeRef.current) {
        voiceModeRef.current = false;
        setVoiceMode(false);
      }
      return;
    }

    // Interrupt AI audio before listening so microphone does not capture assistant speech
    stopSpeaking();
    stopListening();
    setVoiceNotice(null);

    const recognition = new RecognitionCtor();
    recognition.lang = getLanguageConfig(voiceLanguageRef.current).bcp47;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognitionFinalizedRef.current = false;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      if (recognitionRef.current !== recognition) return;
      setVoiceActivity('listening');
      setInterimTranscript('');
    };

    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition || recognitionFinalizedRef.current) return;

      let interimText = '';
      let finalText = '';

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0]?.transcript ?? '';
        if (result.isFinal) {
          finalText += `${transcript} `;
        } else {
          interimText += `${transcript} `;
        }
      }

      const cleanInterim = interimText.trim();
      setInterimTranscript(cleanInterim);

      const cleanFinal = finalText.trim();
      if (!cleanFinal) return;

      recognitionFinalizedRef.current = true;
      consecutiveSilenceRef.current = 0;
      setInterimTranscript('');

      recognitionRef.current = null;
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors after finalization
      }

      if (voiceModeRef.current || voiceAutoSendRef.current) {
        const now = Date.now();
        if (
          lastVoiceSubmitRef.current.text === cleanFinal &&
          now - lastVoiceSubmitRef.current.at < 1500
        ) {
          setVoiceActivity('idle');
          return;
        }
        lastVoiceSubmitRef.current = { text: cleanFinal, at: now };
        void handleSendMessageRef.current(cleanFinal, { fromVoice: true });
      } else {
        setInputValue((prev) => (prev ? `${prev} ${cleanFinal}` : cleanFinal).slice(0, MAX_MESSAGE_CHARS));
        setVoiceActivity('idle');
        inputRef.current?.focus();
      }
    };

    recognition.onerror = (event) => {
      if (recognitionRef.current !== recognition) return;
      recognitionRef.current = null;
      setInterimTranscript('');

      const mapped = mapSpeechErrorMessage(event.error);
      if (mapped.isFatalPermissionOrSupport) {
        voiceModeRef.current = false;
        setVoiceMode(false);
        setVoiceActivity('idle');
        setVoiceNotice(mapped.message);
        return;
      }

      if (mapped.isSilence) {
        consecutiveSilenceRef.current += 1;
        setVoiceActivity('idle');
        if (voiceModeRef.current && consecutiveSilenceRef.current < 2) {
          clearResumeListeningTimer();
          resumeListeningTimerRef.current = window.setTimeout(() => {
            resumeListeningTimerRef.current = null;
            if (voiceModeRef.current && isOpenRef.current && !isSendingRef.current) {
              startListeningRef.current();
            }
          }, 450);
          return;
        }
        setVoiceNotice(mapped.message);
        return;
      }

      setVoiceActivity('idle');
      if (mapped.message) {
        setVoiceNotice(mapped.message);
      }
    };

    recognition.onend = () => {
      if (recognitionRef.current !== recognition) return;
      recognitionRef.current = null;
      setInterimTranscript('');
      if (!recognitionFinalizedRef.current && voiceStateRef.current === 'listening') {
        setVoiceActivity('idle');
      }
    };

    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setVoiceActivity('idle');
      setVoiceNotice('Unable to start microphone capture. Please check permissions or use text chat.');
    }
  }, [clearResumeListeningTimer, setVoiceActivity, stopListening, stopSpeaking]);

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  const handleToggleVoiceMode = () => {
    if (!speechInputSupported) {
      setVoiceNotice(
        'Voice input is not supported in this browser (Chrome/Edge recommended). Text chat works normally below.'
      );
      return;
    }

    if (voiceModeRef.current) {
      stopAllVoiceActivity(true);
      setVoiceNotice(null);
      return;
    }

    consecutiveSilenceRef.current = 0;
    voiceModeRef.current = true;
    setVoiceMode(true);
    setActiveTab('chat');
    setVoiceNotice(null);
    startListening();
  };

  const handleEndVoiceMode = () => {
    stopAllVoiceActivity(true);
    setVoiceNotice(null);
  };

  const handleToggleMic = () => {
    if (voiceStateRef.current === 'listening') {
      stopListening();
      return;
    }
    consecutiveSilenceRef.current = 0;
    startListening();
  };

  const handleToggleMute = () => {
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    if (nextMuted) {
      stopSpeaking();
    }
  };

  const handleLanguageChange = (nextLang: VoiceLanguage) => {
    voiceLanguageRef.current = nextLang;
    setVoiceLanguage(nextLang);
    setVoiceNotice(null);
    if (voiceStateRef.current === 'listening') {
      stopListening();
      startListening();
    }
  };

  const handleSendMessage = useCallback(
    async (textToSend?: string, options?: { fromVoice?: boolean }) => {
      const rawText = (textToSend ?? inputValue).trim();
      if (
        !rawText ||
        isSendingRef.current ||
        cooldownSecondsRef.current > 0
      ) {
        return;
      }

      if (rawText === 'Request a Quote for bulk / institutional orders') {
        stopAllVoiceActivity(true);
        setActiveTab('quote');
        return;
      }

      // Interrupt any active speech or microphone capture before sending
      stopListening();
      stopSpeaking();
      isSendingRef.current = true;

      if (voiceModeRef.current || options?.fromVoice) {
        setVoiceActivity('thinking');
      }

      const text = rawText.slice(0, MAX_MESSAGE_CHARS);

      const userMsg: ChatMessage = {
        id: createMessageId('user'),
        role: 'user',
        content: text,
        timestamp: getFormattedTime(),
      };

      const nextMessages = [...messages, userMsg];
      const conversationPayload = nextMessages
        .filter((m) => !m.isSystemNotice)
        .slice(-MAX_HISTORY_MESSAGES)
        .map((m) => ({ role: m.role, content: m.content }));

      setMessages(nextMessages);
      if (!textToSend) {
        setInputValue('');
      }
      setIsLoading(true);

      streamAbortRef.current?.abort();
      const abortController = new AbortController();
      streamAbortRef.current = abortController;

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: conversationPayload,
            voiceMode: voiceModeRef.current || Boolean(options?.fromVoice),
            language: voiceLanguageRef.current,
          }),
          signal: abortController.signal,
        });

        if (!response.ok) {
          let errorMessage =
            'Unable to complete your request right now. Please try again or submit a Request a Quote.';
          let errorCode = '';

          try {
            const errData = (await response.json()) as {
              error?: string;
              code?: string;
              retryAfterSeconds?: number;
            };
            if (errData.error) errorMessage = errData.error;
            if (errData.code) errorCode = errData.code;

            if (response.status === 429) {
              const headerRetry = Number(response.headers.get('Retry-After'));
              const waitSecs =
                typeof errData.retryAfterSeconds === 'number' && errData.retryAfterSeconds > 0
                  ? errData.retryAfterSeconds
                  : Number.isFinite(headerRetry) && headerRetry > 0
                    ? Math.ceil(headerRetry)
                    : 5;
              setCooldownSeconds(Math.min(waitSecs, 120));
            }
          } catch {
            // Ignore invalid JSON body
          }

          if (errorCode === 'GROQ_NOT_CONFIGURED' || errorCode === 'GROQ_AUTH_ERROR') {
            setAiConfigured(false);
          }

          setVoiceActivity('idle');
          setMessages((prev) => [
            ...prev,
            {
              id: createMessageId('ai-err'),
              role: 'assistant',
              content: errorMessage,
              timestamp: getFormattedTime(),
              isSystemNotice: true,
            },
          ]);
          return;
        }

        if (!response.body) {
          throw new Error('Empty response stream.');
        }

        setAiConfigured(true);

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        const assistantId = createMessageId('ai');
        let bubbleCreated = false;
        const collectedChunks: string[] = [];

        const appendChunk = (chunkText: string) => {
          if (!chunkText) return;
          collectedChunks.push(chunkText);
          if (!bubbleCreated) {
            bubbleCreated = true;
            setIsLoading(false);
            setStreamingMessageId(assistantId);
            setMessages((prev) => [
              ...prev,
              {
                id: assistantId,
                role: 'assistant',
                content: chunkText,
                timestamp: getFormattedTime(),
              },
            ]);
          } else {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, content: `${m.content}${chunkText}` } : m
              )
            );
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          appendChunk(decoder.decode(value, { stream: true }));
        }

        appendChunk(decoder.decode());

        if (!bubbleCreated) {
          setVoiceActivity('idle');
          setMessages((prev) => [
            ...prev,
            {
              id: createMessageId('ai-empty'),
              role: 'assistant',
              content:
                'I could not generate a response for that query. Please rephrase your question or use the **Request a Quote** tab.',
              timestamp: getFormattedTime(),
              isSystemNotice: true,
            },
          ]);
          return;
        }

        const fullReply = collectedChunks.join('').trim();
        if (
          fullReply &&
          (voiceModeRef.current || options?.fromVoice) &&
          !isMutedRef.current &&
          isOpenRef.current &&
          activeTabRef.current === 'chat'
        ) {
          speakText(fullReply, assistantId);
        } else {
          setVoiceActivity('idle');
        }
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') {
          setVoiceActivity('idle');
          return;
        }
        console.error('Chat streaming error:', err);
        setVoiceActivity('idle');
        setMessages((prev) => [
          ...prev,
          {
            id: createMessageId('ai-err'),
            role: 'assistant',
            content:
              'A connection issue occurred while reaching the AI service. You can retry shortly, submit a **Request a Quote**, or reach SRTRONIX on [WhatsApp (+91 70224 29004)](https://wa.me/917022429004).',
            timestamp: getFormattedTime(),
            isSystemNotice: true,
          },
        ]);
      } finally {
        isSendingRef.current = false;
        setIsLoading(false);
        setStreamingMessageId(null);
        streamAbortRef.current = null;
      }
    },
    [
      inputValue,
      messages,
      setVoiceActivity,
      speakText,
      stopAllVoiceActivity,
      stopListening,
      stopSpeaking,
    ]
  );

  useEffect(() => {
    handleSendMessageRef.current = handleSendMessage;
  }, [handleSendMessage]);

  const handleCloseChat = () => {
    streamAbortRef.current?.abort();
    isSendingRef.current = false;
    setIsLoading(false);
    setStreamingMessageId(null);
    stopAllVoiceActivity(true);
    setIsOpen(false);
  };

  const handleSwitchTab = (tab: ActiveTab) => {
    if (tab !== 'chat') {
      stopAllVoiceActivity(true);
    }
    setActiveTab(tab);
  };

  const handleClearChat = () => {
    streamAbortRef.current?.abort();
    isSendingRef.current = false;
    setIsLoading(false);
    setStreamingMessageId(null);
    stopAllVoiceActivity(true);
    setVoiceNotice(null);
    setMessages([WELCOME_MESSAGE]);
  };

  const allQuoteProducts = [...catalogOptions, ...CUSTOM_PRODUCT_OPTIONS];

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingQuoteRef.current || isSubmittingQuote) return;
    setQuoteError(null);

    const parsedQty = Number.parseInt(quoteForm.quantity, 10);
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      setQuoteError('Please enter a valid required quantity (minimum 1).');
      return;
    }

    const chosenProduct =
      allQuoteProducts.find(
        (p) => p.id === quoteForm.selectedProductKey || p.slug === quoteForm.selectedProductKey
      ) ?? allQuoteProducts[0];

    isSubmittingQuoteRef.current = true;
    setIsSubmittingQuote(true);

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: quoteForm.customerName,
          email: quoteForm.email,
          phone: quoteForm.phone,
          companyName: quoteForm.companyName,
          productId: chosenProduct?.isSupabaseRecord ? chosenProduct.id : chosenProduct?.slug,
          productName: chosenProduct?.name || 'SRTRONIX Instrumentation',
          quantity: parsedQty,
          message: quoteForm.message,
          website: quoteForm.website,
        }),
      });

      const data = (await res.json()) as { error?: string; reference?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit quotation request.');
      }

      setQuoteSuccessRef(data.reference || `SRT-RFQ-${Date.now().toString(36).toUpperCase()}`);
      setQuoteForm((prev) => ({
        ...prev,
        customerName: '',
        email: '',
        phone: '',
        companyName: '',
        quantity: '1',
        message: '',
        website: '',
      }));
    } catch (err: unknown) {
      setQuoteError(
        err instanceof Error
          ? err.message
          : 'Submission failed. Please try again or contact sales@srtronix.com.'
      );
    } finally {
      isSubmittingQuoteRef.current = false;
      setIsSubmittingQuote(false);
    }
  };

  // Render Markdown headings, tables, bullets, bold text, and links safely
  const renderInlineFormatting = (lineText: string) => {
    const parts: React.ReactNode[] = [];
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = linkRegex.exec(lineText)) !== null) {
      if (match.index > lastIndex) {
        parts.push(lineText.substring(lastIndex, match.index));
      }

      const linkLabel = match[1];
      const linkHref = match[2];
      const isExternal = linkHref.startsWith('http');

      parts.push(
        isExternal ? (
          <a
            key={`lnk-${match.index}`}
            href={linkHref}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#7bb0ed] hover:text-white underline decoration-[#4A7EB8] hover:decoration-white transition-colors inline-flex items-center gap-0.5"
          >
            <span>{linkLabel}</span>
            <ExternalLink className="w-2.5 h-2.5 inline" />
          </a>
        ) : (
          <Link
            key={`lnk-${match.index}`}
            href={linkHref}
            onClick={() => setIsOpen(false)}
            className="font-semibold text-[#7bb0ed] hover:text-white underline decoration-[#4A7EB8] hover:decoration-white transition-colors"
          >
            {linkLabel}
          </Link>
        )
      );

      lastIndex = linkRegex.lastIndex;
    }

    if (lastIndex < lineText.length) {
      parts.push(lineText.substring(lastIndex));
    }

    return parts.map((part, pIdx) => {
      if (typeof part !== 'string') return part;

      const boldParts = part.split(/\*\*([^*]+)\*\*/g);
      return boldParts.map((bPart, bIdx) =>
        bIdx % 2 === 1 ? (
          <strong key={`${pIdx}-${bIdx}`} className="text-white font-semibold">
            {bPart}
          </strong>
        ) : (
          bPart
        )
      );
    });
  };

  const renderFormattedContent = (content: string) => {
    const lines = content.split('\n');
    const blocks: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      if (!line.trim()) {
        blocks.push(<div key={`sp-${i}`} className="h-1" />);
        i += 1;
        continue;
      }

      // Group contiguous Markdown table lines into a responsive scrollable table
      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        const tableLines: string[] = [];
        while (
          i < lines.length &&
          lines[i].trim().startsWith('|') &&
          lines[i].trim().endsWith('|')
        ) {
          tableLines.push(lines[i].trim());
          i += 1;
        }

        const parsedRows = tableLines
          .filter((row) => !/^\|[\s:-]+(\|[\s:-]+)*\|$/.test(row))
          .map((row) =>
            row
              .split('|')
              .slice(1, -1)
              .map((cell) => cell.trim())
          );

        if (parsedRows.length > 0) {
          const [headerRow, ...bodyRows] = parsedRows;
          blocks.push(
            <div
              key={`tbl-${i}`}
              className="overflow-x-auto rounded-lg border border-white/10 bg-slate-950/70"
            >
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-900/90 text-slate-200">
                    {headerRow.map((cell, cIdx) => (
                      <th key={cIdx} className="px-2 py-1.5 font-semibold whitespace-nowrap">
                        {renderInlineFormatting(cell)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bodyRows.map((row, rIdx) => (
                    <tr key={rIdx} className="border-b border-white/5 last:border-b-0">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-2 py-1.5 text-slate-300 align-top">
                          {renderInlineFormatting(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        continue;
      }

      if (line.startsWith('### ') || line.startsWith('## ')) {
        const cleanHeading = line.replace(/^#{2,3}\s+/, '');
        blocks.push(
          <h4 key={`h-${i}`} className="font-bold text-white text-sm pt-1 border-b border-white/10 pb-1">
            {renderInlineFormatting(cleanHeading)}
          </h4>
        );
        i += 1;
        continue;
      }

      const isBullet = line.startsWith('• ') || line.startsWith('- ') || line.startsWith('* ');
      const lineText = isBullet ? line.substring(2) : line;

      blocks.push(
        <p key={`p-${i}`} className={isBullet ? 'flex items-start gap-2 pl-1' : ''}>
          {isBullet && <span className="text-[#FF8A33] font-bold select-none">•</span>}
          <span className="flex-1">{renderInlineFormatting(lineText)}</span>
        </p>
      );
      i += 1;
    }

    return <div className="space-y-2 text-[13px] leading-relaxed">{blocks}</div>;
  };

  const remainingChars = MAX_MESSAGE_CHARS - inputValue.length;

  return (
    <>
      {/* VIEWPORT BOUNDARY REFERENCE FOR DRAG CONSTRAINTS */}
      <div
        ref={dragBoundaryRef}
        className="fixed inset-3 sm:inset-5 pointer-events-none z-30"
        aria-hidden="true"
      />

      {/* FLOATING ACTION LAUNCHER (Default Bottom-Right) */}
      <motion.div
        key={`launcher-${dockSide}-${dragResetKey}`}
        drag
        dragConstraints={dragBoundaryRef}
        dragElastic={0.12}
        dragMomentum={false}
        onDragEnd={handleLauncherDragEnd}
        style={{ y: launcherY }}
        whileDrag={{ scale: 1.08 }}
        className={`fixed bottom-4 sm:bottom-5 ${
          dockSide === 'right' ? 'right-4 sm:right-5 items-end' : 'left-4 sm:left-5 items-start'
        } z-50 flex flex-col cursor-grab active:cursor-grabbing select-none`}
      >
        <AnimatePresence>
          {!isOpen && showTooltip && !hasOpenedBefore && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className={`mb-2.5 ${
                dockSide === 'right' ? 'mr-1' : 'ml-1'
              } bg-[#0E0E12] text-white text-xs px-3 py-2 rounded-2xl shadow-xl border border-white/15 flex items-center gap-2 cursor-pointer max-w-[240px]`}
              onClick={() => setIsOpen(true)}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-[#FF6B00] animate-ping shrink-0" />
              <div className="flex-1">
                <span className="font-semibold block text-[10px] text-[#FF8A33]">
                  SRTRONIX AI Assistant
                </span>
                <span className="text-[9px] text-neutral-400">
                  Specs, comparisons &amp; B2B quotes
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowTooltip(false);
                }}
                className="text-neutral-400 hover:text-white p-0.5 ml-0.5"
                aria-label="Dismiss tooltip"
              >
                <X className="w-3 h-3" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={() => {
            if (isOpen) {
              handleCloseChat();
            } else {
              setIsOpen(true);
            }
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          aria-label={isOpen ? 'Close AI Assistant' : 'Open AI Assistant'}
          className="relative group flex items-center justify-center w-12 h-12 rounded-full bg-black text-white shadow-xl shadow-black/70 border-2 border-[#FF6B00] hover:bg-[#FF6B00] transition-all cursor-pointer"
        >
          <div className="absolute -top-7 bg-[#0E0E12] text-white text-[10px] px-2.5 py-0.5 rounded-full border border-white/15 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 pointer-events-none whitespace-nowrap shadow-md">
            <Move className="w-2.5 h-2.5 text-[#FF8A33]" />
            <span>Drag edge</span>
          </div>

          <span className="absolute -inset-1 rounded-full bg-[#FF6B00]/25 blur-xs animate-pulse pointer-events-none" />

          <AnimatePresence mode="wait">
            {isOpen ? (
              <motion.div
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <X className="w-5 h-5" />
              </motion.div>
            ) : (
              <motion.div
                key="open"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="relative flex items-center justify-center font-bold tracking-wide"
              >
                <span className="text-[13px] font-black tracking-wider uppercase text-white font-mono drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                  Ask
                </span>
                <span
                  className={`absolute -top-1.5 -right-2 w-2 h-2 rounded-full border border-slate-900 animate-pulse ${
                    aiConfigured === false
                      ? 'bg-amber-400 shadow-[0_0_6px_#fbbf24]'
                      : 'bg-emerald-400 shadow-[0_0_6px_#34d399]'
                  }`}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </motion.div>

      {/* CHAT WINDOW */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key={`window-${dockSide}-${dragResetKey}`}
            drag
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={dragBoundaryRef}
            dragElastic={0.08}
            dragMomentum={false}
            onDragEnd={handleWindowDragEnd}
            style={{ y: windowY }}
            whileDrag={{
              scale: 1.01,
              boxShadow:
                '0 30px 60px -12px rgba(0,0,0,0.95), 0 0 25px rgba(74,126,184,0.4)',
            }}
            initial={{ opacity: 0, y: windowY + 25, scale: 0.94 }}
            animate={{ opacity: 1, y: windowY, scale: 1 }}
            exit={{ opacity: 0, y: windowY + 25, scale: 0.94 }}
            transition={{ type: 'spring', damping: 25, stiffness: 320 }}
            className={`fixed bottom-18 sm:bottom-20 ${
              dockSide === 'right'
                ? 'right-3 sm:right-5 left-3 sm:left-auto'
                : 'left-3 sm:left-5 right-3 sm:right-auto'
            } z-50 w-[calc(100vw-1.5rem)] sm:w-[385px] h-[530px] max-h-[84dvh] flex flex-col rounded-3xl overflow-hidden border border-white/15 bg-[#0A0A0E]/98 backdrop-blur-md shadow-2xl shadow-black text-slate-200`}
          >
            {/* CHAT HEADER */}
            <div
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest('button, a, select, input, textarea')) return;
                dragControls.start(e);
              }}
              className="px-3.5 py-2.5 bg-gradient-to-r from-[#111827] via-[#0B1938] to-[#111827] border-b border-white/10 flex items-center justify-between shrink-0 cursor-grab active:cursor-grabbing select-none"
              title="Drag header to move up/down or switch side"
            >
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center p-0.5 rounded text-slate-400 hover:text-white transition-colors cursor-grab">
                  <GripVertical className="w-3.5 h-3.5 text-slate-400/80" />
                </div>

                <div className="relative flex items-center justify-center px-2 h-7 rounded-lg bg-[#FF6B00] shadow-md">
                  <span className="text-[10px] font-black uppercase text-white font-mono tracking-wider">
                    SRT
                  </span>
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-[#111827] ${
                      aiConfigured === false ? 'bg-amber-400' : 'bg-emerald-400'
                    }`}
                  />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-xs sm:text-sm font-bold text-white tracking-wide">
                      SRTRONIX AI
                    </h3>
                    <span
                      className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-semibold ${
                        aiConfigured === false
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-cyan-400/20 text-cyan-300'
                      }`}
                    >
                      {aiConfigured === false ? 'Setup Pending' : 'Product Assistant'}
                    </span>
                  </div>
                  <p className="text-[9px] text-slate-300">
                    Technical Support &amp; B2B Quotations
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 text-slate-300">
                <button
                  type="button"
                  onClick={toggleDockSide}
                  title={dockSide === 'right' ? 'Switch to left side' : 'Switch to right side'}
                  aria-label={dockSide === 'right' ? 'Switch to left side' : 'Switch to right side'}
                  className="p-1 rounded-md hover:bg-white/10 hover:text-white transition-colors cursor-pointer text-slate-300"
                >
                  {dockSide === 'right' ? (
                    <ArrowLeftToLine className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowRightToLine className="w-3.5 h-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleResetPosition}
                  title="Reset to bottom-right"
                  aria-label="Reset window position"
                  className="p-1 rounded-md hover:bg-white/10 hover:text-white transition-colors cursor-pointer text-slate-300"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <a
                  href="https://wa.me/917022429004?text=Hello%20SRTRONIX%20Team,%20I%20am%20visiting%20your%20website%20and%20would%20like%20assistance."
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Connect on WhatsApp"
                  className="p-1 rounded-md bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300 transition-colors"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                </a>

                {activeTab === 'chat' && (
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    title={isMuted ? 'Unmute voice output' : 'Mute voice output'}
                    aria-label={isMuted ? 'Unmute voice output' : 'Mute voice output'}
                    className={`p-1 rounded-md transition-colors cursor-pointer ${
                      isMuted
                        ? 'bg-red-500/15 text-red-300 hover:bg-red-500/25'
                        : 'hover:bg-white/10 hover:text-white text-slate-300'
                    }`}
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                )}

                {activeTab === 'chat' && (
                  <button
                    type="button"
                    onClick={handleClearChat}
                    title="Clear chat"
                    aria-label="Clear chat"
                    className="p-1 rounded-md hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCloseChat}
                  title="Close chat"
                  aria-label="Close chat"
                  className="p-1 rounded-md hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* TAB BAR */}
            <div className="flex border-b border-slate-800 bg-slate-950/80 px-1.5 py-1 text-[11px] font-medium gap-1">
              <button
                type="button"
                onClick={() => handleSwitchTab('chat')}
                className={`flex-1 py-1.5 px-2 rounded-full flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'chat'
                    ? 'bg-[#FF6B00] text-white shadow-xs font-semibold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <MessageSquare className="w-3 h-3" />
                <span>AI Chat</span>
              </button>

              <button
                type="button"
                onClick={() => handleSwitchTab('quote')}
                className={`flex-1 py-1.5 px-2 rounded-full flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'quote'
                    ? 'bg-[#FF6B00] text-white shadow-xs font-semibold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <FileText className="w-3 h-3" />
                <span>Request a Quote</span>
              </button>
            </div>

            {/* TAB 1: AI CHAT */}
            {activeTab === 'chat' && (
              <>
                {/* VOICE CONTROLS SUB-BAR */}
                <div className="px-2.5 py-1.5 bg-slate-950/90 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-1.5 text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={voiceMode ? handleEndVoiceMode : handleToggleVoiceMode}
                      disabled={cooldownSeconds > 0}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold transition-all cursor-pointer disabled:opacity-50 ${
                        voiceMode
                          ? 'bg-red-500/20 border border-red-500/45 text-red-200 hover:bg-red-500/30'
                          : 'bg-[#0f2a4a]/80 border border-[#4A7EB8]/45 text-sky-200 hover:bg-[#153963] hover:text-white'
                      }`}
                    >
                      {voiceMode ? (
                        <>
                          <PhoneOff className="w-3 h-3" />
                          <span>End Voice</span>
                        </>
                      ) : (
                        <>
                          <AudioLines className="w-3 h-3 text-[#FF8A33]" />
                          <span>Voice Mode</span>
                        </>
                      )}
                    </button>

                    {(voiceState === 'speaking' || speakingMessageId) && (
                      <button
                        type="button"
                        onClick={stopSpeaking}
                        title="Stop speaking"
                        aria-label="Stop speaking"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-200 hover:bg-amber-500/30 font-medium cursor-pointer"
                      >
                        <Square className="w-2.5 h-2.5 fill-current" />
                        <span>Stop</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {speechInputSupported && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = !voiceAutoSend;
                          voiceAutoSendRef.current = next;
                          setVoiceAutoSend(next);
                        }}
                        title={
                          voiceAutoSend
                            ? 'Voice input submits automatically; click to switch to review-before-send'
                            : 'Voice input fills box for review; click to switch to auto-submit'
                        }
                        className="px-2 py-0.5 rounded-full border border-slate-700 bg-slate-900 text-slate-300 hover:text-white hover:border-slate-500 transition-colors cursor-pointer"
                      >
                        {voiceAutoSend ? 'Auto-send' : 'Review text'}
                      </button>
                    )}

                    <div
                      className="inline-flex items-center rounded-full border border-slate-800 bg-slate-900 p-0.5"
                      role="group"
                      aria-label="Voice language"
                    >
                      {VOICE_LANGUAGES.map((lang) => (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => handleLanguageChange(lang.code)}
                          title={`${lang.label} voice`}
                          className={`px-1.5 py-0.5 rounded-full text-[9px] font-semibold transition-colors cursor-pointer ${
                            voiceLanguage === lang.code
                              ? 'bg-[#FF6B00] text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {lang.shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* LIVE VOICE STATUS / NOTICE BANNER */}
                {(voiceState !== 'idle' || interimTranscript || voiceNotice) && (
                  <div
                    className={`px-3 py-1.5 border-b text-[11px] flex items-center justify-between gap-2 ${
                      voiceNotice && voiceState === 'idle'
                        ? 'bg-amber-950/50 border-amber-500/30 text-amber-200'
                        : voiceState === 'listening'
                          ? 'bg-[#FF6B00]/15 border-[#FF6B00]/35 text-orange-100'
                          : 'bg-sky-950/50 border-[#4A7EB8]/35 text-sky-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {voiceState === 'listening' && (
                        <span className="inline-flex items-end gap-0.5 h-3 shrink-0" aria-hidden="true">
                          <span className="w-0.5 h-2 bg-[#FF8A33] rounded-full animate-pulse" />
                          <span className="w-0.5 h-3 bg-[#FF6B00] rounded-full animate-pulse [animation-delay:150ms]" />
                          <span className="w-0.5 h-1.5 bg-[#FF8A33] rounded-full animate-pulse [animation-delay:300ms]" />
                        </span>
                      )}
                      {voiceState === 'speaking' && (
                        <Volume2 className="w-3.5 h-3.5 text-cyan-300 animate-pulse shrink-0" />
                      )}
                      {voiceState === 'thinking' && (
                        <AudioLines className="w-3.5 h-3.5 text-sky-300 animate-pulse shrink-0" />
                      )}
                      <span className="truncate">
                        {voiceState === 'listening'
                          ? interimTranscript
                            ? `“${interimTranscript}”`
                            : `Listening (${getLanguageConfig(voiceLanguage).label})... speak now`
                          : voiceState === 'speaking'
                            ? `Speaking in ${getLanguageConfig(voiceLanguage).label}...`
                            : voiceState === 'thinking'
                              ? 'Processing your voice question...'
                              : voiceNotice}
                      </span>
                    </div>

                    {voiceNotice && voiceState === 'idle' && (
                      <button
                        type="button"
                        onClick={() => setVoiceNotice(null)}
                        aria-label="Dismiss voice notice"
                        className="text-amber-300 hover:text-white p-0.5 shrink-0 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}

                {aiConfigured === false && (
                  <div className="px-3 py-2 bg-amber-950/60 border-b border-amber-500/30 flex items-start gap-2 text-[11px] text-amber-200">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <span className="font-semibold">AI configuration incomplete:</span>{' '}
                      <code className="text-amber-300">GROQ_API_KEY</code> is not configured on the
                      server yet. You can still submit a{' '}
                      <button
                        type="button"
                        onClick={() => handleSwitchTab('quote')}
                        className="underline font-semibold text-white hover:text-[#FF8A33] cursor-pointer"
                      >
                        Request a Quote
                      </button>
                      .
                    </div>
                  </div>
                )}

                <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 text-xs scrollbar-thin scrollbar-thumb-slate-700">
                  {messages.map((m) => {
                    const isUser = m.role === 'user';
                    const isCurrentlyStreaming = streamingMessageId === m.id;

                    return (
                      <motion.div
                        key={m.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className={`flex gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
                      >
                        {!isUser && (
                          <div className="w-5 h-5 rounded-full bg-[#0f2a4a] border border-[#4A7EB8]/40 flex items-center justify-center shrink-0 mt-0.5">
                            <span className="text-[7px] font-black uppercase text-[#7bb0ed] font-mono">
                              AI
                            </span>
                          </div>
                        )}

                        <div
                          className={`max-w-[86%] rounded-xl px-3 py-2 shadow-md ${
                            isUser
                              ? 'bg-gradient-to-r from-[#2563eb] to-[#4A7EB8] text-white rounded-br-xs'
                              : m.isSystemNotice && m.id !== 'welcome-1'
                                ? 'bg-amber-950/50 border border-amber-500/40 text-amber-100 rounded-bl-xs'
                                : 'bg-slate-900/90 border border-slate-800 text-slate-200 rounded-bl-xs'
                          }`}
                        >
                          {renderFormattedContent(m.content)}
                          {isCurrentlyStreaming && (
                            <span className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-[#FF8A33] animate-pulse" />
                          )}
                          <div
                            className={`text-[9px] mt-1 flex items-center justify-between gap-2 select-none ${
                              isUser ? 'text-blue-100/70' : 'text-slate-500'
                            }`}
                          >
                            {!isUser && !isCurrentlyStreaming && (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleSwitchTab('quote')}
                                  className="text-[9px] text-[#FF8A33] hover:text-white underline cursor-pointer"
                                >
                                  Request a Quote →
                                </button>
                                {speechOutputSupported && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (speakingMessageId === m.id) {
                                        stopSpeaking();
                                      } else {
                                        speakText(m.content, m.id);
                                      }
                                    }}
                                    title={speakingMessageId === m.id ? 'Stop speaking' : 'Listen to response'}
                                    aria-label={speakingMessageId === m.id ? 'Stop speaking' : 'Listen to response'}
                                    className="inline-flex items-center gap-0.5 text-[9px] text-slate-400 hover:text-cyan-300 cursor-pointer"
                                  >
                                    {speakingMessageId === m.id ? (
                                      <>
                                        <Square className="w-2.5 h-2.5 fill-current text-amber-300" />
                                        <span className="text-amber-300">Stop</span>
                                      </>
                                    ) : (
                                      <>
                                        <Volume2 className="w-2.5 h-2.5" />
                                        <span>Listen</span>
                                      </>
                                    )}
                                  </button>
                                )}
                              </div>
                            )}
                            <span className="ml-auto">{m.timestamp}</span>
                          </div>
                        </div>

                        {isUser && (
                          <div className="w-5 h-5 rounded-full bg-blue-600 border border-blue-400/40 flex items-center justify-center shrink-0 mt-0.5">
                            <User className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </motion.div>
                    );
                  })}

                  {/* Typing Indicator prior to first streamed token */}
                  {isLoading && !streamingMessageId && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 text-slate-400 pl-7 text-xs"
                    >
                      <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#7bb0ed] animate-bounce [animation-delay:-0.3s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#7bb0ed] animate-bounce [animation-delay:-0.15s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#7bb0ed] animate-bounce" />
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">
                        SRTRONIX AI is thinking...
                      </span>
                    </motion.div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* SUGGESTED QUESTIONS */}
                {messages.length <= 3 && !isLoading && !streamingMessageId && (
                  <div className="px-2.5 py-1.5 border-t border-slate-800/80 bg-slate-950/60 flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                    {INITIAL_SUGGESTIONS.map((s, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={cooldownSeconds > 0}
                        onClick={() => handleSendMessage(s)}
                        className="text-[10px] text-slate-300 hover:text-white bg-slate-900/90 hover:bg-[#0f2a4a] border border-slate-800 hover:border-[#4A7EB8]/60 px-2 py-1 rounded-full transition-all text-left cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                {/* CHAT INPUT FORM */}
                <div className="p-2.5 bg-slate-950 border-t border-slate-800/80">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleSendMessage();
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      ref={inputRef}
                      type="text"
                      maxLength={MAX_MESSAGE_CHARS}
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder={
                        cooldownSeconds > 0
                          ? `Rate limit cooldown (${cooldownSeconds}s)...`
                          : voiceState === 'listening'
                            ? 'Listening... speak or type here'
                            : 'Ask or speak about specs, scopes...'
                      }
                      disabled={isLoading || Boolean(streamingMessageId) || cooldownSeconds > 0}
                      className="flex-1 min-w-0 bg-slate-900 text-white placeholder-slate-500 text-xs px-3 py-2 rounded-lg border border-slate-800 focus:border-[#4A7EB8] focus:outline-none focus:ring-1 focus:ring-[#4A7EB8] transition-all disabled:opacity-50"
                    />

                    <button
                      type="button"
                      onClick={handleToggleMic}
                      disabled={isLoading || Boolean(streamingMessageId) || cooldownSeconds > 0}
                      title={
                        voiceState === 'listening'
                          ? 'Stop listening'
                          : speechInputSupported
                            ? 'Speak your question'
                            : 'Voice input unsupported in this browser'
                      }
                      aria-label={voiceState === 'listening' ? 'Stop microphone' : 'Start microphone'}
                      className={`relative flex items-center justify-center w-8 h-8 rounded-full border transition-all cursor-pointer shrink-0 disabled:opacity-40 ${
                        voiceState === 'listening'
                          ? 'bg-red-600 border-red-400 text-white animate-pulse'
                          : speechInputSupported
                            ? 'bg-slate-900 border-slate-700 text-slate-200 hover:border-[#FF6B00] hover:text-[#FF8A33]'
                            : 'bg-slate-900/60 border-slate-800 text-slate-500'
                      }`}
                    >
                      {voiceState === 'listening' ? (
                        <MicOff className="w-3.5 h-3.5" />
                      ) : (
                        <Mic className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      type="submit"
                      disabled={
                        !inputValue.trim() ||
                        isLoading ||
                        Boolean(streamingMessageId) ||
                        cooldownSeconds > 0
                      }
                      aria-label="Send message"
                      className="flex items-center justify-center w-8 h-8 rounded-full bg-[#FF6B00] hover:bg-[#E55D00] text-white disabled:opacity-40 transition-all cursor-pointer shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>

                  <div className="mt-1.5 flex items-center justify-between text-[9px] text-slate-500 px-1">
                    <span>
                      {cooldownSeconds > 0
                        ? `Rate limit cooldown: retry in ${cooldownSeconds}s`
                        : remainingChars <= 150
                          ? `${remainingChars} characters left`
                          : 'SRTRONIX Instruments • Bengaluru'}
                    </span>
                    <a
                      href="https://wa.me/917022429004?text=Hello%20SRTRONIX,%20I%20would%20like%20to%20connect%20with%20a%20sales%20engineer."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium"
                    >
                      <WhatsAppIcon className="w-2.5 h-2.5 fill-current" />
                      <span>WhatsApp Desk</span>
                    </a>
                  </div>
                </div>
              </>
            )}

            {/* TAB 2: REQUEST A QUOTE (SAVES TO SUPABASE ENQUIRIES WITHOUT PUBLIC PRICING) */}
            {activeTab === 'quote' && (
              <div className="flex-1 overflow-y-auto p-3 flex flex-col justify-between text-xs space-y-3 scrollbar-thin scrollbar-thumb-slate-700">
                {quoteSuccessRef ? (
                  <div className="my-auto text-center space-y-2.5 p-3.5 bg-slate-900/90 border border-emerald-500/30 rounded-2xl">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h4 className="text-sm font-bold text-white">Quotation Request Submitted</h4>
                    <p className="text-xs text-slate-300">
                      Reference Number:
                      <strong className="text-cyan-300 font-mono text-xs block mt-0.5">
                        {quoteSuccessRef}
                      </strong>
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Our sales engineering team will review your quotation request and follow up via
                      email or phone.
                    </p>

                    <div className="pt-1.5 flex flex-col gap-1.5">
                      <a
                        href={`https://wa.me/917022429004?text=${encodeURIComponent(
                          `Hello SRTRONIX, I submitted quotation request Ref: ${quoteSuccessRef}. Please share your official quotation.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                        <span>Follow Up on WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => {
                          setQuoteSuccessRef(null);
                          setActiveTab('chat');
                        }}
                        className="text-slate-400 hover:text-white text-[11px] underline pt-0.5 cursor-pointer"
                      >
                        Return to AI Chat
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitQuote} className="space-y-2">
                    <div className="border-b border-slate-800 pb-1.5">
                      <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#FF8A33]" />
                        <span>Request a Quotation</span>
                      </h4>
                      <p className="text-[10px] text-slate-400">
                        Institutional, bulk &amp; B2B quotation enquiries — no automated pricing estimates
                      </p>
                    </div>

                    {quoteError && (
                      <div className="p-2 rounded-lg bg-red-900/30 border border-red-500/50 text-red-200 text-xs">
                        {quoteError}
                      </div>
                    )}

                    {/* Honeypot field for automated spam bots */}
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      value={quoteForm.website}
                      onChange={(e) => setQuoteForm({ ...quoteForm, website: e.target.value })}
                      className="hidden"
                    />

                    <div className="space-y-0.5">
                      <label htmlFor="chat-customerName" className="text-[10px] font-medium text-slate-300">
                        Customer Name *
                      </label>
                      <input
                        id="chat-customerName"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={quoteForm.customerName}
                        onChange={(e) => setQuoteForm({ ...quoteForm, customerName: e.target.value })}
                        placeholder="e.g. Dr. Rajesh Kumar"
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#4A7EB8]"
                      />
                    </div>

                    <div className="grid grid-cols-1 xs:grid-cols-2 gap-2">
                      <div className="space-y-0.5">
                        <label htmlFor="chat-email" className="text-[10px] font-medium text-slate-300">
                          Email *
                        </label>
                        <input
                          id="chat-email"
                          type="email"
                          required
                          maxLength={160}
                          value={quoteForm.email}
                          onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
                          placeholder="name@company.com"
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#4A7EB8]"
                        />
                      </div>

                      <div className="space-y-0.5">
                        <label htmlFor="chat-phone" className="text-[10px] font-medium text-slate-300">
                          Phone *
                        </label>
                        <input
                          id="chat-phone"
                          type="tel"
                          required
                          maxLength={30}
                          value={quoteForm.phone}
                          onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })}
                          placeholder="+91 98765 43210"
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#4A7EB8]"
                        />
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <label htmlFor="chat-companyName" className="text-[10px] font-medium text-slate-300">
                        Company / Institution *
                      </label>
                      <input
                        id="chat-companyName"
                        type="text"
                        required
                        minLength={2}
                        maxLength={160}
                        value={quoteForm.companyName}
                        onChange={(e) => setQuoteForm({ ...quoteForm, companyName: e.target.value })}
                        placeholder="e.g. Embedded Systems Pvt. Ltd."
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#4A7EB8]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div className="sm:col-span-2 space-y-0.5">
                        <label htmlFor="chat-product" className="text-[10px] font-medium text-slate-300">
                          Product *
                        </label>
                        <select
                          id="chat-product"
                          value={quoteForm.selectedProductKey}
                          onChange={(e) =>
                            setQuoteForm({ ...quoteForm, selectedProductKey: e.target.value })
                          }
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#4A7EB8]"
                        >
                          {allQuoteProducts.map((prod) => (
                            <option key={prod.id} value={prod.id}>
                              {prod.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-0.5">
                        <label htmlFor="chat-quantity" className="text-[10px] font-medium text-slate-300">
                          Quantity *
                        </label>
                        <input
                          id="chat-quantity"
                          type="number"
                          required
                          min={1}
                          max={10000}
                          value={quoteForm.quantity}
                          onChange={(e) => setQuoteForm({ ...quoteForm, quantity: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#4A7EB8]"
                        />
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <label htmlFor="chat-requirements" className="text-[10px] font-medium text-slate-300">
                        Additional Requirements
                      </label>
                      <textarea
                        id="chat-requirements"
                        rows={2}
                        maxLength={1500}
                        value={quoteForm.message}
                        onChange={(e) => setQuoteForm({ ...quoteForm, message: e.target.value })}
                        placeholder="Custom bench modules, institutional tender specs, or delivery location..."
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#4A7EB8]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingQuote}
                      className="w-full py-2 bg-[#FF6B00] hover:bg-[#E55D00] text-white font-semibold rounded-lg text-xs transition-all shadow-md disabled:opacity-50 cursor-pointer"
                    >
                      {isSubmittingQuote ? 'Submitting Request...' : 'Submit Quotation Request'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default AIChatbot;
