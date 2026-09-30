import {
  useEffect,
  useRef,
  useState,
} from "react";

import ReactMarkdown from "react-markdown";

import {
  AlertTriangle,
  MessageCircle,
  Phone,
  ShieldAlert,
  X,
} from "lucide-react";

import api from "@/services/api/api";

import VoiceInput from "@/components/speech/VoiceInput";

import LocationSharing from "@/components/emergency/LocationSharing";


interface Message {
  id?: number;
  role: "user" | "assistant";
  content: string;
  created_at?: string;
}


interface EmergencyContact {
  id: number;
  name: string;
  phone: string;
  relationship: string | null;
}


interface ChatResponse {
  reply: string;
  is_crisis: boolean;
}


const ChatPage = () => {

  const [messages, setMessages] =
    useState<Message[]>([]);

  const [input, setInput] =
    useState("");

  const [loadingHistory, setLoadingHistory] =
    useState(true);

  const [sending, setSending] =
    useState(false);

  const [error, setError] =
    useState("");

  const [emergencyContacts, setEmergencyContacts] =
    useState<EmergencyContact[]>([]);

  const [showEmergencyPanel, setShowEmergencyPanel] =
    useState(false);

  const [showLocationSharing, setShowLocationSharing] =
    useState(false);


  const messagesEndRef =
    useRef<HTMLDivElement | null>(null);


  // ==========================================================
  // LOAD CHAT HISTORY + EMERGENCY CONTACTS
  // ==========================================================

  useEffect(() => {

    const loadChatData =
      async () => {

        setLoadingHistory(true);

        setError("");


        // --------------------------------------------------
        // LOAD CHAT HISTORY
        // --------------------------------------------------

        try {

          const response =
            await api.get(
              "/ai/history",
            );


          const history: Message[] =
            response.data.map(
              (item: {
                id: number;
                role: string;
                message: string;
                created_at?: string;
              }) => ({
                id: item.id,

                role:
                  item.role === "user"
                    ? "user"
                    : "assistant",

                content: item.message,

                created_at:
                  item.created_at,
              }),
            );


          if (
            history.length > 0
          ) {

            setMessages(
              history,
            );

          } else {

            setMessages([
              {
                role: "assistant",

                content:
                  "Hello! I'm MindSense AI. I'm here to listen and provide supportive wellness guidance. How are you feeling today?",
              },
            ]);
          }

        } catch (err) {

          console.error(
            "Chat history error:",
            err,
          );


          setMessages([
            {
              role: "assistant",

              content:
                "Hello! I'm MindSense AI. I'm here to listen and provide supportive wellness guidance. How are you feeling today?",
            },
          ]);


          setError(
            "Unable to load your previous conversation.",
          );
        }


        // --------------------------------------------------
        // LOAD EMERGENCY CONTACTS
        // --------------------------------------------------

        try {

          const response =
            await api.get<EmergencyContact[]>(
              "/emergency-contacts",
            );


          setEmergencyContacts(
            response.data,
          );

        } catch (err) {

          console.error(
            "Emergency contacts error:",
            err,
          );


          setEmergencyContacts([]);
        }


        setLoadingHistory(false);
      };


    loadChatData();

  }, []);


  // ==========================================================
  // AUTO SCROLL
  // ==========================================================

  useEffect(() => {

    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });

  }, [
    messages,
    sending,
  ]);


  // ==========================================================
  // VOICE INPUT
  // ==========================================================

  const handleVoiceTranscript =
    (text: string) => {

      setInput(
        (previous) =>
          previous
            ? `${previous} ${text}`
            : text,
      );
    };


  // ==========================================================
  // WHATSAPP HELPER
  // ==========================================================

  const formatWhatsAppNumber =
    (
      phone: string,
    ) => {

      return phone.replace(
        /[^\d]/g,
        "",
      );
    };


  const getWhatsAppUrl =
    (
      contact: EmergencyContact,
    ) => {

      const phone =
        formatWhatsAppNumber(
          contact.phone,
        );


      const message =
        "Hi, I'm having a difficult time right now and could use your support. Please contact me or stay with me if you can.";


      return (
        `https://wa.me/${phone}` +
        `?text=${encodeURIComponent(message)}`
      );
    };


  // ==========================================================
  // SEND MESSAGE
  // ==========================================================

  const sendMessage =
    async () => {

      const trimmedMessage =
        input.trim();


      if (
        !trimmedMessage ||
        sending
      ) {

        return;
      }


      setError("");


      const userMessage: Message = {
        role: "user",
        content: trimmedMessage,
      };


      setMessages(
        (previous) => [
          ...previous,
          userMessage,
        ],
      );


      setInput("");

      setSending(true);


      try {

        const response =
          await api.post<ChatResponse>(
            "/ai/chat",
            {
              message:
                trimmedMessage,
            },
          );


        const assistantMessage: Message = {
          role: "assistant",
          content:
            response.data.reply,
        };


        setMessages(
          (previous) => [
            ...previous,
            assistantMessage,
          ],
        );


        // --------------------------------------------------
        // CRISIS FLOW
        // --------------------------------------------------

        if (
          response.data.is_crisis === true
        ) {

          setShowEmergencyPanel(true);

          setShowLocationSharing(true);
        }

      } catch (err: any) {

        console.error(
          "AI chat error:",
          err,
        );


        setError(
          err?.response?.data?.detail ||
            "Unable to get a response from MindSense AI.",
        );

      } finally {

        setSending(false);
      }
    };


  // ==========================================================
  // SUBMIT
  // ==========================================================

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>,
  ) => {

    event.preventDefault();

    sendMessage();
  };


  // ==========================================================
  // UI
  // ==========================================================

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white">

      {/* ================================================== */}
      {/* HEADER */}
      {/* ================================================== */}

      <div className="border-b border-white/10 bg-slate-900/70 px-6 py-5">

        <div className="mx-auto max-w-5xl">

          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400">
            MindSense AI
          </p>


          <h1 className="mt-1 text-2xl font-bold">
            AI Wellness Assistant
          </h1>


          <p className="mt-1 text-sm text-slate-400">
            A supportive space to talk about how you're feeling.
          </p>

        </div>

      </div>


      {/* ================================================== */}
      {/* EMERGENCY SUPPORT PANEL */}
      {/* ================================================== */}

      {showEmergencyPanel && (

        <div className="border-b border-red-500/20 bg-red-950/40 px-4 py-5">

          <div className="mx-auto max-w-5xl">

            <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-6">

              {/* ---------------------------------------- */}
              {/* PANEL HEADER */}
              {/* ---------------------------------------- */}

              <div className="flex items-start justify-between gap-4">

                <div className="flex gap-4">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-500/10">

                    <ShieldAlert className="h-6 w-6 text-red-400" />

                  </div>


                  <div>

                    <h2 className="text-xl font-bold text-red-200">
                      Immediate Support
                    </h2>


                    <p className="mt-2 max-w-2xl text-sm leading-6 text-red-100/70">
                      Your message may indicate that you are
                      going through a serious moment. Please
                      consider reaching out to someone you trust
                      right now.
                    </p>

                  </div>

                </div>


                <button
                  type="button"
                  onClick={() => {
                    setShowEmergencyPanel(
                      false,
                    );

                    setShowLocationSharing(
                      false,
                    );
                  }}
                  className="rounded-lg p-2 text-red-200/60 transition hover:bg-white/5 hover:text-white"
                  aria-label="Close emergency panel"
                  title="Close"
                >
                  <X className="h-5 w-5" />
                </button>

              </div>


              {/* ================================================== */}
              {/* EMERGENCY LOCATION */}
              {/* ================================================== */}

              {showLocationSharing && (

                <div className="mt-6">

                  <LocationSharing
                    autoStart={true}
                    notifyContactsOnStart={true}
                  />

                </div>
              )}


              {/* ================================================== */}
              {/* TRUSTED CONTACTS */}
              {/* ================================================== */}

              {emergencyContacts.length > 0 ? (

                <div className="mt-6">

                  <p className="mb-4 text-sm font-medium text-red-100/80">
                    Contact someone you trust
                  </p>


                  <div className="grid gap-4 md:grid-cols-3">

                    {emergencyContacts.map(
                      (
                        contact,
                      ) => (

                        <div
                          key={contact.id}
                          className="rounded-2xl border border-white/10 bg-slate-950/50 p-5"
                        >

                          <p className="text-lg font-semibold text-white">
                            {contact.name}
                          </p>


                          {contact.relationship && (

                            <p className="mt-1 text-xs text-slate-500">
                              {contact.relationship}
                            </p>
                          )}


                          <p className="mt-2 text-sm text-slate-300">
                            {contact.phone}
                          </p>


                          <div className="mt-4 flex flex-wrap gap-2">

                            {/* CALL */}

                            <a
                              href={`tel:${contact.phone}`}
                              className="flex items-center gap-2 rounded-xl bg-green-500/10 px-3 py-2 text-sm font-medium text-green-400 transition hover:bg-green-500/20"
                            >

                              <Phone className="h-4 w-4" />

                              Call

                            </a>


                            {/* WHATSAPP */}

                            <a
                              href={getWhatsAppUrl(
                                contact,
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-400 transition hover:bg-emerald-500/20"
                            >

                              <MessageCircle className="h-4 w-4" />

                              WhatsApp

                            </a>

                          </div>

                        </div>
                      ),
                    )}

                  </div>

                </div>

              ) : (

                /* ================================================== */
                /* NO CONTACTS */
                /* ================================================== */

                <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/40 p-5">

                  <div className="flex items-start gap-3">

                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-yellow-400" />


                    <div>

                      <p className="text-sm font-medium text-slate-200">
                        No trusted emergency contacts are saved.
                      </p>


                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Add trusted contacts from your Profile
                        page so they can be reached quickly when
                        you need support.
                      </p>


                      <button
                        type="button"
                        onClick={() =>
                          (window.location.href =
                            "/profile")
                        }
                        className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold transition hover:bg-indigo-500"
                      >
                        Manage Contacts
                      </button>

                    </div>

                  </div>

                </div>
              )}


              {/* ================================================== */}
              {/* SAFETY GUIDANCE */}
              {/* ================================================== */}

              <div className="mt-5 rounded-2xl border border-red-500/10 bg-red-950/30 p-4">

                <p className="text-xs leading-5 text-red-100/70">

                  If you think you may hurt yourself or are in
                  immediate danger, contact your local emergency
                  service or go to the nearest emergency
                  department. Please try not to stay alone.

                </p>


                <p className="mt-2 text-xs leading-5 text-red-100/50">

                  When emergency alerts are enabled and you have
                  given consent, MindSense can automatically send
                  your configured emergency contacts a safety
                  notification with the temporary tracking link.

                </p>

              </div>

            </div>

          </div>

        </div>
      )}


      {/* ================================================== */}
      {/* MESSAGES */}
      {/* ================================================== */}

      <div className="flex-1 overflow-y-auto px-4 py-6">

        <div className="mx-auto max-w-5xl space-y-5">

          {loadingHistory ? (

            <div className="flex justify-start">

              <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4">

                <p className="text-sm text-slate-400">
                  Loading your conversation...
                </p>

              </div>

            </div>

          ) : (

            messages.map(
              (
                message,
                index,
              ) => (

                <div
                  key={`${message.id ?? "local"}-${index}`}
                  className={`flex ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >

                  <div
                    className={`max-w-[85%] rounded-2xl px-5 py-4 ${
                      message.role === "user"
                        ? "bg-indigo-600 text-white"
                        : "border border-white/10 bg-white/5 text-slate-200"
                    }`}
                  >

                    <p className="mb-2 text-xs font-medium opacity-60">

                      {message.role === "user"
                        ? "You"
                        : "MindSense AI"}

                    </p>


                    {message.role === "assistant" ? (

                      <div className="prose prose-invert max-w-none text-sm leading-7">

                        <ReactMarkdown>
                          {message.content}
                        </ReactMarkdown>

                      </div>

                    ) : (

                      <p className="whitespace-pre-wrap text-sm leading-7">
                        {message.content}
                      </p>

                    )}

                  </div>

                </div>
              ),
            )
          )}


          {/* ================================================== */}
          {/* AI TYPING */}
          {/* ================================================== */}

          {sending && (

            <div className="flex justify-start">

              <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4">

                <div className="flex items-center gap-2">

                  <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-400" />

                  <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-400 [animation-delay:150ms]" />

                  <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-400 [animation-delay:300ms]" />

                </div>


                <p className="mt-2 text-xs text-slate-500">
                  MindSense AI is thinking...
                </p>

              </div>

            </div>
          )}


          <div ref={messagesEndRef} />

        </div>

      </div>


      {/* ================================================== */}
      {/* ERROR */}
      {/* ================================================== */}

      {error && (

        <div className="px-4">

          <div className="mx-auto max-w-5xl rounded-xl bg-red-500/10 p-3 text-sm text-red-400">

            {error}

          </div>

        </div>
      )}


      {/* ================================================== */}
      {/* INPUT */}
      {/* ================================================== */}

      <div className="border-t border-white/10 bg-slate-900/80 p-4">

        <form
          onSubmit={handleSubmit}
          className="mx-auto flex max-w-5xl items-center gap-3"
        >

          <div className="flex min-w-0 flex-1 items-center gap-3">

            <input
              value={input}
              onChange={(event) =>
                setInput(
                  event.target.value,
                )
              }
              placeholder="How are you feeling today?"
              disabled={
                sending ||
                loadingHistory
              }
              className="h-12 min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950 px-4 text-white outline-none placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
            />


            <VoiceInput
              onTranscript={
                handleVoiceTranscript
              }
              disabled={
                sending ||
                loadingHistory
              }
            />

          </div>


          <button
            type="submit"
            disabled={
              sending ||
              loadingHistory ||
              !input.trim()
            }
            className="h-12 rounded-xl bg-indigo-600 px-6 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >

            {sending
              ? "Sending..."
              : "Send"}

          </button>

        </form>


        <p className="mx-auto mt-3 max-w-5xl text-center text-xs text-slate-600">

          MindSense AI provides supportive wellness
          information and does not provide medical diagnoses.

        </p>

      </div>

    </div>
  );
};


export default ChatPage;