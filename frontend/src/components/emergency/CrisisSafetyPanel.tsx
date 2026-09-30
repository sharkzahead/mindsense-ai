import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Phone,
  ShieldAlert,
  UserRound,
} from "lucide-react";

import api from "@/services/api/api";

interface EmergencyContact {
  id: number;
  name: string;
  phone: string;
  relationship: string | null;
}

interface CrisisSafetyPanelProps {
  response?: string;
}

const CrisisSafetyPanel = ({
  response,
}: CrisisSafetyPanelProps) => {
  const navigate = useNavigate();

  const [contacts, setContacts] = useState<
    EmergencyContact[]
  >([]);

  const [loadingContacts, setLoadingContacts] =
    useState(true);

  useEffect(() => {
    const loadContacts = async () => {
      try {
        const result = await api.get<
          EmergencyContact[]
        >("/emergency-contacts");

        setContacts(result.data);
      } catch (error) {
        console.error(
          "Unable to load emergency contacts:",
          error,
        );
      } finally {
        setLoadingContacts(false);
      }
    };

    loadContacts();
  }, []);

  const formatPhone = (phone: string) => {
    return phone.replace(/[^\d+]/g, "");
  };

  const formatWhatsAppNumber = (phone: string) => {
    return phone.replace(/\D/g, "");
  };

  const handleCall = (phone: string) => {
    window.location.href = `tel:${formatPhone(phone)}`;
  };

  const handleWhatsApp = (contact: EmergencyContact) => {
    const number = formatWhatsAppNumber(
      contact.phone,
    );

    const message =
      "Hi, I'm having a difficult time right now and could use your support. Please contact me when you can.";

    const url =
      `https://wa.me/${number}` +
      `?text=${encodeURIComponent(message)}`;

    window.open(
      url,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <div className="my-6 overflow-hidden rounded-3xl border border-red-400/30 bg-gradient-to-br from-red-500/10 via-slate-900 to-slate-950 shadow-2xl shadow-red-950/20">

      {/* Header */}
      <div className="border-b border-red-400/20 bg-red-500/10 p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-500/20">
            <ShieldAlert className="h-6 w-6 text-red-300" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-300" />

              <p className="text-sm font-semibold uppercase tracking-[0.15em] text-red-300">
                Safety Support
              </p>
            </div>

            <h2 className="mt-2 text-2xl font-bold text-white">
              Your safety matters right now
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-300">
              Your message suggests that you may be
              going through a very difficult moment.
              Please do not handle this alone.
            </p>
          </div>
        </div>
      </div>

      {/* Main safety guidance */}
      <div className="space-y-6 p-6">

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />

            <div>
              <h3 className="font-semibold text-white">
                Please take one immediate step
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Reach out to someone you trust and ask
                them to stay with you or help you get
                professional support.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />

            <div>
              <h3 className="font-semibold text-white">
                If you may be in immediate danger
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Contact your local emergency service or
                go to the nearest emergency department
                immediately.
              </p>
            </div>
          </div>
        </div>

        {/* Trusted contacts */}
        <div>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">
                Trusted contacts
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                People you have chosen for support.
              </p>
            </div>

            <UserRound className="h-5 w-5 text-indigo-300" />
          </div>

          {loadingContacts ? (
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-sm text-slate-500">
                Loading your trusted contacts...
              </p>
            </div>
          ) : contacts.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <p className="text-sm leading-6 text-slate-400">
                You have not added a trusted emergency
                contact yet.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate("/profile")
                }
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                Add a trusted contact
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10">
                        <UserRound className="h-5 w-5 text-indigo-300" />
                      </div>

                      <div>
                        <p className="font-semibold text-white">
                          {contact.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {contact.relationship ||
                            "Trusted contact"}
                        </p>

                        <p className="mt-1 text-sm text-slate-400">
                          {contact.phone}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleCall(
                            contact.phone,
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
                      >
                        <Phone className="h-4 w-4" />
                        Call
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleWhatsApp(
                            contact,
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-500"
                      >
                        WhatsApp
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Response from backend */}
        {response && (
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">
              MindSense AI safety message
            </p>

            <p className="whitespace-pre-line text-sm leading-7 text-slate-300">
              {response}
            </p>
          </div>
        )}

        {/* Notification information */}
        <div className="rounded-2xl border border-indigo-400/20 bg-indigo-400/5 p-5">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-indigo-300" />

            <div>
              <h3 className="font-semibold text-white">
                Emergency notification information
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                MindSense AI may use your configured
                emergency-alert consent and trusted contacts
                to send emergency notifications when a
                crisis signal is detected. Notification
                attempts are protected by a cooldown and are
                recorded in your notification history.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate("/profile")
                }
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-300 transition hover:text-indigo-200"
              >
                Manage emergency settings
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <p className="text-center text-xs leading-5 text-slate-500">
          MindSense AI is a wellness-support application
          and is not a medical diagnosis tool. AI-based
          signals are screening aids and should not be
          treated as proof of immediate danger.
        </p>
      </div>
    </div>
  );
};

export default CrisisSafetyPanel;