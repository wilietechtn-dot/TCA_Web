"use client";

import { useMemo, useState } from "react";
import {
  Bell,
  CalendarDays,
  ChevronDown,
  Mail,
  MessageSquareText,
  Phone,
  Search,
  UserRound,
  Users,
} from "lucide-react";

type Source = "Contact" | "Préparation dossier";
type MessageItem = {
  id: number;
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

const initialMessages: MessageItem[] = [
  { id: 1, sender: "Leila Mansouri", initials: "LM", email: "leila.mansouri@gmail.com", phone: "+216 22 456 781", subject: "Demande d’information", preview: "Bonjour, je souhaite connaître les prochaines dates...", content: "Bonjour, je souhaite connaître les prochaines dates des cours d’allemand A1.1 et savoir s’ils sont disponibles en ligne. Merci.", source: "Contact", date: "Aujourd’hui · 10h24", dateLong: "07 oct. 2026 — 10h24", unread: true },
  { id: 2, sender: "Ahmed Ben Salem", initials: "AS", email: "ahmed.bensalem@gmail.com", phone: "+216 27 365 190", subject: "Cours A2.1", preview: "Bonjour, est-ce que le cours A2.1 est toujours disponible ?", content: "Bonjour, est-ce que le cours A2.1 est toujours disponible ? Je préfère suivre les cours en présentiel pendant le week-end.", source: "Contact", date: "Aujourd’hui · 09h10", dateLong: "07 oct. 2026 — 09h10", unread: true },
  { id: 3, sender: "Mariem Abidi", initials: "MA", email: "mariem.abidi@gmail.com", phone: "+216 29 671 820", subject: "Préparation dossier", preview: "Je voudrais avoir plus d’informations sur les pièces...", content: "Je voudrais avoir plus d’informations sur les pièces nécessaires pour préparer mon dossier d’études en Allemagne.", source: "Préparation dossier", date: "Hier · 16h45", dateLong: "06 oct. 2026 — 16h45", unread: false },
  { id: 4, sender: "Karim Trabelsi", initials: "KT", email: "karim.trabelsi@gmail.com", phone: "+216 53 490 127", subject: "Inscription", preview: "Bonjour, comment puis-je m’inscrire au prochain cours ?", content: "Bonjour, comment puis-je m’inscrire au prochain cours d’allemand ? Quels sont les moyens de paiement disponibles ?", source: "Contact", date: "Hier · 14h20", dateLong: "06 oct. 2026 — 14h20", unread: false },
  { id: 5, sender: "Sarra Khemiri", initials: "SK", email: "sarra.khemiri@gmail.com", phone: "+216 98 642 115", subject: "Formation B1.1", preview: "Est-ce que vous proposez une formation B1.1 en ligne ?", content: "Est-ce que vous proposez une formation B1.1 en ligne le soir ? Je travaille pendant la journée.", source: "Contact", date: "05 oct. 2026", dateLong: "05 oct. 2026 — 11h30", unread: false },
  { id: 6, sender: "Youssef Kchouk", initials: "YK", email: "youssef.kchouk@gmail.com", phone: "+216 55 814 260", subject: "Question générale", preview: "Merci de me confirmer les modalités et les horaires...", content: "Merci de me confirmer les modalités, les horaires et l’adresse exacte de votre centre à Monplaisir.", source: "Contact", date: "04 oct. 2026", dateLong: "04 oct. 2026 — 15h05", unread: false },
  { id: 7, sender: "Rania Boughanmi", initials: "RB", email: "rania.boughanmi@gmail.com", phone: "+216 22 718 534", subject: "Dossier Ausbildung", preview: "Je souhaite des informations sur le dossier Ausbildung...", content: "Je souhaite recevoir des informations sur les documents nécessaires pour commencer un dossier Ausbildung.", source: "Préparation dossier", date: "03 oct. 2026", dateLong: "03 oct. 2026 — 13h40", unread: false },
];

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState(initialMessages);
  const [selectedId, setSelectedId] = useState(1);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"Tous" | "Non lus" | "Lus">("Tous");
  const [period, setPeriod] = useState("Toutes les périodes");

  const selected = messages.find((message) => message.id === selectedId) ?? messages[0];
  const unreadCount = messages.filter((message) => message.unread).length;
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return messages.filter((message) => {
      const matchesSearch = !query || message.sender.toLowerCase().includes(query) || message.subject.toLowerCase().includes(query) || message.content.toLowerCase().includes(query);
      const matchesTab = tab === "Tous" || (tab === "Non lus" ? message.unread : !message.unread);
      return matchesSearch && matchesTab;
    });
  }, [messages, search, tab, period]);

  function openMessage(id: number) {
    setSelectedId(id);
    setMessages((current) => current.map((message) => message.id === id ? { ...message, unread: false } : message));
  }

  const whatsappPhone = selected.phone.replace(/\D/g, "");
  const whatsappText = encodeURIComponent(`Bonjour ${selected.sender}, nous répondons à votre message concernant : ${selected.subject}.`);

  return <main className="min-h-screen bg-[#f4eee5] p-3 text-[#211f1c] sm:p-4 xl:p-5">
    <header className="mb-3 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
      <div><h1 className="text-3xl font-extrabold tracking-[-0.035em]">Gestion des messages</h1><p className="mt-1 text-sm text-[#685b51]">Consultez les demandes reçues depuis votre site.</p></div>
      <div className="flex flex-wrap items-center justify-end gap-2.5"><label className="relative min-w-[240px] flex-1 sm:w-72 sm:flex-none"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#786b61]" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un message..." className="h-11 w-full rounded-xl border border-[#e4d1bb] bg-[#fffaf4] pl-11 pr-4 text-sm outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10" /></label><button className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#e4d1bb] bg-[#fffaf4]"><Bell size={20} /><span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#e9151d] px-1 text-[10px] font-bold text-white">{unreadCount}</span></button><button className="hidden h-11 items-center gap-2 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-3 sm:flex"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#efe4d5]"><UserRound size={18} /></span><b className="text-sm">Admin TCA</b><ChevronDown size={15} /></button></div>
    </header>

    <section className="grid gap-2.5 sm:grid-cols-2 2xl:grid-cols-4">
      <Stat icon={Mail} label="Total des messages" value="48" primary />
      <Stat icon={Mail} label="Non lus" value={String(unreadCount)} />
      <Stat icon={CalendarDays} label="Reçus aujourd’hui" value="5" />
      <Stat icon={Users} label="Contacts ce mois" value="31" />
    </section>

    <section className="mt-3 grid items-start gap-3 2xl:grid-cols-[minmax(0,1fr)_440px]">
      <article className="min-w-0 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-3 shadow-[0_10px_30px_rgba(77,55,36,.06)]">
        <div className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e9151d] text-white"><MessageSquareText size={17} /></span><h2 className="mr-auto text-xl font-extrabold">Liste des messages</h2><label className="relative"><select value={period} onChange={(event) => setPeriod(event.target.value)} className="h-10 appearance-none rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-4 pr-10 text-xs font-bold outline-none"><option>Toutes les périodes</option><option>Aujourd’hui</option><option>Cette semaine</option><option>Ce mois</option></select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" /></label></div>
        <div className="mt-3 flex gap-5 border-b border-[#eadbc9]">{(["Tous", "Non lus", "Lus"] as const).map((item) => <button key={item} onClick={() => setTab(item)} className={`border-b-2 px-3 py-3 text-xs font-bold ${tab === item ? "border-[#e9151d] text-[#e9151d]" : "border-transparent text-[#685b51]"}`}>{item} ({item === "Tous" ? 48 : item === "Non lus" ? unreadCount : 48 - unreadCount})</button>)}</div>
        <div className="mt-3 grid grid-cols-[minmax(170px,1fr)_minmax(250px,1.6fr)_125px_110px] rounded-xl bg-[#f2e6d7] px-3 py-2.5 text-xs font-bold text-[#5f544a]"><span>Expéditeur</span><span>Sujet</span><span>Source</span><span>Date</span></div>
        <div className="divide-y divide-[#eadbc9]">{filtered.map((message) => <button key={message.id} onClick={() => openMessage(message.id)} className={`grid w-full grid-cols-[minmax(170px,1fr)_minmax(250px,1.6fr)_125px_110px] items-center gap-2 px-3 py-3 text-left transition ${selectedId === message.id ? "bg-[#f7d8da]" : message.unread ? "bg-[#fdebea] hover:bg-[#f7dfdc]" : "hover:bg-[#faf2e8]"}`}><div className="flex min-w-0 items-center gap-2">{message.unread && <span className="h-2 w-2 shrink-0 rounded-full bg-[#e9151d]" />}<Avatar initials={message.initials} /><span className="truncate text-xs font-bold">{message.sender}</span></div><div className="min-w-0"><p className="truncate text-xs font-extrabold">{message.subject}</p><p className="mt-1 truncate text-[10px] text-[#685b51]">{message.preview}</p></div><SourceBadge source={message.source} /><span className="text-[10px] leading-4 text-[#685b51]">{message.date}</span></button>)}{filtered.length === 0 && <p className="py-12 text-center text-sm text-[#685b51]">Aucun message trouvé.</p>}</div>
      </article>

      <aside className="space-y-3"><MessageDetails message={selected} whatsappPhone={whatsappPhone} whatsappText={whatsappText} /><WeeklyMessagesChart /></aside>
    </section>
  </main>;
}

