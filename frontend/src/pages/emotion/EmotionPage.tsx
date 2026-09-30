import WebcamEmotion from "@/components/webcam/WebcamEmotion";
import TextSentiment from "@/components/sentiment/TextSentiment";
import MultimodalAnalysis from "@/components/multimodal/MultimodalAnalysis";

const EmotionPage = () => {
  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-5xl">

        {/* Header */}

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
            MindSense AI
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Multimodal Emotion Analysis
          </h1>

          <p className="mt-3 max-w-3xl text-slate-400">
            Analyze visible facial-expression signals, text
            sentiment, and your available wellness information
            to receive personalized supportive feedback.
          </p>
        </div>

        {/* Webcam */}

        <WebcamEmotion />

        {/* Text sentiment */}

        <div className="mt-8">
          <TextSentiment />
        </div>

        {/* Multimodal AI */}

        <div className="mt-8">
          <MultimodalAnalysis />
        </div>

        {/* Disclaimer */}

        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-xs leading-6 text-slate-500">
            MindSense AI is a wellness-support application.
            Facial-expression analysis estimates visible
            expressions, while text sentiment estimates the tone
            of written input. These signals are not medical
            diagnoses and should not replace professional care.
          </p>
        </div>

      </div>
    </div>
  );
};

export default EmotionPage;