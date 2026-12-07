import { zipEntries } from "@/lib/download-zip";
import { documentLabel, passportPath } from "@/lib/candidate-portal";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

const privateHeaders = { "Cache-Control": "private, no-store" };

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers: privateHeaders });
}

function candidateRedirect() {
  const siteUrl =
    process.env.TCA_SITE_URL?.trim() ||
    (process.env.NODE_ENV === "development" ? "http://localhost:3000" : "");
  return siteUrl ? new URL("/espace-candidat", siteUrl).href : null;
}

async function consultationFiles(supabase: ReturnType<typeof createAdminClient>, candidateId: string) {
  const { data: profile, error: profileError } = await supabase
    .from("candidate_profiles").select("consultation_id").eq("id", candidateId).maybeSingle();
  if (profileError) throw profileError;
  if (!profile?.consultation_id) return { cv: null, diploma: null };

  const { data, error: consultationError } = await supabase
    .from("consultations").select("cv_path, diploma_path").eq("id", profile.consultation_id).maybeSingle();
  if (consultationError) throw consultationError;

  return {
    cv: data?.cv_path?.startsWith("cv/") ? data.cv_path as string : null,
    diploma: data?.diploma_path?.startsWith("diploma/") ? data.diploma_path as string : null,
  };
}

async function loadPreparationDossier(supabase: ReturnType<typeof createAdminClient>, dossierId: string | null) {
  if (!dossierId) return null;
  const { data, error } = await supabase.from("dossiers")
    .select("birth_date, nationality, project, domain, passport_url").eq("id", dossierId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) return error("Accès réservé à l’administration.", 401);

  try {
    const supabase = createAdminClient();
    const params = new URL(request.url).searchParams;
    const candidateId = params.get("candidateId");
    const requestedDossierId = params.get("dossierId");
    const requestedConsultationId = params.get("consultationId");
    if (requestedDossierId || requestedConsultationId) {
      const { data, error: profileError } = await supabase.from("candidate_profiles")
        .select("id").eq(requestedDossierId ? "dossier_id" : "consultation_id", requestedDossierId ?? requestedConsultationId).maybeSingle();
      if (profileError) throw profileError;
      return NextResponse.json({ candidateId: data?.id ?? null }, { headers: privateHeaders });
    }

    if (!candidateId) {
      const { data, error: queryError } = await supabase
        .from("candidate_profiles")
        .select("id, full_name, email, phone, city")
        .order("created_at", { ascending: false });
      if (queryError) throw queryError;
      if (!data.length) return NextResponse.json({ candidates: [] }, { headers: privateHeaders });

      const { data: statuses, error: statusError } = await supabase.rpc("candidate_suspension_status", {
        candidate_ids: data.map((candidate) => candidate.id),
      });
      if (statusError) throw statusError;
      const suspension = new Map<string, boolean>(
        statuses.map((row: { candidate_id: string; suspended: boolean }) => [row.candidate_id, row.suspended])
      );
      return NextResponse.json({
        candidates: data.map((candidate) => ({ ...candidate, suspended: suspension.get(candidate.id) ?? false })),
      }, { headers: privateHeaders });
    }

    if (!/^[0-9a-f-]{36}$/i.test(candidateId)) return error("Candidat invalide.", 400);

    const { data: candidate, error: candidateError } = await supabase
      .from("candidate_profiles")
      .select("id, full_name, email, phone, city, nationality, address, birth_date, dossier_id")
      .eq("id", candidateId)
      .maybeSingle();
    if (candidateError) throw candidateError;
    if (!candidate) return error("Compte candidat introuvable.", 404);

    const { dossier_id: dossierId, ...profile } = candidate;
    const [followups, documents, status, originals, dossier] = await Promise.all([
      supabase.from("candidate_followups").select("*")
        .eq("candidate_id", candidateId).order("created_at", { ascending: false }),
      supabase.storage.from("candidate-documents").list(candidateId, { limit: 1000 }),
      supabase.rpc("candidate_suspension_status", { candidate_ids: [candidateId] }),
      consultationFiles(supabase, candidateId),
      loadPreparationDossier(supabase, dossierId),
    ]);
    if (followups.error) throw followups.error;
    if (documents.error) throw documents.error;
    if (status.error) throw status.error;
    return NextResponse.json({
      candidate: { ...profile, suspended: status.data[0]?.suspended ?? false },
      preparationDossier: dossier ? {
        birthDate: dossier.birth_date,
        nationality: dossier.nationality,
        projects: typeof dossier.project === "string" ? dossier.project.split(",").map((item: string) => item.trim()).filter(Boolean) : [],
        domain: dossier.domain,
        hasPassport: Boolean(passportPath(dossier.passport_url)),
      } : null,
      followups: followups.data,
      consultationDocuments: { cv: Boolean(originals.cv), diploma: Boolean(originals.diploma) },
      documents: documents.data.filter((item) => item.id).map((item) => item.name),
    }, { headers: privateHeaders });
  } catch (cause) {
    const code = cause && typeof cause === "object" && "code" in cause ? cause.code : undefined;
    console.error("Chargement du suivi candidat", { code });
    if (code === "PGRST202" || code === "42883") {
      return error("Statut des candidats indisponible. Applique la migration tca-suspension-candidats.sql sur le projet Supabase utilisé par le site.", 503);
    }
    return error("Impossible de charger le suivi candidat.", 500);
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return error("Accès réservé à l’administration.", 401);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return error("Format de requête invalide.", 415);
  }

  try {
    const body = await request.json().catch(() => null);
    const supabase = createAdminClient();

    if (body?.action === "invite" || body?.action === "invite-dossier") {
      const fromDossier = body.action === "invite-dossier";
      const sourceId = fromDossier ? body.dossierId : body.consultationId;
      if (typeof sourceId !== "string" || !sourceId.trim()) return error("Demande invalide.", 400);

      const sourceColumn = fromDossier ? "dossier_id" : "consultation_id";
      const { data: source, error: lookupError } = fromDossier
        ? await supabase.from("dossiers")
            .select("id, candidate_name, email, phone, nationality, address, birth_date")
            .eq("id", sourceId).maybeSingle()
        : await supabase.from("consultations")
            .select("id, status, candidate_name, email, phone, city")
            .eq("id", sourceId).maybeSingle();
      if (lookupError) throw lookupError;
      if (!source) return error("Demande introuvable.", 404);
      if ("status" in source && source.status !== "Confirmée") {
        return error("Confirme d’abord cette consultation.", 409);
      }

      const email = String(source.email ?? "").trim().toLowerCase();
      if (!email) return error("Cette demande n’a pas d’adresse e-mail.", 400);

      async function markDossierSent() {
        if (!fromDossier) return;
        const result = await supabase.from("dossiers").update({ status: "Envoyé" })
          .eq("id", sourceId).select("id").single();
        if (result.error) throw result.error;
      }

      const existing = await supabase.from("candidate_profiles").select("id, dossier_id")
        .eq("email", email).maybeSingle();
      if (existing.error) throw existing.error;
      if (existing.data) {
        if (fromDossier && existing.data.dossier_id && existing.data.dossier_id !== String(source.id)) {
          return error("Ce compte candidat est déjà lié à un autre dossier.", 409);
        }
        const linked = await supabase.from("candidate_profiles")
          .update({ [sourceColumn]: String(source.id) }).eq("id", existing.data.id).is(sourceColumn, null);
        if (linked.error) throw linked.error;
        await markDossierSent();
        return NextResponse.json({ candidateId: existing.data.id, activationLink: null }, { headers: privateHeaders });
      }

      const lookup = await supabase.rpc("find_candidate_auth_id", { candidate_email: email });
      if (lookup.error) throw lookup.error;

      let candidateId = lookup.data as string | null;
      let activationLink: string | null = null;
      if (!candidateId) {
        const redirectTo = candidateRedirect();
        if (!redirectTo) return error("TCA_SITE_URL doit être configurée sur le serveur.", 500);
        const invitation = await supabase.auth.admin.generateLink({
          type: "invite",
          email,
          options: { redirectTo },
        });
        if (invitation.error || !invitation.data.user || !invitation.data.properties?.action_link) {
          console.error("Invitation candidat refusée", invitation.error?.code);
          if (invitation.error?.code === "email_address_invalid") {
            return error("L’adresse e-mail de la demande est invalide. Elle sert d’identifiant de connexion.", 400);
          }
          return error("Impossible de générer le lien d’activation.", 502);
        }
        candidateId = invitation.data.user.id;
        activationLink = invitation.data.properties.action_link;
      }

      const submittedBirthDate = "birth_date" in source ? source.birth_date : null;
      const todayInTunis = new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Africa/Tunis", dateStyle: "short",
      }).format(new Date());
      const futureBirthDate = typeof submittedBirthDate === "string" && submittedBirthDate > todayInTunis;

      if (fromDossier && !activationLink) {
        const redirectTo = candidateRedirect();
        if (!redirectTo) return error("TCA_SITE_URL doit être configurée sur le serveur.", 500);
        const recovery = await supabase.auth.admin.generateLink({
          type: "recovery", email, options: { redirectTo },
        });
        if (recovery.error || !recovery.data.properties?.action_link) {
          return error("Impossible de générer le lien d’accès au compte.", 502);
        }
        activationLink = recovery.data.properties.action_link;
      }

      const profile = await supabase.from("candidate_profiles").upsert({
        id: candidateId,
        [sourceColumn]: String(source.id),
        email,
        full_name: source.candidate_name || "Candidat",
        phone: source.phone || "",
        city: "city" in source ? source.city || "" : "",
        ...("birth_date" in source ? {
          birth_date: futureBirthDate ? null : submittedBirthDate,
          nationality: source.nationality,
          address: source.address,
        } : {}),
      }, { onConflict: "id", ignoreDuplicates: true });
      if (profile.error) throw profile.error;
      await markDossierSent();

      return NextResponse.json({
        candidateId,
        activationLink,
        warning: futureBirthDate ? "La date de naissance du dossier est dans le futur. Renseigne la date correcte dans le profil candidat." : null,
      }, { headers: privateHeaders });
    }

    const candidateId = body?.candidateId;
    if (typeof candidateId !== "string" || !/^[0-9a-f-]{36}$/i.test(candidateId)) {
      return error("Candidat invalide.", 400);
    }

    if (body.action === "ban" || body.action === "unban") {
      const { data: profile, error: lookupError } = await supabase
        .from("candidate_profiles").select("id").eq("id", candidateId).maybeSingle();
      if (lookupError) throw lookupError;
      if (!profile) return error("Compte candidat introuvable.", 404);

      const suspended = body.action === "ban";
      const { error: changeError } = await supabase.auth.admin.updateUserById(profile.id, {
        ban_duration: suspended ? "876000h" : "none",
      });
      if (changeError) throw changeError;

      return NextResponse.json({ suspended }, { headers: privateHeaders });
    }

    if (body.action === "reset-password") {
      const redirectTo = candidateRedirect();
      if (!redirectTo) return error("TCA_SITE_URL doit être configurée sur le serveur.", 500);
      const { data: profile, error: lookupError } = await supabase
        .from("candidate_profiles").select("email").eq("id", candidateId).maybeSingle();
      if (lookupError) throw lookupError;
      if (!profile) return error("Compte candidat introuvable.", 404);
      const { data: statuses, error: statusError } = await supabase.rpc("candidate_suspension_status", {
        candidate_ids: [candidateId],
      });
      if (statusError) throw statusError;
      if (statuses[0]?.suspended) return error("Réactive d’abord le compte candidat.", 409);


      const { data, error: resetError } = await supabase.auth.admin.generateLink({
        type: "recovery",
        email: profile.email,
        options: { redirectTo },
      });
      if (resetError || !data.properties?.action_link) {
        return error("Impossible de générer le lien de réinitialisation.", 502);
      }

      return NextResponse.json({ link: data.properties.action_link }, { headers: privateHeaders });
    }

    if (body.action === "download-all") {
      const { data: profile, error: profileError } = await supabase.from("candidate_profiles")
        .select("dossier_id").eq("id", candidateId).maybeSingle();
      if (profileError) throw profileError;
      if (!profile) return error("Compte candidat introuvable.", 404);

      const [originals, dossier] = await Promise.all([
        consultationFiles(supabase, candidateId),
        loadPreparationDossier(supabase, profile.dossier_id),
      ]);
      const entries: { name: string; load: () => Promise<Uint8Array> }[] = [];
      function addDocument(bucket: string, path: string | null, name: string) {
        if (!path) return;
        entries.push({ name, load: async () => {
          const { data, error: downloadError } = await supabase.storage.from(bucket).download(path);
          if (downloadError || !data) throw new Error("Impossible de récupérer une pièce du dossier.");
          return new Uint8Array(await data.arrayBuffer());
        } });
      }

      const extension = (path: string | null) => path?.match(/\.[a-z0-9]{1,6}$/i)?.[0] ?? "";
      const passport = passportPath(dossier?.passport_url);
      addDocument("consultations-docs", originals.cv, `Consultation/CV${extension(originals.cv)}`);
      addDocument("consultations-docs", originals.diploma, `Consultation/Diplome${extension(originals.diploma)}`);
      addDocument("passports", passport, `Dossier/Passeport${extension(passport)}`);

      const pageSize = 100;
      for (let offset = 0; ; offset += pageSize) {
        const { data, error: listError } = await supabase.storage.from("candidate-documents")
          .list(candidateId, { limit: pageSize, offset, sortBy: { column: "name", order: "asc" } });
        if (listError) throw listError;
        for (const item of data) {
          if (!item.id) continue;
          const label = documentLabel(item.name).replace(/[^\p{L}\p{N} ._–-]/gu, "_").slice(-150);
          addDocument("candidate-documents", `${candidateId}/${item.name}`, `Candidat/${entries.length + 1}-${label}`);
        }
        if (data.length < pageSize) break;
      }
      if (!entries.length) return error("Aucun document à télécharger.", 404);
      if (entries.length > 65535) return error("Le dossier contient trop de fichiers pour une archive ZIP.", 422);

      const archive = zipEntries(entries);
      const stream = new ReadableStream<Uint8Array>({
        async pull(controller) {
          try {
            const next = await archive.next();
            if (next.done) controller.close();
            else controller.enqueue(next.value);
          } catch (cause) {
            controller.error(cause);
          }
        },
        async cancel() { await archive.return(undefined); },
      });

      return new Response(stream, { headers: {
        ...privateHeaders,
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="documents-candidat.zip"',
      } });
    }

    if (body.action === "dossier-passport") {
      const { data: profile, error: profileError } = await supabase.from("candidate_profiles")
        .select("dossier_id").eq("id", candidateId).maybeSingle();
      if (profileError) throw profileError;
      const dossier = await loadPreparationDossier(supabase, profile?.dossier_id ?? null);
      const path = passportPath(dossier?.passport_url);
      if (!path) return error("Passeport indisponible.", 404);
      const extension = path.slice(path.lastIndexOf("."));
      const { data, error: signingError } = await supabase.storage.from("passports")
        .createSignedUrl(path, 60, { download: `Passeport${extension}` });
      if (signingError || !data?.signedUrl) return error("Le passeport ne peut pas être téléchargé.", 404);

      return NextResponse.json({ url: data.signedUrl }, { headers: privateHeaders });
    }

    if (body.action === "consultation-document") {
      const document: unknown = body.document;
      if (document !== "cv" && document !== "diploma") return error("Document inconnu.", 400);

      const files = await consultationFiles(supabase, candidateId);
      const path = files[document];
      if (!path) return error("Ce document n’est pas disponible.", 404);

      const extension = path.match(/\.[a-z0-9]{1,6}$/i)?.[0] ?? "";
      const filename = document === "cv" ? "CV" : "Diplome";
      const { data, error: signingError } = await supabase.storage.from("consultations-docs")
        .createSignedUrl(path, 60, { download: filename + extension });
      if (signingError || !data?.signedUrl) return error("Ce document ne peut pas être téléchargé.", 404);

      return NextResponse.json({ url: data.signedUrl }, { headers: privateHeaders });
    }

    if (body.action === "document" && typeof body.name === "string" && body.name.trim() && !body.name.includes("/")) {
      const { data, error: signingError } = await supabase.storage
        .from("candidate-documents").createSignedUrl(`${candidateId}/${body.name}`, 60, {
          download: documentLabel(body.name),
        });
      if (signingError) throw signingError;
      return NextResponse.json({ url: data.signedUrl }, { headers: privateHeaders });
    }

    const kind = body.action;
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    if ((kind !== "note" && kind !== "session") || !title || title.length > 150 || description.length > 5000) {
      return error("Titre ou contenu invalide.", 400);
    }

    const scheduledAt = kind === "session" && typeof body.scheduledAt === "string"
      ? new Date(body.scheduledAt)
      : null;
    if (kind === "session" && (!scheduledAt || Number.isNaN(scheduledAt.getTime()))) {
      return error("Indique une date et une heure de séance valides.", 400);
    }

    const { data, error: insertError } = await supabase.from("candidate_followups")
      .insert({ candidate_id: candidateId, kind, title, description, scheduled_at: scheduledAt?.toISOString() ?? null })
      .select().single();
    if (insertError) throw insertError;
    return NextResponse.json({ followup: data }, { status: 201, headers: privateHeaders });
  } catch (cause) {
    const code = cause && typeof cause === "object" && "code" in cause
      ? cause.code
      : undefined;
    const constraint = cause && typeof cause === "object" && "message" in cause
      ? String(cause.message).match(/check constraint "([a-z0-9_]+)"/i)?.[1]
      : undefined;
    console.error("Mise à jour du suivi candidat", { code, constraint });
    if (code === "23514") {
      return error("Une règle de validation bloque l’enregistrement du profil candidat. Consulte le nom de la contrainte dans le terminal.", 422);
    }
    return error("Impossible de terminer l’action. Réessaie dans quelques instants.", 500);
  }
}
