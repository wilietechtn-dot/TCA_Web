"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Loader2,
  Mail,
  MailOpen,
  MessageCircle,
  MessageSquareText,
  MoreVertical,
  Phone,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";

type Source = "Contact" | "Préparation dossier";

type MessageItem = {
  id: string;
  sender: string;
  initials: string;
  email: string;
  phone: string;
  subject: string;
  preview: string;
  content: string;
  source: Source;
  date: string;
  dateLong: string;
  unread: boolean;
};

const tabs: Array<{ label: string; value: "Tous" | "Non lus" | "Lus" }> = [
  { label: "Tous", value: "Tous" },
  { label: "Non lus", value: "Non lus" },
  { label: "Lus", value: "Lus" },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function normalizeSource(raw: unknown): Source {
  if (raw === "Préparation dossier") return "Préparation dossier";
  return "Contact";
}

function mapRowToMessage(row: Record<string, unknown>): MessageItem {
  const sender = String(
    row.sender_name ?? row.sender ?? "Expéditeur"
  ).trim();
  const content = String(row.content ?? "").trim();
  const createdAt = row.created_at ?? row.createdAt;

  let formattedDate = "Aujourd’hui";
  if (typeof createdAt === "string" && createdAt.trim()) {
    const parsed = new Date(createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      formattedDate = parsed.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
  }

  const rawDate = String(row.date_label ?? row.date ?? "").trim();
  const rawDateLong = String(row.date_long ?? row.dateLong ?? "").trim();

  return {
    id: String(row.id ?? ""),
    sender,
    initials: getInitials(sender),
    email: String(row.email ?? "").trim(),
    phone: String(row.phone ?? "").trim(),
    subject: String(row.subject ?? "Demande d’information").trim(),
    preview:
      content.length > 58 ? `${content.slice(0, 58).trimEnd()}...` : content,
    content: content || "Aucun contenu renseigné.",
    source: normalizeSource(row.source),
    date: rawDate || formattedDate,
    dateLong: rawDateLong || rawDate || formattedDate,
    unread: Boolean(row.unread),
  };
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"Tous" | "Non lus" | "Lus">("Tous");
  const [sourceFilter, setSourceFilter] = useState("Tous");
  const [period, setPeriod] = useState("Toutes les périodes");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const response = await fetch("/api/messages", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Impossible de charger les messages.");
      }

      const rows = Array.isArray(data.messages) ? data.messages : [];
      setMessages(
        rows.map((row: Record<string, unknown>) => mapRowToMessage(row))
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Erreur lors du chargement des messages."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const unreadCount = messages.filter((message) => message.unread).length;
  const readCount = messages.length - unreadCount;

  const filteredMessages = useMemo(() => {
    const query = search.trim().toLowerCase();
    return messages.filter((message) => {
      const matchesSearch =
        !query ||
        message.sender.toLowerCase().includes(query) ||
        message.subject.toLowerCase().includes(query) ||
        message.content.toLowerCase().includes(query) ||
        message.email.toLowerCase().includes(query);
      const matchesTab =
        tab === "Tous" ||
        (tab === "Non lus" ? message.unread : !message.unread);
      const matchesSource =
        sourceFilter === "Tous" || message.source === sourceFilter;
      return matchesSearch && matchesTab && matchesSource;
    });
  }, [messages, search, tab, sourceFilter, period]);

  const selectedMessage =
    messages.find((item) => item.id === detailId) ?? null;
  const allVisibleSelected =
    filteredMessages.length > 0 &&
    filteredMessages.every((item) => selectedIds.includes(item.id));

  function toggleOne(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleAll() {
    if (allVisibleSelected) {
      const visibleIds = new Set(filteredMessages.map((item) => item.id));
      setSelectedIds((current) =>
        current.filter((id) => !visibleIds.has(id))
      );
    } else {
      setSelectedIds((current) =>
        Array.from(
          new Set([...current, ...filteredMessages.map((item) => item.id)])
        )
      );
    }
  }

  async function updateReadState(id: string, unread: boolean) {
    setMutatingId(id);
    setErrorMsg("");
    try {
      const response = await fetch(`/api/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unread }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Échec de la mise à jour.");
      }

      setMessages((current) =>
        current.map((message) =>
          message.id === id ? { ...message, unread } : message
        )
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erreur lors de la mise à jour."
      );
    } finally {
      setMutatingId(null);
      setActionId(null);
    }
  }

  async function openMessage(item: MessageItem) {
    setDetailId(item.id);
    setActionId(null);
    if (item.unread) {
      await updateReadState(item.id, false);
    }
  }

  async function markSelectedAsRead() {
    if (selectedIds.length === 0) return;
    setErrorMsg("");
    try {
      await Promise.all(
        selectedIds.map(async (id) => {
          const response = await fetch(`/api/messages/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ unread: false }),
          });
          if (!response.ok) {
            const data = await response.json();
            throw new Error(data.error || "Erreur lors de la mise à jour.");
          }
        })
      );

      setMessages((current) =>
        current.map((message) =>
          selectedIds.includes(message.id)
            ? { ...message, unread: false }
            : message
        )
      );
      setSelectedIds([]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Erreur lors du marquage groupé."
      );
    }
  }

  async function deleteOne(id: string) {
    setMutatingId(id);
    setErrorMsg("");
    try {
      const response = await fetch(`/api/messages/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Échec de la suppression.");
      }

      setMessages((current) => current.filter((message) => message.id !== id));
      setSelectedIds((current) => current.filter((item) => item !== id));
      if (detailId === id) setDetailId(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erreur lors de la suppression."
      );
    } finally {
      setMutatingId(null);
      setActionId(null);
    }
  }

  async function deleteSelected() {
    if (selectedIds.length === 0) return;
    setErrorMsg("");
    try {
      await Promise.all(
        selectedIds.map(async (id) => {
          const response = await fetch(`/api/messages/${id}`, {
            method: "DELETE",
          });
          if (!response.ok) {
            const data = await response.json();
            throw new Error(data.error || "Erreur lors de la suppression.");
          }
        })
      );

      setMessages((current) =>
        current.filter((message) => !selectedIds.includes(message.id))
      );
      if (detailId !== null && selectedIds.includes(detailId)) setDetailId(null);
      setSelectedIds([]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Erreur lors de la suppression groupée."
      );
    }
  }

  function handleExportCsv() {
    const headers = [
      "Expéditeur",
      "Email",
      "Téléphone",
      "Sujet",
      "Source",
      "Date",
      "État",
    ];
    const rows = filteredMessages.map((m) =>
      [
        `"${m.sender}"`,
        `"${m.email}"`,
        `"${m.phone}"`,
        `"${m.subject}"`,
        `"${m.source}"`,
        `"${m.dateLong}"`,
        `"${m.unread ? "Non lu" : "Lu"}"`,
      ].join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "messages-tca.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-[#f4eee5] text-[#211f1c]">
      {/* ================= EN-TÊTE ================= */}
      <header className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
            Gestion des messages
          </h1>
          <p className="mt-1 text-base text-[#686158]">
            Consultez les demandes reçues depuis votre site.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <label className="relative min-w-[240px] flex-1 sm:w-72 sm:flex-none">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#81786f]"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher un message..."
              className="h-12 w-full rounded-xl border border-[#e4d1bb] bg-[#fffaf4] pl-11 pr-4 text-sm outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10"
            />
          </label>

          <button
            type="button"
            className="flex h-12 items-center gap-3 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-4"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f5eadc] text-sm font-bold">
              AT
            </span>
            <span className="hidden text-sm font-bold sm:block">Admin TCA</span>
            <ChevronDown size={16} />
          </button>
        </div>
      </header>

      {errorMsg && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-[#df171d]/25 bg-[#fdebea] px-4 py-3 text-sm font-medium text-[#bd1117]"
        >
          {errorMsg}
        </div>
      )}

      {/* ================= CARTES KPI ================= */}
      <section className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard
          icon={Mail}
          label="Total des messages"
          value={loading ? "—" : String(messages.length)}
          note="Enregistrés dans Supabase"
          tone="red"
        />
        <StatCard
          icon={MailOpen}
          label="Non lus"
          value={loading ? "—" : String(unreadCount)}
          note="En attente de réponse"
          tone="gold"
        />
        <StatCard
          icon={CalendarDays}
          label="Lus"
          value={loading ? "—" : String(readCount)}
          note="Messages déjà consultés"
          tone="green"
        />
        <StatCard
          icon={Users}
          label="Sources actives"
          value={loading ? "—" : "2"}
          note="Contact & Préparation dossier"
          tone="pink"
        />
      </section>

      {/* ================= TABLEAU PRINCIPAL ================= */}
      <section className="mt-4 grid grid-cols-1 items-start gap-4">
        <article className="min-w-0 overflow-hidden rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] shadow-[0_10px_30px_rgba(77,55,36,.06)]">
          {/* Onglets */}
          <div className="overflow-x-auto border-b border-[#e6d8c7] px-4">
            <div className="flex min-w-max gap-6">
              {tabs.map((item) => {
                const count =
                  item.value === "Tous"
                    ? messages.length
                    : item.value === "Non lus"
                    ? unreadCount
                    : readCount;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setTab(item.value)}
                    className={`border-b-2 px-1 py-3 text-xs font-bold transition ${
                      tab === item.value
                        ? "border-[#df171d] text-[#df171d]"
                        : "border-transparent text-[#686158] hover:text-[#211f1c]"
                    }`}
                  >
                    {item.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Barre de filtres */}
          <div className="flex flex-wrap items-center gap-2 border-y border-[#eadbc9] bg-[#f8eee1] px-4 py-3">
            <FilterSelect
              label="Source"
              value={sourceFilter}
              onChange={setSourceFilter}
              options={["Tous", "Contact", "Préparation dossier"]}
            />
            <FilterSelect
              label="Période"
              value={period}
              onChange={setPeriod}
              options={[
                "Toutes les périodes",
                "Aujourd’hui",
                "Cette semaine",
                "Ce mois",
              ]}
            />
            <button
              type="button"
              onClick={handleExportCsv}
              className="ml-auto flex h-11 items-center gap-2 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-4 text-sm font-bold hover:border-[#e9151d]"
            >
              <Download size={17} />
              Exporter
            </button>
          </div>

          <h2 className="px-4 pb-2 pt-3 text-base font-extrabold">
            Liste des messages ({filteredMessages.length})
          </h2>

          {/* Table */}
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#686158]">
              <Loader2 className="h-5 w-5 animate-spin text-[#df171d]" />
              <span>Chargement des messages...</span>
            </div>
          ) : (
            <div className="overflow-x-auto px-2 pb-2">
              <table className="w-full min-w-[1080px] table-fixed text-left text-sm xl:min-w-0">
                <thead className="bg-[#f2e6d7] text-[#51473f]">
                  <tr>
                    <th className="w-9 rounded-l-xl px-2 py-2.5">
                      <CheckBox
                        checked={allVisibleSelected}
                        onChange={toggleAll}
                      />
                    </th>
                    <th className="w-[18%] px-2 py-2.5">Expéditeur</th>
                    <th className="w-[31%] px-2 py-2.5">Sujet &amp; Aperçu</th>
                    <th className="w-[14%] px-2 py-2.5">Source</th>
                    <th className="w-[14%] px-2 py-2.5">Date</th>
                    <th className="w-[11%] px-2 py-2.5">État</th>
                    <th className="w-12 rounded-r-xl px-2 py-2.5 text-center">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredMessages.map((message, index) => {
                    const selected = selectedIds.includes(message.id);
                    const isBusy = mutatingId === message.id;
                    return (
                      <tr
                        key={message.id}
                        onClick={() => openMessage(message)}
                        className={`cursor-pointer border-b border-[#dfcebb] transition ${
                          selected
                            ? "bg-[#efcbc6]"
                            : getRowColor(message.unread, index)
                        }`}
                      >
                        <td
                          className="px-3 py-3"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <CheckBox
                            checked={selected}
                            onChange={() => toggleOne(message.id)}
                          />
                        </td>

                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${getAvatarColor(
                                message.unread
                              )}`}
                            >
                              {message.initials}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-bold">
                                {message.sender}
                              </p>
                              <p className="truncate text-xs text-[#686158]">
                                {message.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-3">
                          <p className="truncate font-bold">{message.subject}</p>
                          <p className="truncate text-xs text-[#686158]">
                            {message.preview}
                          </p>
                        </td>

                        <td className="px-3 py-3">
                          <SourceBadge source={message.source} />
                        </td>

                        <td className="truncate px-3 py-3 text-xs">
                          {message.date}
                        </td>

                        <td className="px-3 py-3">
                          <ReadBadge unread={message.unread} />
                        </td>

                        <td
                          className="relative px-3 py-3 text-center"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              setActionId((current) =>
                                current === message.id ? null : message.id
                              )
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#efe4d5] disabled:opacity-50"
                            aria-label={`Actions pour ${message.sender}`}
                          >
                            {isBusy ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <MoreVertical size={19} />
                            )}
                          </button>

                          {actionId === message.id && (
                            <div
                              className={`absolute right-8 z-30 w-48 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] p-1.5 text-left shadow-[0_14px_35px_rgba(37,31,27,.18)] ${
                                index >= filteredMessages.length - 2
                                  ? "bottom-10"
                                  : "top-10"
                              }`}
                            >
                              <ActionButton
                                icon={Eye}
                                label="Lire le message"
                                onClick={() => openMessage(message)}
                              />
                              <ActionButton
                                icon={Check}
                                label={
                                  message.unread
                                    ? "Marquer lu"
                                    : "Marquer non lu"
                                }
                                onClick={() =>
                                  updateReadState(message.id, !message.unread)
                                }
                              />
                              <ActionButton
                                icon={Trash2}
                                label="Supprimer"
                                danger
                                onClick={() => deleteOne(message.id)}
                              />
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredMessages.length === 0 && (
                <div className="py-14 text-center text-sm text-[#686158]">
                  Aucun message trouvé.
                </div>
              )}
            </div>
          )}

          {/* Pied de tableau */}
          <div className="flex flex-col gap-4 border-t border-[#e6d8c7] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {selectedIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 rounded-xl bg-[#fbe9e6] p-2">
                  <span className="px-2 text-sm font-bold">
                    {selectedIds.length} sélectionné
                    {selectedIds.length > 1 ? "s" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={markSelectedAsRead}
                    className="flex items-center gap-2 rounded-lg bg-[#df171d] px-4 py-2 text-xs font-bold text-white"
                  >
                    <Check size={15} />
                    Marquer lus
                  </button>
                  <button
                    type="button"
                    onClick={deleteSelected}
                    className="flex items-center gap-2 rounded-lg border border-[#df171d] px-4 py-2 text-xs font-bold text-[#df171d]"
                  >
                    <Trash2 size={15} />
                    Supprimer
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 text-sm text-[#686158]">
              <span className="mr-3 hidden sm:block">
                Affichage de 1 à {filteredMessages.length} sur {messages.length}
              </span>
              <PageButton>
                <ChevronLeft size={17} />
              </PageButton>
              <PageButton active>1</PageButton>
              <PageButton>2</PageButton>
              <PageButton>
                <ChevronRight size={17} />
              </PageButton>
            </div>
          </div>
        </article>
      </section>

      {/* ================= PANNEAU LATÉRAL DÉTAILS ================= */}
      {selectedMessage && (
        <DetailsPanel
          message={selectedMessage}
          onClose={() => setDetailId(null)}
          onDelete={() => deleteOne(selectedMessage.id)}
        />
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  note,
  tone,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
  note: string;
  tone: "red" | "gold" | "green" | "pink";
}) {
  const styles = {
    red: "bg-[#e9151d] text-white",
    gold: "bg-[#fbecd5] text-[#704419]",
    green: "bg-[#e4f3df] text-[#267329]",
    pink: "bg-[#f7d8da] text-[#e9151d]",
  };
  return (
    <article className="flex min-h-28 items-center gap-4 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_10px_28px_rgba(73,54,41,.07)]">
      <div
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${styles[tone]}`}
      >
        <Icon size={26} />
      </div>
      <div>
        <p className="text-sm font-bold text-[#211f1c]">{label}</p>
        <p className="mt-1 text-3xl font-extrabold leading-none">{value}</p>
        <p className="mt-2 text-xs text-[#685b51]">{note}</p>
      </div>
    </article>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 min-w-28 appearance-none rounded-lg border border-[#e4d1bb] bg-[#fffaf4] px-3 pr-8 text-xs font-bold outline-none focus:border-[#e9151d]"
      >
        <option value="Tous">{label}</option>
        {options
          .filter((option) => option !== "Tous")
          .map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
      </select>
      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
      />
    </label>
  );
}

function CheckBox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`flex h-5 w-5 items-center justify-center rounded border ${
        checked
          ? "border-[#e9151d] bg-[#e9151d] text-white"
          : "border-[#bda992] bg-[#fffaf4]"
      }`}
      aria-pressed={checked}
    >
      {checked && <Check size={14} strokeWidth={3} />}
    </button>
  );
}

function SourceBadge({ source }: { source: Source }) {
  const style =
    source === "Contact"
      ? "bg-[#fde1df] text-[#bd1117]"
      : "bg-[#fff1c9] text-[#946b00]";
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${style}`}
    >
      {source}
    </span>
  );
}

function ReadBadge({ unread }: { unread: boolean }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${
        unread
          ? "bg-[#fde1df] text-[#bd1117]"
          : "bg-[#e4f4e8] text-[#24723d]"
      }`}
    >
      {unread ? "Non lu" : "Lu"}
    </span>
  );
}

function getRowColor(unread: boolean, index: number) {
  if (unread) {
    return index % 2 === 0
      ? "bg-[#fdebea] hover:bg-[#f8ddda]"
      : "bg-[#f8e2df] hover:bg-[#f2d4d0]";
  }

  return index % 2 === 0
    ? "bg-[#fff6dc]/50 hover:bg-[#f9edc8]/70"
    : "bg-[#edf7ee]/50 hover:bg-[#dff0e2]/70";
}

function getAvatarColor(unread: boolean) {
  return unread
    ? "bg-[#f4c9c5] text-[#a91218]"
    : "bg-[#fbecd5] text-[#704419]";
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
  danger = false,
}: {
  icon: typeof Eye;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-bold transition hover:bg-[#eadbc9] ${
        danger ? "text-[#df171d]" : "text-[#211f1c]"
      }`}
    >
      <Icon size={16} />
      {label}
    </button>
  );
}

