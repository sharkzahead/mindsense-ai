import {
  FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import ReactMarkdown from "react-markdown";

import api from "@/services/api/api";
import LocationSharing from "@/components/emergency/LocationSharing";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface ChatResponse {
  reply: string;
  is_crisis: boolean;

  sentiment?: string | null;
  sentiment_confidence?: number | null;

  facial_emotion?: string | null;
  facial_confidence?: number | null;

  sleep_hours?: number | null;
  sleep_score?: number | null;

  stress_level?: number | null;
  stress_category?: string | null;

  phq9_score?: number | null;
  phq9_severity?: string | null;

  gad7_score?: number | null;
  gad7_severity?: string | null;

  exercise_score?: number | null;
  social_score?: number | null;
}

const QUICK_PROMPTS = [
  "I'm feeling stressed today.",
  "I feel anxious and overwhelmed.",
  "I don't feel motivated lately.",
  "I just need someone to talk to.",
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome-message",
  role: "assistant",
  content:
    "Hi, I'm MindSense AI. I'm here to listen and support you. You can tell me how you're feeling, what's bothering you, or simply talk about your day.",
  timestamp: new Date(),
};

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    INITIAL_MESSAGE,
  ]);

  const [input, setInput] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const [error, setError] = useState("");

  const [showLocationSharing, setShowLocationSharing] =
    useState(false);

  const [autoStartEmergency, setAutoStartEmergency] =
    useState(false);

  const [isListening, setIsListening] = useState(false);

  const messagesEndRef =
    useRef<HTMLDivElement | null>(null);

  const recognitionRef =
    useRef<any>(null);

  // ============================================================
  // SCROLL TO BOTTOM
  // ============================================================

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  // ============================================================
  // VOICE RECOGNITION SETUP
  // ============================================================

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      return;
    }

    const recognition =
      new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      let transcript = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        transcript +=
          event.results[i][0].transcript;
      }

      setInput(transcript);
    };

    recognition.onerror = (event: any) => {
      console.error(
        "Speech recognition error:",
        event,
      );

      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current =
      recognition;

    return () => {
      try {
        recognition.stop();
      } catch {
        // Already stopped.
      }

      recognitionRef.current = null;
    };
  }, []);

  // ============================================================
  // START / STOP VOICE
  // ============================================================

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      setError(
        "Voice input is not supported by this browser. Please use Chrome or Edge.",
      );

      return;
    }

    setError("");

    if (isListening) {
      recognitionRef.current.stop();

      setIsListening(false);

      return;
    }

    try {
      recognitionRef.current.start();
    } catch (err) {
      console.error(
        "Unable to start voice recognition:",
        err,
      );
    }
  };

  // ============================================================
  // CLEAN MARKDOWN
  // ============================================================

  const cleanMarkdown = (
    content: string,
  ) => {
    return content.replace(
      /\\([*#_`])/g,
      "$1",
    );
  };

  // ============================================================
  // GET AI RESPONSE
  // ============================================================

  const getAIResponse = async (
    message: string,
  ): Promise<ChatResponse> => {
    try {
      const response =
        await api.post<ChatResponse>(
          "/ai/chat",
          {
            message: message,
          },
        );

      console.log(
        "MindSense AI response:",
        response.data,
      );

      console.log(
        "AI crisis status:",
        response.data.is_crisis,
      );

      return response.data;
    } catch (err: any) {
      console.error(
        "Chat API error:",
        err?.response?.data ||
          err,
      );

      throw err;
    }
  };

  // ============================================================
  // SEND MESSAGE
  // ============================================================

  const sendMessage = async (
    event?: FormEvent,
  ) => {
    event?.preventDefault();

    const text =
      input.trim();

    if (
      !text ||
      isLoading
    ) {
      return;
    }

    setError("");

    const userMessage: ChatMessage = {
      id: `${Date.now()}-user`,
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages(
      (previous) => [
        ...previous,
        userMessage,
      ],
    );

    setInput("");

    setIsLoading(true);

    try {
      const result =
        await getAIResponse(
          text,
        );

      const assistantMessage:
        ChatMessage = {
        id:
          `${Date.now()}-assistant`,
        role: "assistant",
        content:
          result.reply ||
          "I'm here with you. Could you tell me a little more about what you're experiencing?",
        timestamp:
          new Date(),
      };

      setMessages(
        (previous) => [
          ...previous,
          assistantMessage,
        ],
      );

      // ========================================================
      // CRISIS FLOW
      // ========================================================

      if (
        result.is_crisis === true
      ) {
        console.log(
          "Crisis detected. Starting emergency location flow.",
        );

        setShowLocationSharing(
          true,
        );

        setAutoStartEmergency(
          true,
        );
      }
    } catch (err) {
      console.error(
        "Unable to get AI response:",
        err,
      );

      const fallbackMessage:
        ChatMessage = {
        id:
          `${Date.now()}-error`,
        role: "assistant",
        content:
          "I'm having trouble connecting to the MindSense AI service right now. Please make sure your backend server is running and try again.",
        timestamp:
          new Date(),
      };

      setMessages(
        (previous) => [
          ...previous,
          fallbackMessage,
        ],
      );

      setError(
        "Unable to connect to the AI service.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================
  // QUICK PROMPT
  // ============================================================

  const useQuickPrompt = (
    prompt: string,
  ) => {
    setInput(prompt);
  };

  // ============================================================
  // CLEAR CHAT
  // ============================================================

  const clearChat = () => {
    setMessages([
      {
        ...INITIAL_MESSAGE,
        id:
          `welcome-${Date.now()}`,
        timestamp:
          new Date(),
      },
    ]);

    setInput("");

    setError("");

    setShowLocationSharing(
      false,
    );

    setAutoStartEmergency(
      false,
    );
  };

  // ============================================================
  // FORMAT TIME
  // ============================================================

  const formatTime = (
    date: Date,
  ) => {
    return date.toLocaleTimeString(
      [],
      {
        hour: "2-digit",
        minute: "2-digit",
      },
    );
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="flex h-full min-h-screen flex-col bg-[#020617] text-white">

      {/* ====================================================== */}
      {/* HEADER */}
      {/* ====================================================== */}

      <header className="border-b border-white/10 bg-[#071025]/95 px-6 py-4 backdrop-blur">

        <div className="flex items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">

              <span className="text-xl">
                🧠
              </span>

            </div>

            <div>

              <h1 className="text-lg font-semibold">
                MindSense AI
              </h1>

              <div className="flex items-center gap-2">

                <span className="h-2 w-2 rounded-full bg-green-400" />

                <span className="text-xs text-white/60">
                  AI Wellness Assistant
                </span>

              </div>

            </div>

          </div>

          <button
            type="button"
            onClick={clearChat}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            Clear Chat
          </button>

        </div>

      </header>

      {/* ====================================================== */}
      {/* MAIN */}
      {/* ====================================================== */}

      <main className="flex min-h-0 flex-1 flex-col">

        {/* ==================================================== */}
        {/* MESSAGES */}
        {/* ==================================================== */}

        <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8">

          <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">

            {messages.map(
              (message) => {

                const isUser =
                  message.role ===
                  "user";

                return (

                  <div
                    key={message.id}
                    className={`flex ${
                      isUser
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >

                    <div
                      className={`flex max-w-[85%] items-end gap-3 md:max-w-[75%] ${
                        isUser
                          ? "flex-row-reverse"
                          : "flex-row"
                      }`}
                    >

                      {/* AVATAR */}

                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                          isUser
                            ? "bg-indigo-600"
                            : "bg-gradient-to-br from-purple-500 to-indigo-600"
                        }`}
                      >
                        <span className="text-sm">
                          {isUser
                            ? "👤"
                            : "🧠"}
                        </span>
                      </div>

                      {/* MESSAGE */}

                      <div>

                        <div
                          className={`rounded-2xl px-4 py-3 text-sm leading-6 shadow-lg ${
                            isUser
                              ? "rounded-br-md bg-indigo-600 text-white"
                              : "rounded-bl-md border border-white/10 bg-[#111827] text-white/90"
                          }`}
                        >

                          {message.role ===
                          "assistant" ? (

                            <ReactMarkdown
                              components={{

                                p: ({
                                  children,
                                }) => (
                                  <p className="mb-3 last:mb-0">
                                    {children}
                                  </p>
                                ),

                                strong: ({
                                  children,
                                }) => (
                                  <strong className="font-semibold text-white">
                                    {children}
                                  </strong>
                                ),

                                em: ({
                                  children,
                                }) => (
                                  <em className="italic text-white/90">
                                    {children}
                                  </em>
                                ),

                                ul: ({
                                  children,
                                }) => (
                                  <ul className="mb-3 ml-5 list-disc space-y-2">
                                    {children}
                                  </ul>
                                ),

                                ol: ({
                                  children,
                                }) => (
                                  <ol className="mb-3 ml-5 list-decimal space-y-2">
                                    {children}
                                  </ol>
                                ),

                                li: ({
                                  children,
                                }) => (
                                  <li className="pl-1">
                                    {children}
                                  </li>
                                ),

                                h1: ({
                                  children,
                                }) => (
                                  <h1 className="mb-3 text-lg font-semibold text-white">
                                    {children}
                                  </h1>
                                ),

                                h2: ({
                                  children,
                                }) => (
                                  <h2 className="mb-3 text-base font-semibold text-white">
                                    {children}
                                  </h2>
                                ),

                                h3: ({
                                  children,
                                }) => (
                                  <h3 className="mb-2 text-sm font-semibold text-white">
                                    {children}
                                  </h3>
                                ),

                                blockquote: ({
                                  children,
                                }) => (
                                  <blockquote className="my-3 border-l-2 border-indigo-400/50 pl-3 text-white/70">
                                    {children}
                                  </blockquote>
                                ),

                                code: ({
                                  children,
                                }) => (
                                  <code className="rounded bg-black/30 px-1.5 py-0.5 text-xs">
                                    {children}
                                  </code>
                                ),

                              }}
                            >
                              {cleanMarkdown(
                                message.content,
                              )}
                            </ReactMarkdown>

                          ) : (

                            message.content

                          )}

                        </div>

                        <div
                          className={`mt-1 px-1 text-[10px] text-white/35 ${
                            isUser
                              ? "text-right"
                              : "text-left"
                          }`}
                        >
                          {formatTime(
                            message.timestamp,
                          )}
                        </div>

                      </div>

                    </div>

                  </div>

                );
              },
            )}

            {/* ================================================= */}
            {/* TYPING INDICATOR */}
            {/* ================================================= */}

            {isLoading && (

              <div className="flex justify-start">

                <div className="flex items-end gap-3">

                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-indigo-600">
                    🧠
                  </div>

                  <div className="rounded-2xl rounded-bl-md border border-white/10 bg-[#111827] px-5 py-4">

                    <div className="flex items-center gap-1">

                      <span className="h-2 w-2 animate-bounce rounded-full bg-white/50" />

                      <span
                        className="h-2 w-2 animate-bounce rounded-full bg-white/50"
                        style={{
                          animationDelay:
                            "150ms",
                        }}
                      />

                      <span
                        className="h-2 w-2 animate-bounce rounded-full bg-white/50"
                        style={{
                          animationDelay:
                            "300ms",
                        }}
                      />

                    </div>

                  </div>

                </div>

              </div>

            )}

            <div ref={messagesEndRef} />

          </div>

        </div>

        {/* ==================================================== */}
        {/* QUICK PROMPTS */}
        {/* ==================================================== */}

        {messages.length <= 1 && (

          <div className="border-t border-white/5 bg-[#020617] px-4 py-4 md:px-8">

            <div className="mx-auto max-w-4xl">

              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-white/40">
                Try asking
              </p>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">

                {QUICK_PROMPTS.map(
                  (prompt) => (

                    <button
                      key={prompt}
                      type="button"
                      onClick={() =>
                        useQuickPrompt(
                          prompt,
                        )
                      }
                      className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left text-sm text-white/70 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white"
                    >
                      {prompt}
                    </button>

                  ),
                )}

              </div>

            </div>

          </div>

        )}

        {/* ==================================================== */}
        {/* ERROR */}
        {/* ==================================================== */}

        {error && (

          <div className="px-4 pb-2 md:px-8">

            <div className="mx-auto max-w-4xl rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2">

              <p className="text-xs text-red-300">
                {error}
              </p>

            </div>

          </div>

        )}

        {/* ==================================================== */}
        {/* INPUT */}
        {/* ==================================================== */}

        <div className="border-t border-white/10 bg-[#071025] px-4 py-4 md:px-8">

          <div className="mx-auto max-w-4xl">

            <form
              onSubmit={sendMessage}
              className="flex items-end gap-2 rounded-2xl border border-white/10 bg-[#0b1328] p-2 shadow-xl"
            >

              {/* VOICE BUTTON */}

              <button
                type="button"
                onClick={toggleVoiceInput}
                title={
                  isListening
                    ? "Stop listening"
                    : "Voice input"
                }
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
                  isListening
                    ? "bg-red-500 text-white"
                    : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
                }`}
              >
                {isListening
                  ? "⏹"
                  : "🎤"}
              </button>

              {/* TEXT INPUT */}

              <textarea
                value={input}
                onChange={(event) =>
                  setInput(
                    event.target.value,
                  )
                }
                onKeyDown={(event) => {

                  if (
                    event.key === "Enter" &&
                    !event.shiftKey
                  ) {

                    event.preventDefault();

                    void sendMessage();
                  }

                }}
                placeholder="Tell MindSense how you're feeling..."
                rows={1}
                disabled={isLoading}
                className="max-h-32 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-white/30 disabled:cursor-not-allowed disabled:opacity-50"
              />

              {/* SEND BUTTON */}

              <button
                type="submit"
                disabled={
                  !input.trim() ||
                  isLoading
                }
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-lg transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                title="Send message"
              >
                ➤
              </button>

            </form>

            <div className="mt-2 flex items-center justify-between px-1">

              <p className="text-[10px] text-white/30">
                MindSense AI provides wellness
                support, not medical diagnosis.
              </p>

              <span className="hidden text-[10px] text-white/30 sm:block">
                Enter to send • Shift + Enter for new line
              </span>

            </div>

            {/* ================================================= */}
            {/* EMERGENCY LOCATION */}
            {/* ================================================= */}

            <div className="mt-4">

              <button
                type="button"
                onClick={() =>
                  setShowLocationSharing(
                    (previous) =>
                      !previous,
                  )
                }
                className="flex w-full items-center justify-between rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-left transition hover:bg-red-500/10"
              >

                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-500/10">
                    📍
                  </div>

                  <div>

                    <p className="text-sm font-medium text-red-200">
                      Emergency Location Sharing
                    </p>

                    <p className="text-xs text-white/40">
                      Temporarily share your location
                      when you need help.
                    </p>

                  </div>

                </div>

                <span className="text-white/40">
                  {showLocationSharing
                    ? "▲"
                    : "▼"}
                </span>

              </button>

              {showLocationSharing && (

                <div className="mt-3">

                  <LocationSharing
                    autoStart={
                      autoStartEmergency
                    }
                    notifyContactsOnStart={
                      autoStartEmergency
                    }
                  />

                </div>

              )}

            </div>

          </div>

        </div>

      </main>

    </div>
  );
}