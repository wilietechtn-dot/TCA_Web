export type CandidateProfile = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  city: string;
};

export type CandidateFollowup = {
  id: string;
  kind: "session" | "note";
  title: string;
  description: string;
  scheduled_at: string | null;
};

export const candidateBucket = "candidate-documents";

export function formatCoachingDate(date: string) {
  return new Intl.DateTimeFormat("fr-TN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Tunis",
  }).format(new Date(date));
}

export const candidateDocumentLabels = { cv: "CV", diploma: "Diplôme", passport: "Passeport" } as const;
export type CandidateDocumentKind = keyof typeof candidateDocumentLabels;

export function documentLabel(name: string) {
  const label = name.split("--").slice(1).join("--") || name;
  const kind = (Object.keys(candidateDocumentLabels) as CandidateDocumentKind[])
    .find((item) => name.startsWith(`${item}-`));
  return kind ? `${candidateDocumentLabels[kind]} — ${label}` : label;
}

export function passportPath(url: unknown) {
  if (typeof url !== "string") return null;
  const path = url.split("/storage/v1/object/public/passports/")[1];
  return path && /^candidats\/[a-z0-9-]+\.(pdf|png|jpe?g)$/i.test(path) ? path : null;
}
