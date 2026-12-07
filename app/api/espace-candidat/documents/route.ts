import { passportPath } from "@/lib/candidate-portal";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const bucket = "consultations-docs";

function json(body: object, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function GET(request: Request) {
  const authorization = request.headers.get("authorization");
  const token = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token) return json({ error: "Connecte-toi à ton espace candidat." }, 401);

  const params = new URL(request.url).searchParams;
  const document = params.get("document");
  const includeCourses = document === null && params.get("include") === "courses";
  if (document !== null && document !== "cv" && document !== "diploma" && document !== "passport") {
    return json({ error: "Document inconnu." }, 400);
  }

  try {
    const supabase = createAdminClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return json({ error: "La session candidat est invalide." }, 401);

    const { data: status, error: statusError } = await supabase.rpc("candidate_suspension_status", {
      candidate_ids: [user.id],
    });
    if (statusError) throw statusError;
    if (status[0]?.suspended !== false) return json({ error: "Accès au dossier indisponible." }, 403);

    const { data: profile, error: profileError } = await supabase
      .from("candidate_profiles").select("consultation_id, dossier_id, preferred_projects, preferred_domain, email").eq("id", user.id).maybeSingle();
    if (profileError) throw profileError;
    if (!profile) return json({ error: "Profil candidat introuvable." }, 404);

    const [consultationResult, dossierResult, courseResult] = await Promise.all([
      profile.consultation_id && document !== "passport"
        ? supabase.from("consultations").select("cv_path, diploma_path").eq("id", profile.consultation_id).maybeSingle()
        : null,
      profile.dossier_id && (document === null || document === "passport")
        ? supabase.from("dossiers").select("passport_url, project, domain").eq("id", profile.dossier_id).maybeSingle()
        : null,
      includeCourses && profile.email
        ? supabase.from("registrations").select("id, course, level, format, status")
            .ilike("email", profile.email.replace(/[\\%_]/g, "\\$&"))
            .neq("status", "Annulée").neq("course", "")
            .order("created_at", { ascending: false })
        : null,
    ]);
    if (consultationResult?.error) throw consultationResult.error;
    if (dossierResult?.error) throw dossierResult.error;
    const consultation = consultationResult?.data;
    const passport = passportPath(dossierResult?.data?.passport_url);

    const cv = typeof consultation?.cv_path === "string" && consultation.cv_path.startsWith("cv/")
      ? consultation.cv_path : null;
    const diploma = typeof consultation?.diploma_path === "string" && consultation.diploma_path.startsWith("diploma/")
      ? consultation.diploma_path : null;

    if (!document) {
      const dossier = dossierResult?.data;
      return json({
        ...(includeCourses ? { courses: courseResult?.data ?? [], coursesUnavailable: Boolean(courseResult?.error) } : {}),
        documents: { cv: Boolean(cv), diploma: Boolean(diploma), passport: Boolean(passport) },
        preparationDossier: {
          projects: profile.preferred_projects ?? (typeof dossier?.project === "string"
            ? dossier.project.split(",").map((item: string) => item.trim()).filter(Boolean) : []),
          domain: profile.preferred_domain ?? dossier?.domain ?? null,
        },
      });
    }

    const path = document === "passport" ? passport : document === "cv" ? cv : diploma;
    if (!path) return json({ error: "Ce document n’est pas disponible." }, 404);

    const extension = path.match(/\.[a-z0-9]{1,6}$/i)?.[0] ?? "";
    const { data, error: downloadError } = await supabase.storage.from(document === "passport" ? "passports" : bucket)
      .createSignedUrl(path, 60, { download: `${document === "passport" ? "Passeport" : document === "cv" ? "CV" : "Diplome"}${extension}` });
    if (downloadError || !data?.signedUrl) {
      return json({ error: "Ce document ne peut pas être téléchargé." }, 404);
    }
    return json({ url: data.signedUrl });
  } catch (cause) {
    const code = cause && typeof cause === "object" && "code" in cause ? cause.code : undefined;
    console.error("Documents de consultation", { code });
    return json({ error: "Impossible de charger les documents de la consultation." }, 500);
  }
}
