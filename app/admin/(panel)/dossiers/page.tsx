"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  AlertTriangle,
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  FilePlus2,
  FileText,
  FolderOpen,
  Mail,
  MoreHorizontal,
  Phone,
  Plus,
  Search,
  Send,
  Trash2,
  Upload,
  UserRound,
  X,
} from "lucide-react";

type Project = "Ausbildung" | "Études" | "Visa étudiant";
type DossierStatus = "Nouveau" | "En cours" | "À compléter" | "Presque prêt" | "Prêt à envoyer" | "Envoyé";
type DocumentStatus = "Reçu" | "Manquant" | "En vérification" | "À préparer";

type CandidateDocument = { name: string; status: DocumentStatus };
type Dossier = {
  id: number; name: string; initials: string; project: Project; progress: number;
  documentsCount: number; adviser: string; updated: string; status: DossierStatus;
  phone: string; email: string; documents: CandidateDocument[];
};

const baseDocuments: CandidateDocument[] = [
  { name: "Coordonnées personnelles", status: "Reçu" },
  { name: "CV", status: "Reçu" },
  { name: "Diplôme du baccalauréat", status: "Reçu" },
  { name: "Diplôme universitaire", status: "Reçu" },
  { name: "Relevés de notes", status: "Manquant" },
  { name: "Certificat d’allemand", status: "En vérification" },
  { name: "Lettre de motivation", status: "À préparer" },
];

const initialDossiers: Dossier[] = [
  { id: 1, name: "Rania Boughanmi", initials: "RB", project: "Ausbildung", progress: 70, documentsCount: 5, adviser: "Amel Ben Salah", updated: "Aujourd’hui", status: "En cours", phone: "+216 22 456 781", email: "rania.boughanmi@gmail.com", documents: baseDocuments },
  { id: 2, name: "Omar Jelassi", initials: "OJ", project: "Études", progress: 40, documentsCount: 3, adviser: "Karim Trabelsi", updated: "Aujourd’hui", status: "À compléter", phone: "+216 55 741 208", email: "omar.jelassi@gmail.com", documents: baseDocuments.map((doc, i) => ({ ...doc, status: i < 3 ? "Reçu" : "Manquant" })) },
  { id: 3, name: "Lina Khemiri", initials: "LK", project: "Visa étudiant", progress: 90, documentsCount: 7, adviser: "Amel Ben Salah", updated: "Hier", status: "Presque prêt", phone: "+216 98 214 635", email: "lina.khemiri@gmail.com", documents: baseDocuments.map((doc) => ({ ...doc, status: "Reçu" })) },
  { id: 4, name: "Ahmed Ben Salem", initials: "AB", project: "Ausbildung", progress: 100, documentsCount: 7, adviser: "Karim Trabelsi", updated: "28 sept.", status: "Prêt à envoyer", phone: "+216 27 365 190", email: "ahmed.bensalem@gmail.com", documents: baseDocuments.map((doc) => ({ ...doc, status: "Reçu" })) },
  { id: 5, name: "Sabrine Mansour", initials: "SM", project: "Études", progress: 55, documentsCount: 4, adviser: "Amel Ben Salah", updated: "27 sept.", status: "En cours", phone: "+216 29 864 172", email: "sabrine.mansour@gmail.com", documents: baseDocuments.map((doc, i) => ({ ...doc, status: i < 4 ? "Reçu" : "À préparer" })) },
];

const tabs: Array<"Tous" | DossierStatus> = ["Tous", "Nouveau", "En cours", "À compléter", "Prêt à envoyer", "Envoyé"];

