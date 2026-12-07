import { Ban, CheckCircle2, ShieldCheck } from "lucide-react";
import type { CandidateProfile } from "@/lib/candidate-portal";

export type ManagedCandidate = CandidateProfile & { suspended: boolean };

export const endpoint = "/api/admin/espace-candidat";
export const field = "mt-1.5 w-full rounded-xl border border-[#e4d1bb] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#bd1117] focus:ring-2 focus:ring-[#bd1117]/15";
export const card = "min-w-0 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] shadow-[0_10px_30px_rgba(77,55,36,.06)]";
export const actionButton = "inline-flex items-center justify-center gap-2 rounded-xl bg-[#df171d] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#bd1117] disabled:cursor-not-allowed disabled:opacity-50";

export async function request(path: string, options?: RequestInit) {
  const response = await fetch(path, { ...options, cache: "no-store" });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) throw new Error(body?.error || "Action impossible.");
  return body;
}

export function post(body: Record<string, string>) {
  return request(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toLocaleUpperCase("fr") || "–";
}

export function StatusBadge({ suspended }: { suspended: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${suspended ? "bg-[#fde1df] text-[#9f1118]" : "bg-[#e4f4e8] text-[#246038]"}`}>
      {suspended ? <Ban size={13} aria-hidden="true" /> : <ShieldCheck size={13} aria-hidden="true" />}
      {suspended ? "Suspendu" : "Non suspendu"}
    </span>
  );
}

export function Feedback({ error, success }: { error: string; success: string }) {
  return (
    <>
      {error && <p role="alert" className="rounded-xl border border-[#efb5b7] bg-[#fdebea] px-4 py-3 text-sm font-semibold text-[#9f1118]">{error}</p>}
      {success && (
        <p role="status" className="flex items-center gap-2 rounded-xl border border-[#cfe9d4] bg-[#e4f4e8] px-4 py-3 text-sm font-semibold text-[#246038]">
          <CheckCircle2 className="shrink-0" size={17} aria-hidden="true" />{success}
        </p>
      )}
    </>
  );
}
