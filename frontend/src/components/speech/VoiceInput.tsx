import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

interface SpeechRecognitionResultLike {
  [index: number]: {
    transcript: string;
  };
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;

  start: () => void;
  stop: () => void;

  onresult?: (
    event: SpeechRecognitionEventLike,
  ) => void;

  onend?: () => void;

  onerror?: (event: unknown) => void;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionLike;
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

const VoiceInput = ({
  onTranscript,
  disabled = false,
}: VoiceInputProps) => {
  const [listening, setListening] = useState(false);

  const recognitionRef =
    useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;

    // Indian English
    recognition.lang = "en-IN";

    recognition.onresult = (event) => {
      const transcript =
        event.results[0][0].transcript;

      if (transcript.trim()) {
        onTranscript(transcript.trim());
      }
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onerror = (event) => {
      console.error(
        "Speech recognition error:",
        event,
      );

      setListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch {
        // Recognition may already be stopped.
      }
    };
  }, [onTranscript]);

  const toggleListening = () => {
    if (disabled) {
      return;
    }

    const recognition = recognitionRef.current;

    if (!recognition) {
      alert(
        "Speech recognition is not supported in this browser. Please use Google Chrome.",
      );
      return;
    }

    if (listening) {
      recognition.stop();
      setListening(false);
      return;
    }

    try {
      recognition.start();
      setListening(true);
    } catch (error) {
      console.error(
        "Unable to start speech recognition:",
        error,
      );

      setListening(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggleListening}
      disabled={disabled}
      aria-label={
        listening
          ? "Stop voice input"
          : "Start voice input"
      }
      title={
        listening
          ? "Stop voice input"
          : "Speak your message"
      }
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition ${
        listening
          ? "bg-red-500 text-white hover:bg-red-400"
          : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
      } disabled:cursor-not-allowed disabled:opacity-50`}
    >
      {listening ? (
        <MicOff className="h-5 w-5" />
      ) : (
        <Mic className="h-5 w-5" />
      )}
    </button>
  );
};

export default VoiceInput;