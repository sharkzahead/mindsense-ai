import { useEffect, useState } from "react";
import {
  Mail,
  User,
  LogOut,
  Phone,
  MessageCircle,
  Plus,
  Trash2,
  Pencil,
  ShieldAlert,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "@/services/api/api";
import LocationSharing from "@/components/emergency/LocationSharing";

interface UserProfile {
  user_id: number;
  email: string;
  exp?: number;
}

interface EmergencyContact {
  id: number;
  name: string;
  phone: string;
  relationship: string | null;
}

interface ContactForm {
  name: string;
  phone: string;
  relationship: string;
}

const emptyForm: ContactForm = {
  name: "",
  phone: "",
  relationship: "",
};

const ProfilePage = () => {
  const navigate = useNavigate();

  const [profile, setProfile] =
    useState<UserProfile | null>(null);

  const [contacts, setContacts] = useState<
    EmergencyContact[]
  >([]);

  const [form, setForm] =
    useState<ContactForm>(emptyForm);

  const [editingId, setEditingId] =
    useState<number | null>(null);

  const [loading, setLoading] = useState(true);

  const [contactsLoading, setContactsLoading] =
    useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [contactError, setContactError] =
    useState("");

  const [success, setSuccess] = useState("");

  const loadProfile = async () => {
    try {
      const response =
        await api.get<UserProfile>("/auth/me");

      setProfile(response.data);
    } catch (err: any) {
      console.error(
        "Profile error:",
        err,
      );

      if (err?.response?.status === 401) {
        localStorage.removeItem("token");

        navigate("/login", {
          replace: true,
        });

        return;
      }

      setError(
        "Unable to load your profile.",
      );
    } finally {
      setLoading(false);
    }
  };

  const loadContacts = async () => {
    try {
      setContactsLoading(true);
      setContactError("");

      const response =
        await api.get<EmergencyContact[]>(
          "/emergency-contacts",
        );

      setContacts(response.data);
    } catch (err) {
      console.error(
        "Emergency contacts error:",
        err,
      );

      setContactError(
        "Unable to load emergency contacts.",
      );
    } finally {
      setContactsLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
    loadContacts();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");

    navigate("/login", {
      replace: true,
    });
  };

  const handleFormChange = (
    field: keyof ContactForm,
    value: string,
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setContactError("");
  };

  const handleSaveContact = async () => {
    setContactError("");
    setSuccess("");

    if (!form.name.trim()) {
      setContactError(
        "Please enter the contact name.",
      );
      return;
    }

    if (!form.phone.trim()) {
      setContactError(
        "Please enter the contact phone number.",
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        relationship:
          form.relationship.trim() || null,
      };

      if (editingId !== null) {
        const response =
          await api.put<EmergencyContact>(
            `/emergency-contacts/${editingId}`,
            payload,
          );

        setContacts((current) =>
          current.map((contact) =>
            contact.id === editingId
              ? response.data
              : contact,
          ),
        );

        setSuccess(
          "Emergency contact updated successfully.",
        );
      } else {
        const response =
          await api.post<EmergencyContact>(
            "/emergency-contacts",
            payload,
          );

        setContacts((current) => [
          ...current,
          response.data,
        ]);

        setSuccess(
          "Emergency contact added successfully.",
        );
      }

      resetForm();
    } catch (err: any) {
      console.error(
        "Save emergency contact error:",
        err,
      );

      setContactError(
        err?.response?.data?.detail ||
          "Unable to save emergency contact.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (
    contact: EmergencyContact,
  ) => {
    setEditingId(contact.id);

    setForm({
      name: contact.name,
      phone: contact.phone,
      relationship:
        contact.relationship || "",
    });

    setSuccess("");
    setContactError("");
  };

  const handleDelete = async (
    contactId: number,
  ) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this emergency contact?",
      );

    if (!confirmed) {
      return;
    }

    try {
      setContactError("");
      setSuccess("");

      await api.delete(
        `/emergency-contacts/${contactId}`,
      );

      setContacts((current) =>
        current.filter(
          (contact) =>
            contact.id !== contactId,
        ),
      );

      if (editingId === contactId) {
        resetForm();
      }

      setSuccess(
        "Emergency contact deleted.",
      );
    } catch (err: any) {
      console.error(
        "Delete emergency contact error:",
        err,
      );

      setContactError(
        err?.response?.data?.detail ||
          "Unable to delete emergency contact.",
      );
    }
  };

  const formatWhatsAppNumber = (
    phone: string,
  ) => {
    return phone.replace(
      /[^\d]/g,
      "",
    );
  };

  const handleWhatsApp = (
    contact: EmergencyContact,
  ) => {
    const number =
      formatWhatsAppNumber(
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

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-white">
        <p className="text-slate-400">
          Loading your profile...
        </p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-white">
        <p className="text-red-400">
          {error ||
            "Profile not available."}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-4xl">

        {/* ================================== */}
        {/* HEADER */}
        {/* ================================== */}

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
            MindSense AI
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Your Profile
          </h1>

          <p className="mt-2 text-slate-400">
            Manage your account and trusted emergency contacts.
          </p>
        </div>

        {/* ================================== */}
        {/* ACCOUNT INFORMATION */}
        {/* ================================== */}

        <div className="rounded-3xl border border-white/10 bg-white/5 p-8">

          <div className="flex flex-col items-center text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-indigo-500/10">
              <User className="h-10 w-10 text-indigo-300" />
            </div>

            <h2 className="mt-5 text-2xl font-semibold">
              MindSense User
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              User ID: {profile.user_id}
            </p>
          </div>

          <div className="mt-8 space-y-4">

            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-5">
              <div className="flex items-center gap-4">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5">
                  <Mail className="h-5 w-5 text-indigo-300" />
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-500">
                    Email
                  </p>

                  <p className="mt-1 text-sm text-slate-200">
                    {profile.email}
                  </p>
                </div>

              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-5">

              <p className="text-xs uppercase tracking-wider text-slate-500">
                Account
              </p>

              <p className="mt-1 text-sm text-slate-200">
                Authenticated with JWT
              </p>

            </div>
          </div>
        </div>

        {/* ================================== */}
        {/* EMERGENCY CONTACTS */}
        {/* ================================== */}

        <div className="mt-8 rounded-3xl border border-red-500/10 bg-white/5 p-8">

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

            <div className="flex gap-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-500/10">
                <ShieldAlert className="h-6 w-6 text-red-400" />
              </div>

              <div>
                <h2 className="text-2xl font-semibold">
                  Trusted Emergency Contacts
                </h2>

                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-400">
                  Add up to 3 people you trust. During a
                  difficult situation, you can quickly call or
                  open a WhatsApp conversation with them.
                </p>
              </div>

            </div>

            <div className="shrink-0 rounded-full bg-white/5 px-3 py-1 text-xs text-slate-400">
              {contacts.length}/3 contacts
            </div>

          </div>

          {/* Contact loading */}

          {contactsLoading ? (
            <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/40 p-5 text-sm text-slate-500">
              Loading emergency contacts...
            </div>
          ) : (
            <>
              {/* Existing contacts */}

              <div className="mt-6 space-y-4">

                {contacts.map(
                  (contact) => (
                    <div
                      key={contact.id}
                      className="rounded-2xl border border-white/10 bg-slate-950/50 p-5"
                    >

                      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

                        <div>
                          <h3 className="text-lg font-semibold">
                            {contact.name}
                          </h3>

                          <p className="mt-1 text-sm text-slate-400">
                            {contact.relationship ||
                              "Trusted contact"}
                          </p>

                          <p className="mt-1 text-sm text-slate-300">
                            {contact.phone}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">

                          <a
                            href={`tel:${contact.phone}`}
                            className="flex items-center gap-2 rounded-xl bg-green-500/10 px-4 py-2 text-sm font-medium text-green-400 transition hover:bg-green-500/20"
                          >
                            <Phone className="h-4 w-4" />
                            Call
                          </a>

                          <button
                            type="button"
                            onClick={() =>
                              handleWhatsApp(
                                contact,
                              )
                            }
                            className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-400 transition hover:bg-emerald-500/20"
                          >
                            <MessageCircle className="h-4 w-4" />
                            WhatsApp
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleEdit(
                                contact,
                              )
                            }
                            className="flex items-center gap-2 rounded-xl bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-300 transition hover:bg-indigo-500/20"
                          >
                            <Pencil className="h-4 w-4" />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(
                                contact.id,
                              )
                            }
                            className="flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/20"
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </button>

                        </div>
                      </div>
                    </div>
                  ),
                )}

              </div>

              {/* Empty state */}

              {contacts.length === 0 && (
                <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-slate-950/40 p-8 text-center">

                  <ShieldAlert className="mx-auto h-10 w-10 text-slate-600" />

                  <p className="mt-3 text-slate-300">
                    No trusted contacts added yet.
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Add someone you trust so they're easy to
                    reach when you need support.
                  </p>

                </div>
              )}
            </>
          )}

          {/* Contact form */}

          {(contacts.length < 3 ||
            editingId !== null) && (
            <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/40 p-6">

              <div className="flex items-center justify-between">

                <h3 className="text-lg font-semibold">
                  {editingId !== null
                    ? "Edit Emergency Contact"
                    : "Add Emergency Contact"}
                </h3>

                {editingId !== null && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-sm text-slate-500 transition hover:text-white"
                  >
                    Cancel
                  </button>
                )}

              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-3">

                <div>
                  <label className="text-sm text-slate-400">
                    Name
                  </label>

                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      handleFormChange(
                        "name",
                        event.target.value,
                      )
                    }
                    placeholder="e.g. Mom"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-500/50"
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-400">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(event) =>
                      handleFormChange(
                        "phone",
                        event.target.value,
                      )
                    }
                    placeholder="e.g. +919876543210"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-500/50"
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-400">
                    Relationship
                  </label>

                  <input
                    type="text"
                    value={form.relationship}
                    onChange={(event) =>
                      handleFormChange(
                        "relationship",
                        event.target.value,
                      )
                    }
                    placeholder="e.g. Parent"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-500/50"
                  />
                </div>

              </div>

              {contactError && (
                <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                  {contactError}
                </div>
              )}

              {success && (
                <div className="mt-4 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-300">
                  {success}
                </div>
              )}

              <button
                type="button"
                onClick={handleSaveContact}
                disabled={saving}
                className="mt-5 flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  "Saving..."
                ) : (
                  <>
                    {editingId !== null ? (
                      <Pencil className="h-4 w-4" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}

                    {editingId !== null
                      ? "Update Contact"
                      : "Add Contact"}
                  </>
                )}
              </button>

            </div>
          )}

          {contacts.length >= 3 &&
            editingId === null && (
              <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-500">
                You have reached the maximum of 3 trusted
                contacts.
              </div>
            )}

          <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs leading-5 text-slate-500">
              Emergency contacts are people you choose to
              contact for support. MindSense AI does not send
              messages or place calls automatically. You choose
              when to use the Call or WhatsApp buttons.
            </p>
          </div>
        </div>

        {/* ================================== */}
        {/* TEMPORARY LOCATION SHARING */}
        {/* ================================== */}

        <div className="mt-8">
          <LocationSharing />
        </div>

        {/* ================================== */}
        {/* LOGOUT */}
        {/* ================================== */}

        <button
          type="button"
          onClick={handleLogout}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-red-500/10 px-5 py-3 font-semibold text-red-400 transition hover:bg-red-500/20"
        >
          <LogOut className="h-5 w-5" />
          Logout
        </button>

        <p className="mt-6 text-center text-xs leading-6 text-slate-500">
          MindSense AI provides wellness support and is not a
          medical diagnosis tool.
        </p>

      </div>
    </div>
  );
};

export default ProfilePage;