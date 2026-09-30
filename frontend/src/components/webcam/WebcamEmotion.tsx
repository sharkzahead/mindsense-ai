import { useRef, useState } from "react";
import Webcam from "react-webcam";
import { Camera, CameraOff, Loader2 } from "lucide-react";
import api from "@/services/api/api";

interface EmotionResult {
  emotion: string;
  confidence: number | null;
  all_emotions: Record<string, number>;
}

const WebcamEmotion = () => {
  const webcamRef = useRef<Webcam | null>(null);

  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<EmotionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const enableCamera = () => {
    setCameraEnabled(true);
    setError("");
  };

  const disableCamera = () => {
    setCameraEnabled(false);
    setImage(null);
    setResult(null);
    setError("");
  };

  const captureAndAnalyze = async () => {
    setError("");
    setResult(null);

    const screenshot = webcamRef.current?.getScreenshot();

    if (!screenshot) {
      setError("Unable to capture an image from the webcam.");
      return;
    }

    setImage(screenshot);
    setLoading(true);

    try {
      // Convert base64 webcam image to a Blob
      const response = await fetch(screenshot);
      const blob = await response.blob();

      // Create multipart form data
      const formData = new FormData();

      formData.append(
        "file",
        blob,
        "webcam-capture.jpg",
      );

      // Send image to FastAPI
      const apiResponse = await api.post<EmotionResult>(
        "/emotion/analyze",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      setResult(apiResponse.data);
    } catch (err) {
      console.error("Emotion analysis error:", err);

      setError(
        "Unable to analyze the facial expression. Make sure the backend is running.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold">
          Facial Expression Analysis
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-400">
          With your permission, MindSense AI can analyze a
          captured image for visible facial-expression signals.
          This feature is optional and does not diagnose mental
          health conditions.
        </p>
      </div>

      {!cameraEnabled ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-slate-950/50 p-10 text-center">
          <Camera className="mx-auto h-12 w-12 text-indigo-300" />

          <p className="mt-4 text-slate-300">
            Camera access is currently disabled.
          </p>

          <button
            type="button"
            onClick={enableCamera}
            className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 font-semibold transition hover:bg-indigo-500"
          >
            Enable Camera
          </button>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
            <Webcam
              ref={webcamRef}
              audio={false}
              screenshotFormat="image/jpeg"
              videoConstraints={{
                facingMode: "user",
              }}
              className="mx-auto w-full max-w-2xl"
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={captureAndAnalyze}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Camera className="h-5 w-5" />
                  Capture & Analyze
                </>
              )}
            </button>

            <button
              type="button"
              onClick={disableCamera}
              className="flex items-center gap-2 rounded-xl bg-red-500/10 px-5 py-3 font-semibold text-red-400 transition hover:bg-red-500/20"
            >
              <CameraOff className="h-4 w-4" />
              Turn Off Camera
            </button>
          </div>
        </>
      )}

      {error && (
        <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {image && (
        <div className="mt-6">
          <h3 className="text-lg font-medium">
            Captured Image
          </h3>

          <img
            src={image}
            alt="Captured facial expression"
            className="mt-4 max-w-full rounded-2xl border border-white/10"
          />
        </div>
      )}

      {result && (
        <div className="mt-6 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-6">
          <p className="text-sm text-slate-400">
            Detected visible expression
          </p>

          <div className="mt-2 flex flex-wrap items-end gap-3">
            <h3 className="text-4xl font-bold capitalize text-white">
              {result.emotion}
            </h3>

            {result.confidence !== null && (
              <span className="mb-1 rounded-full bg-indigo-500/10 px-3 py-1 text-sm font-medium text-indigo-300">
                {result.confidence.toFixed(2)}% confidence
              </span>
            )}
          </div>

          <div className="mt-6">
            <p className="mb-3 text-sm font-medium text-slate-300">
              Expression scores
            </p>

            <div className="space-y-3">
              {Object.entries(result.all_emotions)
                .sort(([, a], [, b]) => b - a)
                .map(([emotion, score]) => (
                  <div key={emotion}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="capitalize text-slate-400">
                        {emotion}
                      </span>

                      <span className="text-slate-300">
                        {score.toFixed(2)}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-indigo-500 transition-all"
                        style={{
                          width: `${Math.min(score, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>

          <p className="mt-6 text-xs leading-5 text-slate-500">
            This result estimates visible facial expression only.
            It should not be interpreted as a diagnosis of
            depression, anxiety, stress, or another mental health
            condition.
          </p>
        </div>
      )}
    </div>
  );
};

export default WebcamEmotion;