function DetailsPanel({
  message,
  onClose,
  onDelete,
}: {
  message: MessageItem;
  onClose: () => void;
  onDelete: () => void;
}) {
  const whatsappPhone = message.phone.replace(/\D/g, "");
  const whatsappText = encodeURIComponent(
    `Bonjour ${message.sender}, nous répondons à votre message concernant : ${message.subject}.`
  );

  return (
    <aside className="fixed bottom-4 right-4 top-4 z-50 w-[375px] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_22px_70px_rgba(37,31,27,.28)]">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold">Détail du message</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 hover:bg-[#f2e6d7]"
          aria-label="Fermer"
        >
          <X size={20} />
        </button>
      </div>

      <div className="mt-5 flex items-start gap-3 border-b border-[#eadbc9] pb-5">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fbecd5] font-bold text-[#704419]">
          {message.initials}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-extrabold">{message.sender}</p>
            <SourceBadge source={message.source} />
          </div>
          <p className="mt-1 text-xs text-[#686158]">{message.dateLong}</p>
        </div>
      </div>

      <div className="space-y-3 border-b border-[#eadbc9] py-4 text-sm">
        <div className="flex items-center gap-3">
          <Mail size={18} className="shrink-0" />
          <span className="truncate">{message.email}</span>
        </div>
        <div className="flex items-center gap-3">
          <Phone size={18} className="shrink-0" />
          <span>{message.phone}</span>
        </div>
        <div className="flex items-center gap-3">
          <CalendarDays size={18} className="shrink-0" />
          <span>{message.dateLong}</span>
        </div>
      </div>

      <div className="py-5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#686158]">
          Sujet
        </p>
        <h3 className="mt-1 text-base font-extrabold">{message.subject}</h3>

        <p className="mt-4 flex items-center gap-2 text-sm font-bold">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f9dddd] text-[#df171d]">
            <MessageSquareText size={15} />
          </span>
          Message reçu
        </p>
        <p className="mt-3 rounded-xl bg-[#f2e6d7] p-4 text-sm leading-6 text-[#514940]">
          {message.content}
        </p>
      </div>

      <div className="space-y-3">
        <a
          href={`https://wa.me/${whatsappPhone}?text=${whatsappText}`}
          target="_blank"
          rel="noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#e9151d] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#bd1117]"
        >
          <MessageCircle size={18} />
          Répondre sur WhatsApp
        </a>

        <a
          href={`mailto:${message.email}?subject=Re: ${encodeURIComponent(
            message.subject
          )}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e9151d] px-5 py-3.5 text-sm font-bold text-[#e9151d] hover:bg-[#f7d8da]"
        >
          <Mail size={18} />
          Répondre par e-mail
        </a>

        <button
          type="button"
          onClick={onDelete}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-5 py-3 text-sm font-bold text-[#df171d] hover:bg-[#fde1df]"
        >
          <Trash2 size={17} />
          Supprimer le message
        </button>
      </div>
    </aside>
  );
}

function PageButton({
  children,
  active = false,
}: {
  children: ReactNode;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 font-bold transition ${
        active
          ? "border-[#e9151d] bg-[#e9151d] text-white"
          : "border-[#e4d1bb] bg-[#fffaf4] hover:border-[#e9151d]"
      }`}
    >
      {children}
    </button>
  );
}