function Stat({ icon: Icon, label, value, primary = false }: { icon: typeof Mail; label: string; value: string; primary?: boolean }) { return <article className="flex min-h-24 items-center gap-4 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-4 shadow-[0_10px_28px_rgba(73,54,41,.07)]"><span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${primary ? "bg-[#e9151d] text-white" : "bg-[#fbecd5] text-[#704419]"}`}><Icon size={27} /></span><div><p className="text-sm font-bold text-[#685b51]">{label}</p><p className="text-3xl font-extrabold">{value}</p></div></article>; }
function Avatar({ initials }: { initials: string }) { return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#efe4d5] text-[11px] font-extrabold text-[#4f4034]">{initials}</span>; }
function SourceBadge({ source }: { source: Source }) { return <span className={`inline-flex w-fit rounded-lg px-2.5 py-1 text-[9px] font-bold ${source === "Contact" ? "bg-[#f7d8da] text-[#bd1117]" : "bg-[#fbecd5] text-[#8a581f]"}`}>{source}</span>; }

function MessageDetails({ message, whatsappPhone, whatsappText }: { message: MessageItem; whatsappPhone: string; whatsappText: string }) {
  return <article className="rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-4 shadow-[0_10px_30px_rgba(77,55,36,.06)]"><div className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e9151d] text-white"><MessageSquareText size={17} /></span><h2 className="text-xl font-extrabold">Détail du message</h2></div><div className="mt-4 flex items-start gap-3"><Avatar initials={message.initials} /><div className="min-w-0 flex-1"><b>{message.sender}</b><p className="mt-2 flex items-center gap-2 truncate text-xs text-[#685b51]"><Mail size={14} />{message.email}</p><p className="mt-2 flex items-center gap-2 text-xs text-[#685b51]"><Phone size={14} />{message.phone}</p><p className="mt-2 flex items-center gap-2 text-xs text-[#685b51]"><CalendarDays size={14} />{message.dateLong}</p></div><SourceBadge source={message.source} /></div><div className="mt-4 border-t border-[#eadbc9] pt-4"><p className="text-xs text-[#685b51]">Sujet</p><h3 className="mt-1 text-lg font-extrabold">{message.subject}</h3><p className="mt-3 text-xs text-[#685b51]">Message</p><div className="mt-1 rounded-xl border border-[#eadbc9] bg-[#faf2e8] p-4 text-sm leading-6">{message.content}</div></div><div className="mt-3 grid grid-cols-2 gap-2"><a href={`mailto:${message.email}?subject=Re: ${encodeURIComponent(message.subject)}`} className="flex items-center justify-center gap-2 rounded-xl border border-[#e9151d] px-4 py-3 text-sm font-bold text-[#e9151d]"><Mail size={18} />E-mail</a><a href={`https://wa.me/${whatsappPhone}?text=${whatsappText}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-[#e9151d] px-4 py-3 text-sm font-bold text-white hover:bg-[#bd1117]"><MessageSquareText size={18} />WhatsApp</a></div></article>;
}