export default function AdminDossiersPage() {
  const [dossiers, setDossiers] = useState(initialDossiers);
  const [selectedId, setSelectedId] = useState(1);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<string>("Tous");
  const [project, setProject] = useState("Tous");
  const [adviser, setAdviser] = useState("Tous");
  const [modalOpen, setModalOpen] = useState(false);
  const [note, setNote] = useState("");
  const [actionId, setActionId] = useState<number | null>(null);

  const selected = dossiers.find((item) => item.id === selectedId) ?? dossiers[0];
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return dossiers.filter((item) => (!query || item.name.toLowerCase().includes(query) || item.email.toLowerCase().includes(query)) && (activeTab === "Tous" || item.status === activeTab) && (project === "Tous" || item.project === project) && (adviser === "Tous" || item.adviser === adviser));
  }, [dossiers, search, activeTab, project, adviser]);

  function changeStatus(status: DossierStatus) {
    setDossiers((current) => current.map((item) => item.id === selected.id ? { ...item, status } : item));
  }

  function changeDocument(index: number, status: DocumentStatus) {
    setDossiers((current) => current.map((item) => item.id === selected.id ? { ...item, documents: item.documents.map((doc, i) => i === index ? { ...doc, status } : doc) } : item));
  }

  function updateDossierStatus(id: number, status: DossierStatus) {
    setDossiers((current) => current.map((item) => item.id === id ? { ...item, status } : item));
    setActionId(null);
  }

  function deleteDossier(id: number) {
    setDossiers((current) => current.filter((item) => item.id !== id));
    if (selectedId === id) {
      const replacement = dossiers.find((item) => item.id !== id);
      if (replacement) setSelectedId(replacement.id);
    }
    setActionId(null);
  }

  return <main className="min-h-screen bg-[#f4eee5] p-3 text-[#211f1c] sm:p-4 xl:p-5">
    <header className="mb-3 flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
      <div><h1 className="text-3xl font-extrabold tracking-[-0.035em]">Préparation des dossiers</h1><p className="mt-1 text-sm text-[#685b51]">Suivez les candidatures et les documents de chaque candidat.</p></div>
      <div className="flex w-full flex-col items-stretch gap-2 xl:w-auto xl:items-end"><div className="flex flex-wrap items-center justify-end gap-2.5"><label className="relative min-w-[240px] flex-1 sm:w-72 sm:flex-none"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#786b61]" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un candidat..." className="h-11 w-full rounded-xl border border-[#e4d1bb] bg-[#fffaf4] pl-11 pr-4 text-sm outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10" /></label><button className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#e4d1bb] bg-[#fffaf4]"><Bell size={20} /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#e9151d]" /></button><button className="hidden h-11 items-center gap-2 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-3 sm:flex"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e9151d] text-xs font-bold text-white">TCA</span><b className="text-sm">Admin TCA</b><ChevronDown size={15} /></button></div><button onClick={() => setModalOpen(true)} className="flex h-10 w-full items-center justify-center gap-2 self-end whitespace-nowrap rounded-xl bg-[#e9151d] px-4 text-sm font-bold text-white shadow-[0_8px_20px_rgba(233,21,29,.2)] hover:bg-[#bd1117] sm:w-[190px]"><Plus size={18} />Nouveau dossier</button></div>
    </header>

    <section className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-5">
      <Stat icon={FolderOpen} label="Total des dossiers" value="186" tone="brown" />
      <Stat icon={UserRound} label="Nouveaux" value="14" tone="red" />
      <Stat icon={Clock3} label="En cours" value="64" tone="gold" />
      <Stat icon={Send} label="Prêts à envoyer" value="32" tone="gold" />
      <Stat icon={AlertTriangle} label="Documents manquants" value="21" tone="red" />
    </section>

    <section className="mt-3 grid items-start gap-3 2xl:grid-cols-[minmax(0,1fr)_350px]">
      <div className="min-w-0 space-y-3">
        <article className="overflow-hidden rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] shadow-[0_10px_30px_rgba(77,55,36,.06)]">
          <h2 className="px-4 pt-4 text-xl font-extrabold">Liste des dossiers</h2>
          <div className="mt-2 overflow-x-auto border-b border-[#eadbc9] px-4"><div className="flex min-w-max gap-5">{tabs.map((tab) => <button key={tab} onClick={() => setActiveTab(tab)} className={`border-b-2 px-1 py-3 text-xs font-bold ${activeTab === tab ? "border-[#e9151d] text-[#e9151d]" : "border-transparent text-[#685b51]"}`}>{tab}</button>)}</div></div>
          <div className="flex flex-wrap items-center gap-2 bg-[#f8eee1] px-4 py-3"><Filter value={project} onChange={setProject} label="Type de projet" options={["Tous", "Ausbildung", "Études", "Visa étudiant"]} /><Filter value={adviser} onChange={setAdviser} label="Conseiller" options={["Tous", "Amel Ben Salah", "Karim Trabelsi"]} /><button className="ml-auto flex h-10 items-center gap-2 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-4 text-xs font-bold"><Upload size={15} />Exporter</button></div>
          <div className="overflow-x-auto p-2"><table className="w-full min-w-[900px] table-fixed text-left text-xs 2xl:min-w-0"><thead className="bg-[#f2e6d7] text-[#5f544a]"><tr><th className="w-[18%] rounded-l-xl px-3 py-2.5">Candidat</th><th className="w-[12%] px-3 py-2.5">Projet</th><th className="w-[19%] px-3 py-2.5">Progression</th><th className="w-[10%] px-3 py-2.5">Documents</th><th className="w-[14%] px-3 py-2.5">Conseiller</th><th className="w-[13%] px-3 py-2.5">Mise à jour</th><th className="w-[12%] px-3 py-2.5">Statut</th><th className="w-10 rounded-r-xl px-2 py-2.5">Action</th></tr></thead><tbody>{filtered.map((item, index) => <tr key={item.id} onClick={() => setSelectedId(item.id)} className={`cursor-pointer border-b border-[#eadbc9] ${selectedId === item.id ? "bg-[#f7d8da]" : index % 2 ? "bg-[#faf2e8]" : "bg-[#fffaf4]"}`}><td className="px-3 py-2.5"><div className="flex items-center gap-2"><Avatar initials={item.initials} /><b className="truncate">{item.name}</b></div></td><td className="px-3 py-2.5">{item.project}</td><td className="px-3 py-2.5"><Progress value={item.progress} /></td><td className="px-3 py-2.5 font-bold">{item.documentsCount} / 7</td><td className="truncate px-3 py-2.5">{item.adviser}</td><td className="px-3 py-2.5">{item.updated}</td><td className="px-3 py-2.5"><StatusBadge status={item.status} /></td><td className="relative px-2 py-2.5" onClick={(event) => event.stopPropagation()}><button onClick={() => setActionId((current) => current === item.id ? null : item.id)} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#eadbc9]" aria-label={`Actions pour ${item.name}`}><MoreHorizontal size={18} /></button>{actionId === item.id && <div className={`absolute right-8 z-30 w-48 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] p-1.5 shadow-[0_14px_35px_rgba(37,31,27,.18)] ${index >= filtered.length - 2 ? "bottom-9" : "top-9"}`}><DossierAction icon={Eye} label="Voir les détails" onClick={() => { setSelectedId(item.id); setActionId(null); }} /><DossierAction icon={Check} label="Marquer prêt" onClick={() => updateDossierStatus(item.id, "Prêt à envoyer")} /><DossierAction icon={Mail} label="Contacter" href={`mailto:${item.email}`} onClick={() => setActionId(null)} /><DossierAction icon={Trash2} label="Supprimer" danger onClick={() => deleteDossier(item.id)} /></div>}</td></tr>)}</tbody></table>{filtered.length === 0 && <p className="py-10 text-center text-sm text-[#685b51]">Aucun dossier trouvé.</p>}</div>
          <div className="flex items-center justify-between border-t border-[#eadbc9] px-4 py-3 text-xs text-[#685b51]"><span>Affichage de 1 à {filtered.length} sur 186 dossiers</span><div className="flex gap-1"><PageButton><ChevronLeft size={14} /></PageButton><PageButton active>1</PageButton><PageButton>2</PageButton><PageButton>3</PageButton><PageButton><ChevronRight size={14} /></PageButton></div></div>
        </article>
        <ProjectChart />
      </div>

      <Details dossier={selected} note={note} setNote={setNote} onChangeStatus={changeStatus} onChangeDocument={changeDocument} />
    </section>

    {modalOpen && <NewDossierModal onClose={() => setModalOpen(false)} onCreate={(dossier) => { setDossiers((current) => [...current, dossier]); setSelectedId(dossier.id); setModalOpen(false); }} nextId={Math.max(...dossiers.map((item) => item.id)) + 1} />}
  </main>;
}

function Stat({ icon: Icon, label, value, tone }: { icon: typeof FolderOpen; label: string; value: string; tone: "red" | "gold" | "brown" }) { const style = tone === "red" ? "bg-[#f7d8da] text-[#e9151d]" : tone === "gold" ? "bg-[#fbecd5] text-[#a66a08]" : "bg-[#efe4d5] text-[#6c4b31]"; return <article className="flex min-h-24 items-center gap-3 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-4 shadow-[0_10px_28px_rgba(73,54,41,.07)]"><span className={`flex h-12 w-12 items-center justify-center rounded-xl ${style}`}><Icon size={23} /></span><div><p className="text-[11px] font-bold text-[#685b51]">{label}</p><p className="mt-1 text-2xl font-extrabold">{value}</p></div></article>; }
function Avatar({ initials }: { initials: string }) { return <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#b59b7d] text-[10px] font-bold text-white">{initials}</span>; }
function Progress({ value }: { value: number }) { return <div className="flex items-center gap-2"><div className="h-2 w-full overflow-hidden rounded-full bg-[#e4ddd4]"><div className="h-full rounded-full bg-[#e9151d]" style={{ width: `${value}%` }} /></div><b>{value}%</b></div>; }
function StatusBadge({ status }: { status: DossierStatus }) { const styles: Record<DossierStatus, string> = { Nouveau: "bg-[#e8e1da] text-[#65594f]", "En cours": "bg-[#fff0c5] text-[#986b00]", "À compléter": "bg-[#fde1df] text-[#bd1117]", "Presque prêt": "bg-[#fff0c5] text-[#986b00]", "Prêt à envoyer": "bg-[#dff1e3] text-[#24723d]", Envoyé: "bg-[#e4e8f4] text-[#374e85]" }; return <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-[10px] font-bold ${styles[status]}`}>{status}</span>; }
function DocumentBadge({ status }: { status: DocumentStatus }) { const styles: Record<DocumentStatus, string> = { Reçu: "bg-[#dff1e3] text-[#24723d]", Manquant: "bg-[#fde1df] text-[#bd1117]", "En vérification": "bg-[#fff0c5] text-[#986b00]", "À préparer": "bg-[#e8e1da] text-[#65594f]" }; return <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-bold ${styles[status]}`}>{status}</span>; }
function Filter({ value, onChange, label, options }: { value: string; onChange: (value: string) => void; label: string; options: string[] }) { return <label className="relative"><select value={value} onChange={(e) => onChange(e.target.value)} className="h-10 appearance-none rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-3 pr-9 text-xs font-bold outline-none focus:border-[#e9151d]"><option value="Tous">{label}</option>{options.slice(1).map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" /></label>; }
function PageButton({ children, active = false }: { children: ReactNode; active?: boolean }) { return <button className={`flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 font-bold ${active ? "border-[#e9151d] bg-[#e9151d] text-white" : "border-[#e4d1bb] bg-[#fffaf4]"}`}>{children}</button>; }
function DossierAction({ icon: Icon, label, onClick, href, danger = false }: { icon: typeof Eye; label: string; onClick: () => void; href?: string; danger?: boolean }) {
  const className = `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-bold transition hover:bg-[#f2e6d7] ${danger ? "text-[#e9151d]" : "text-[#211f1c]"}`;
  if (href) return <a href={href} onClick={onClick} className={className}><Icon size={15} />{label}</a>;
  return <button onClick={onClick} className={className}><Icon size={15} />{label}</button>;
}

function Details({ dossier, note, setNote, onChangeStatus, onChangeDocument }: { dossier: Dossier; note: string; setNote: (value: string) => void; onChangeStatus: (status: DossierStatus) => void; onChangeDocument: (index: number, status: DocumentStatus) => void }) {
  return <aside className="sticky top-3 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-4 shadow-[0_10px_30px_rgba(77,55,36,.06)]"><div className="flex items-center justify-between"><h2 className="text-xl font-extrabold">Détails du dossier</h2><button className="rounded-lg p-2 hover:bg-[#f2e6d7]"><X size={18} /></button></div><div className="mt-3 flex items-center gap-3 border-t border-[#eadbc9] pt-3"><span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ad967c] font-bold text-white">{dossier.initials}</span><div className="min-w-0 flex-1"><b>{dossier.name}</b><p className="text-xs text-[#685b51]">Projet : {dossier.project}</p></div><StatusBadge status={dossier.status} /></div><div className="mt-3 grid gap-2 text-[11px] text-[#685b51]"><span className="flex items-center gap-2"><Phone size={14} />{dossier.phone}</span><span className="flex items-center gap-2"><Mail size={14} />{dossier.email}</span><span className="flex items-center gap-2"><UserRound size={14} />Conseiller : {dossier.adviser}</span></div><div className="mt-4"><div className="flex justify-between text-xs font-bold"><span>Progression globale</span><span>{dossier.progress}%</span></div><Progress value={dossier.progress} /></div>
    <div className="mt-4 border-t border-[#eadbc9] pt-4"><div className="flex items-center justify-between"><h3 className="font-extrabold">Documents</h3><button className="flex items-center gap-1 rounded-lg border border-[#e4d1bb] px-2.5 py-2 text-[10px] font-bold"><Plus size={13} />Ajouter</button></div><div className="mt-2 divide-y divide-[#eadbc9]">{dossier.documents.map((doc, index) => <div key={doc.name} className="flex items-center gap-2 py-2"><FileText size={15} className={doc.status === "Manquant" ? "text-[#e9151d]" : "text-[#685b51]"} /><span className="min-w-0 flex-1 truncate text-[11px]">{doc.name}</span><DocumentBadge status={doc.status} />{doc.status === "Reçu" && <><Eye size={14} /><Download size={14} /></>}<select value={doc.status} onChange={(e) => onChangeDocument(index, e.target.value as DocumentStatus)} className="w-5 bg-transparent text-transparent outline-none"><option>Reçu</option><option>Manquant</option><option>En vérification</option><option>À préparer</option></select></div>)}</div></div>
    <div className="mt-4 border-t border-[#eadbc9] pt-4"><h3 className="font-extrabold">Suivi du dossier</h3><Timeline /></div><textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ajouter une note interne..." className="mt-4 h-20 w-full resize-none rounded-xl border border-[#e4d1bb] bg-white p-3 text-xs outline-none focus:border-[#e9151d]" /><div className="mt-3 grid grid-cols-2 gap-2"><select value={dossier.status} onChange={(e) => onChangeStatus(e.target.value as DossierStatus)} className="rounded-xl bg-[#e9151d] px-3 py-3 text-xs font-bold text-white outline-none"><option>Nouveau</option><option>En cours</option><option>À compléter</option><option>Presque prêt</option><option>Prêt à envoyer</option><option>Envoyé</option></select><a href={`mailto:${dossier.email}`} className="flex items-center justify-center gap-2 rounded-xl border border-[#e9151d] px-3 py-3 text-xs font-bold text-[#e9151d]"><Mail size={15} />Contacter</a></div>
  </aside>;
}

function Timeline() { return <div className="mt-3 space-y-0">{[["Demande reçue", "25 sept. 2026", true], ["Premier contact", "26 sept. 2026", true], ["Documents vérifiés", "En cours", true], ["Dossier finalisé", "À venir", false]].map(([label, date, active], index) => <div key={String(label)} className="relative flex min-h-10 items-start gap-3 text-[11px]"><span className={`relative z-10 mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 ${active ? "border-[#e9151d] bg-[#e9151d] text-white" : "border-[#d7cec5] bg-[#fffaf4]"}`}>{active && index < 2 ? <Check size={12} /> : null}</span>{index < 3 && <span className={`absolute left-[9px] top-5 h-6 w-0.5 ${active ? "bg-[#e9151d]" : "bg-[#d7cec5]"}`} />}<b className="flex-1">{label}</b><span className={date === "En cours" ? "font-bold text-[#e9151d]" : "text-[#685b51]"}>{date}</span></div>)}</div>; }

function ProjectChart() { return <article className="flex flex-col items-center gap-5 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-4 shadow-[0_10px_30px_rgba(77,55,36,.05)] sm:flex-row"><div><h2 className="text-lg font-extrabold">Répartition par projet</h2></div><div className="relative h-36 w-36 shrink-0 rounded-full" style={{ background: "conic-gradient(#e9151d 0 48%, #f4b335 48% 82%, #30261f 82% 100%)" }}><div className="absolute inset-7 flex flex-col items-center justify-center rounded-full bg-[#fffaf4]"><b className="text-xl">186</b><span className="text-xs">dossiers</span></div></div><div className="grid flex-1 gap-3 text-xs"><Legend color="#e9151d" label="Ausbildung" value="48%" count="89 dossiers" /><Legend color="#f4b335" label="Études" value="34%" count="63 dossiers" /><Legend color="#30261f" label="Visa étudiant" value="18%" count="34 dossiers" /></div></article>; }
function Legend({ color, label, value, count }: { color: string; label: string; value: string; count: string }) { return <div className="grid grid-cols-[12px_1fr_auto] items-center gap-3"><span className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} /><b>{label}</b><div><b>{value}</b><p className="text-[10px] text-[#685b51]">{count}</p></div></div>; }

function NewDossierModal({ onClose, onCreate, nextId }: { onClose: () => void; onCreate: (dossier: Dossier) => void; nextId: number }) {
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [phone, setPhone] = useState(""); const [project, setProject] = useState<Project>("Ausbildung");
  function submit() { if (!name.trim() || !email.trim()) return; const initials = name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase(); onCreate({ id: nextId, name, initials, email, phone, project, progress: 0, documentsCount: 0, adviser: "Amel Ben Salah", updated: "Aujourd’hui", status: "Nouveau", documents: baseDocuments.map((doc) => ({ ...doc, status: "Manquant" })) }); }
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#211f1c]/55 p-4 backdrop-blur-sm"><div className="w-full max-w-lg rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-6 shadow-2xl"><div className="flex items-center justify-between"><h2 className="text-2xl font-extrabold">Nouveau dossier</h2><button onClick={onClose} className="rounded-lg p-2 hover:bg-[#f2e6d7]"><X size={20} /></button></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><Input label="Nom complet" value={name} onChange={setName} /><Input label="E-mail" value={email} onChange={setEmail} /><Input label="Téléphone" value={phone} onChange={setPhone} /><label className="text-sm font-bold">Projet<select value={project} onChange={(e) => setProject(e.target.value as Project)} className="mt-2 h-11 w-full rounded-xl border border-[#e4d1bb] bg-white px-3 font-normal"><option>Ausbildung</option><option>Études</option><option>Visa étudiant</option></select></label></div><div className="mt-6 flex justify-end gap-3"><button onClick={onClose} className="rounded-xl border border-[#e4d1bb] px-5 py-3 text-sm font-bold">Annuler</button><button onClick={submit} className="flex items-center gap-2 rounded-xl bg-[#e9151d] px-5 py-3 text-sm font-bold text-white"><FilePlus2 size={17} />Créer le dossier</button></div></div></div>;
}
function Input({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) { return <label className="text-sm font-bold">{label}<input value={value} onChange={(e) => onChange(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-[#e4d1bb] bg-white px-3 font-normal outline-none focus:border-[#e9151d]" /></label>; }
