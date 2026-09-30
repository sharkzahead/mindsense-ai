import { useEffect, useState } from "react";
import {
  BellRing,
  CheckCircle2,
  Clock3,
  MessageCircle,
  Phone,
  RefreshCw,
  XCircle,
} from "lucide-react";

import api from "@/services/api/api";

interface EmergencyContact {
  id: number;
  name: string;
  phone: string;
  relationship: string | null;
}

interface EmergencyNotification {
  id: number;
  contact_id: number;
  notification_type: string;
  status: string;
  provider_sid: string | null;
  error_message: string | null;
  created_at: string;
}

interface Props {
  contacts: EmergencyContact[];
}

const EmergencyNotificationHistory = ({
  contacts,
}: Props) => {
  const [notifications, setNotifications] = useState<
    EmergencyNotification[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const contactMap = new Map(
    contacts.map((contact) => [
      contact.id,
      contact,
    ]),
  );

  const loadNotifications = async (
    showRefresh = false,
  ) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response =
        await api.get<EmergencyNotification[]>(
          "/emergency-notifications",
        );

      setNotifications(response.data);
    } catch (err: any) {
      console.error(
        "Emergency notification history error:",
        err,
      );

      setError(
        err?.response?.data?.detail ||
          "Unable to load emergency notification history.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString();
  };

  const getNotificationIcon = (
    type: string,
  ) => {
    if (type === "call") {
      return (
        <Phone className="h-5 w-5" />
      );
    }

    return (
      <MessageCircle className="h-5 w-5" />
    );
  };

  const getNotificationTitle = (
    type: string,
  ) => {
    if (type === "call") {
      return "Phone Call";
    }

    return "WhatsApp";
  };

  const getStatusClass = (
    status: string,
  ) => {
    if (
      status === "queued" ||
      status === "sent" ||
      status === "delivered"
    ) {
      return "bg-green-500/10 text-green-400";
    }

    if (status === "failed") {
      return "bg-red-500/10 text-red-400";
    }

    return "bg-amber-500/10 text-amber-400";
  };

  const getStatusIcon = (
    status: string,
  ) => {
    if (
      status === "queued" ||
      status === "sent" ||
      status === "delivered"
    ) {
      return (
        <CheckCircle2 className="h-4 w-4" />
      );
    }

    if (status === "failed") {
      return (
        <XCircle className="h-4 w-4" />
      );
    }

    return (
      <Clock3 className="h-4 w-4" />
    );
  };

  return (
    <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-8">

      {/* Header */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

        <div className="flex gap-4">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10">
            <BellRing className="h-6 w-6 text-indigo-300" />
          </div>

          <div>
            <h2 className="text-2xl font-semibold">
              Emergency Notification History
            </h2>

            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-400">
              View previous emergency notification
              attempts made for your trusted contacts.
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={() =>
            loadNotifications(true)
          }
          disabled={refreshing}
          className="flex items-center gap-2 self-start rounded-xl bg-white/5 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              refreshing
                ? "animate-spin"
                : ""
            }`}
          />
          Refresh
        </button>

      </div>

      {/* Loading */}

      {loading && (
        <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/40 p-6 text-sm text-slate-500">
          Loading notification history...
        </div>
      )}

      {/* Error */}

      {!loading && error && (
        <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Empty */}

      {!loading &&
        !error &&
        notifications.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-slate-950/40 p-8 text-center">

            <BellRing className="mx-auto h-10 w-10 text-slate-600" />

            <p className="mt-3 text-slate-300">
              No emergency notifications yet.
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Notification attempts will appear here when
              the emergency alert system is used.
            </p>

          </div>
        )}

      {/* Notification list */}

      {!loading &&
        !error &&
        notifications.length > 0 && (
          <div className="mt-6 space-y-4">

            {notifications.map(
              (notification) => {
                const contact =
                  contactMap.get(
                    notification.contact_id,
                  );

                return (
                  <div
                    key={notification.id}
                    className="rounded-2xl border border-white/10 bg-slate-950/50 p-5"
                  >

                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">

                      {/* Left */}

                      <div className="flex gap-4">

                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                            notification.notification_type ===
                            "call"
                              ? "bg-green-500/10 text-green-400"
                              : "bg-emerald-500/10 text-emerald-400"
                          }`}
                        >
                          {getNotificationIcon(
                            notification.notification_type,
                          )}
                        </div>

                        <div>

                          <h3 className="font-semibold text-slate-100">
                            {getNotificationTitle(
                              notification.notification_type,
                            )}
                          </h3>

                          <p className="mt-1 text-sm text-slate-400">
                            Contact:{" "}
                            {contact?.name ||
                              `Contact #${notification.contact_id}`}
                          </p>

                          {contact?.phone && (
                            <p className="mt-1 text-xs text-slate-500">
                              {contact.phone}
                            </p>
                          )}

                          <p className="mt-2 text-xs text-slate-600">
                            {formatDate(
                              notification.created_at,
                            )}
                          </p>

                        </div>

                      </div>

                      {/* Status */}

                      <div
                        className={`flex items-center gap-2 self-start rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusClass(
                          notification.status,
                        )}`}
                      >
                        {getStatusIcon(
                          notification.status,
                        )}

                        {notification.status.toUpperCase()}
                      </div>

                    </div>

                    {/* Provider SID */}

                    {notification.provider_sid && (
                      <div className="mt-4 rounded-xl border border-white/5 bg-white/[0.02] p-3">
                        <p className="text-[11px] uppercase tracking-wider text-slate-600">
                          Provider ID
                        </p>

                        <p className="mt-1 break-all text-xs text-slate-500">
                          {notification.provider_sid}
                        </p>
                      </div>
                    )}

                    {/* Error */}

                    {notification.error_message && (
                      <div className="mt-4 rounded-xl border border-red-500/10 bg-red-500/5 p-3">

                        <p className="text-[11px] uppercase tracking-wider text-red-500/70">
                          Error
                        </p>

                        <p className="mt-1 break-words text-xs leading-5 text-red-300/80">
                          {notification.error_message}
                        </p>

                      </div>
                    )}

                  </div>
                );
              },
            )}

          </div>
        )}

      <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <p className="text-xs leading-5 text-slate-500">
          This history records notification attempts and
          provider responses. A queued notification does
          not necessarily mean the recipient has received
          it.
        </p>
      </div>

    </div>
  );
};

export default EmergencyNotificationHistory;