function WeeklyMessagesChart() {
  const data = [{ day: "Lun", value: 8 }, { day: "Mar", value: 12 }, { day: "Mer", value: 7 }, { day: "Jeu", value: 15 }, { day: "Ven", value: 11 }, { day: "Sam", value: 6 }, { day: "Dim", value: 9 }];
  return <article className="rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-4 shadow-[0_10px_30px_rgba(77,55,36,.06)]"><h2 className="flex items-center gap-2 text-lg font-extrabold"><MessageSquareText className="text-[#e9151d]" size={21} />Messages cette semaine</h2><div className="mt-4 grid grid-cols-[22px_1fr] gap-2"><div className="flex h-36 flex-col justify-between pb-5 text-right text-[9px] text-[#685b51]"><span>20</span><span>15</span><span>10</span><span>5</span><span>0</span></div><div className="relative h-36 border-b border-l border-[#d8c7b5]"><div className="absolute inset-x-0 top-0 h-px bg-[#eadbc9]" /><div className="absolute inset-x-0 top-1/4 h-px bg-[#eadbc9]" /><div className="absolute inset-x-0 top-2/4 h-px bg-[#eadbc9]" /><div className="absolute inset-x-0 top-3/4 h-px bg-[#eadbc9]" /><div className="absolute inset-0 flex items-end justify-between gap-3 px-2 pb-5">{data.map((item, index) => <div key={item.day} className="relative flex h-full flex-1 items-end justify-center"><div className={`group relative w-full max-w-8 rounded-t-sm ${index > 4 ? "bg-[#f4b335]" : "bg-[#e9151d]"}`} style={{ height: `${(item.value / 20) * 100}%` }}><span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-bold">{item.value}</span></div><span className="absolute -bottom-4 text-[9px] text-[#685b51]">{item.day}</span></div>)}</div></div></div></article>;
}
