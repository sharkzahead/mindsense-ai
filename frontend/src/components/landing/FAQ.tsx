import { ChevronDown } from "lucide-react";
import { useState } from "react";

const faqs = [
  {
    question: "Is MindSense AI a medical diagnosis tool?",
    answer:
      "No. MindSense AI is designed for educational information, emotional support, and wellness tracking. Its outputs are not medical diagnoses.",
  },
  {
    question: "Do I have to use my webcam?",
    answer:
      "No. Webcam analysis is completely optional and requires your explicit permission before camera access is enabled.",
  },
  {
    question: "Are my webcam images stored?",
    answer:
      "The application should not store webcam images unless you explicitly give permission for storage. The production implementation will use privacy-focused processing.",
  },
  {
    question: "Can I use voice instead of typing?",
    answer:
      "Yes. The application supports speech-to-text so you can speak your message and send the converted text for wellness analysis.",
  },
  {
    question: "What happens if the system detects possible crisis-related language?",
    answer:
      "The application provides supportive crisis guidance and encourages contacting appropriate professional or emergency resources. Trusted-contact notifications will follow the user's configured safety preferences and safeguards.",
  },
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="mx-auto max-w-4xl px-6 py-24">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-300">
          FAQ
        </p>

        <h2 className="mt-4 text-3xl font-bold text-white sm:text-5xl">
          Questions, answered
        </h2>

        <p className="mt-6 text-slate-400">
          Learn more about privacy, wellness insights, and how MindSense AI
          works.
        </p>
      </div>

      <div className="mt-12 space-y-4">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;

          return (
            <div
              key={faq.question}
              className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                aria-expanded={isOpen}
              >
                <span className="font-medium text-white">
                  {faq.question}
                </span>

                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-6 pb-5">
                  <p className="leading-7 text-slate-400">{faq.answer}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FAQ;