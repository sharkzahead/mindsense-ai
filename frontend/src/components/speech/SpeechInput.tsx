import { useCallback, useState } from "react";
import VoiceInput from "./VoiceInput";

interface SpeechInputProps {
  onTextChange: (text: string) => void;
  disabled?: boolean;
}

const SpeechInput = ({
  onTextChange,
  disabled = false,
}: SpeechInputProps) => {
  const [text, setText] = useState("");

  const handleTranscript = useCallback(
    (transcript: string) => {
      setText((previous) => {
        const updated = previous
          ? `${previous} ${transcript}`
          : transcript;

        onTextChange(updated);

        return updated;
      });
    },
    [onTextChange],
  );

  return (
    <div className="flex items-center gap-3">
      <input
        value={text}
        onChange={(event) => {
          const value = event.target.value;
          setText(value);
          onTextChange(value);
        }}
        disabled={disabled}
        placeholder="Type or speak..."
        className="h-12 flex-1 rounded-xl border border-white/10 bg-slate-950 px-4 text-white outline-none placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
      />

      <VoiceInput
        onTranscript={handleTranscript}
        disabled={disabled}
      />
    </div>
  );
};

export default SpeechInput;