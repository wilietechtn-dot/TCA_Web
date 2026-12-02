import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 Mo
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
]);

function extractStoragePath(publicUrl: string | null): string | null {
  if (!publicUrl) return null;
  const marker = "/storage/v1/object/public/passports/";
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length));
}

async function syncDossierProgress(
  supabase: ReturnType<typeof createAdminClient>,
  dossierId: string
) {
  const { data: allDocs } = await supabase
    .from("dossier_documents")
    .select("status")
    .eq("dossier_id", dossierId);

  if (allDocs && allDocs.length > 0) {
    const received = allDocs.filter((d) => d.status === "Reçu").length;
    const progress = Math.round((received / allDocs.length) * 100);
    await supabase
      .from("dossiers")
      .update({ progress, updated_label: "Aujourd’hui" })
      .eq("id", dossierId);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const dossierId = String(id).trim();
    const supabase = createAdminClient();
    const contentType = request.headers.get("content-type") ?? "";

    // Cas 1 : Ajout / remplacement ou suppression du passeport via FormData
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const removePassport = formData.get("removePassport") === "true";
      const file = formData.get("passport");

      const { data: existing } = await supabase
        .from("dossiers")
        .select("passport_url")
        .eq("id", dossierId)
        .single();

      const oldPath = extractStoragePath(existing?.passport_url ?? null);

      if (removePassport) {
        if (oldPath) {
          await supabase.storage.from("passports").remove([oldPath]);
        }

        await supabase
          .from("dossier_documents")
          .update({ status: "Manquant", file_url: null })
          .eq("dossier_id", dossierId)
          .eq("doc_name", "Passeport");

        await supabase
          .from("dossiers")
          .update({ passport_url: null, updated_label: "Aujourd’hui" })
          .eq("id", dossierId);

        await syncDossierProgress(supabase, dossierId);
      } else if (file instanceof File && file.size > 0) {
        if (!ALLOWED_MIME_TYPES.has(file.type)) {
          return NextResponse.json(
            { error: "Format non autorisé (PDF, JPG, PNG uniquement)." },
            { status: 400 }
          );
        }
        if (file.size > MAX_FILE_SIZE) {
          return NextResponse.json(
            { error: "Le passeport dépasse la taille maximale de 10 Mo." },
            { status: 400 }
          );
        }

        if (oldPath) {
          await supabase.storage.from("passports").remove([oldPath]);
        }

        const ext = file.name.split(".").pop()?.toLowerCase() || "pdf";
        const newPath = `candidats/${dossierId}-${Date.now()}.${ext}`;
        const buffer = Buffer.from(await file.arrayBuffer());

        const { error: uploadError } = await supabase.storage
          .from("passports")
          .upload(newPath, buffer, {
            contentType: file.type,
            upsert: false,
          });

        if (uploadError) {
          return NextResponse.json(
            { error: uploadError.message },
            { status: 500 }
          );
        }

        const { data: publicData } = supabase.storage
          .from("passports")
          .getPublicUrl(newPath);
        const passportUrl = publicData.publicUrl;

        await supabase
          .from("dossier_documents")
          .update({ status: "Reçu", file_url: passportUrl })
          .eq("dossier_id", dossierId)
          .eq("doc_name", "Passeport");

        await supabase
          .from("dossiers")
          .update({ passport_url: passportUrl, updated_label: "Aujourd’hui" })
          .eq("id", dossierId);

        await syncDossierProgress(supabase, dossierId);
      }
    } else {
      // Cas 2 : Mise à jour JSON (statut document, statut dossier, note interne, suppression passeport)
      const body = await request.json();

      if (body.removePassport === true) {
        const { data: existing } = await supabase
          .from("dossiers")
          .select("passport_url")
          .eq("id", dossierId)
          .single();

        const oldPath = extractStoragePath(existing?.passport_url ?? null);
        if (oldPath) {
          await supabase.storage.from("passports").remove([oldPath]);
        }

        await supabase
          .from("dossier_documents")
          .update({ status: "Manquant", file_url: null })
          .eq("dossier_id", dossierId)
          .eq("doc_name", "Passeport");

        await supabase
          .from("dossiers")
          .update({ passport_url: null, updated_label: "Aujourd’hui" })
          .eq("id", dossierId);

        await syncDossierProgress(supabase, dossierId);
      }

      if (body.documentId && body.documentStatus) {
        await supabase
          .from("dossier_documents")
          .update({ status: body.documentStatus })
          .eq("id", body.documentId);

        await syncDossierProgress(supabase, dossierId);
      }

      if (
        body.status === "Envoyé" ||
        body.status === "À compléter" ||
        body.internal_note !== undefined
      ) {
        const updates: Record<string, unknown> = {
          updated_label: "Aujourd’hui",
        };
        if (body.status === "Envoyé" || body.status === "À compléter") {
          updates.status = body.status;
        }
        if (body.internal_note !== undefined) {
          updates.internal_note = body.internal_note;
        }

        await supabase.from("dossiers").update(updates).eq("id", dossierId);
      }
    }

    const { data: updated, error } = await supabase
      .from("dossiers")
      .select("*, dossier_documents(*)")
      .eq("id", dossierId)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      dossier: {
        ...updated,
        dossier_documents: (updated.dossier_documents ?? []).sort(
          (a: { sort_order?: number }, b: { sort_order?: number }) =>
            (a.sort_order ?? 0) - (b.sort_order ?? 0)
        ),
      },
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const dossierId = String(id).trim();
    const supabase = createAdminClient();

    const { data: existing } = await supabase
      .from("dossiers")
      .select("passport_url")
      .eq("id", dossierId)
      .single();

    const oldPath = extractStoragePath(existing?.passport_url ?? null);
    if (oldPath) {
      await supabase.storage.from("passports").remove([oldPath]);
    }

    const { error } = await supabase
      .from("dossiers")
      .delete()
      .eq("id", dossierId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}