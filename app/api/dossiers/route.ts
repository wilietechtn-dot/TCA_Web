import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const DEFAULT_DOCS = [
  "Coordonnées personnelles",
  "CV",
  "Diplôme",
  "Passeport",
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 Mo
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
]);

function recomputeProgress(docs: Array<{ status: string }>): number {
  if (!docs || docs.length === 0) return 0;
  const received = docs.filter((d) => d.status === "Reçu").length;
  return Math.round((received / docs.length) * 100);
}

export async function GET() {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("dossiers")
      .select("*, dossier_documents(*)")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const dossiers = (data ?? []).map((dossier) => ({
      ...dossier,
      dossier_documents: (dossier.dossier_documents ?? []).sort(
        (a: { sort_order?: number }, b: { sort_order?: number }) =>
          (a.sort_order ?? 0) - (b.sort_order ?? 0)
      ),
    }));

    return NextResponse.json({ dossiers });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = createAdminClient();
    const contentType = request.headers.get("content-type") ?? "";

    let candidateName = "";
    let birthDate: string | null = null;
    let email = "";
    let phone = "";
    let address: string | null = null;
    let nationality = "Non précisée";
    let project = "Ausbildung";
    let domain: string | null = null;
    let germanLevel: string | null = null;
    let departureDate: string | null = null;
    let motivation: string | null = null;
    let passportFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      candidateName = String(
        formData.get("fullName") ?? formData.get("name") ?? ""
      ).trim();
      birthDate = String(formData.get("birthDate") ?? "").trim() || null;
      email = String(formData.get("email") ?? "").trim();
      phone = String(formData.get("phone") ?? "").trim();
      address = String(formData.get("address") ?? "").trim() || null;
      nationality =
        String(formData.get("nationality") ?? "").trim() || "Non précisée";
      project = String(formData.get("project") ?? "Ausbildung").trim();
      domain = String(formData.get("domain") ?? "").trim() || null;
      germanLevel = String(formData.get("germanLevel") ?? "").trim() || null;
      departureDate =
        String(formData.get("departureDate") ?? "").trim() || null;
      motivation = String(formData.get("motivation") ?? "").trim() || null;

      const file = formData.get("passport");
      if (file instanceof File && file.size > 0) {
        passportFile = file;
      }
    } else {
      const body = await request.json();
      candidateName = String(body.fullName ?? body.name ?? "").trim();
      birthDate = body.birthDate ?? null;
      email = String(body.email ?? "").trim();
      phone = String(body.phone ?? "").trim();
      address = body.address ?? null;
      nationality = String(body.nationality ?? "Non précisée").trim();
      project = String(body.project ?? "Ausbildung").trim();
      domain = body.domain ?? null;
      germanLevel = body.germanLevel ?? null;
      departureDate = body.departureDate ?? null;
      motivation = body.motivation ?? null;
    }

    if (!candidateName || !email) {
      return NextResponse.json(
        { error: "Le nom complet et l’adresse e-mail sont obligatoires." },
        { status: 400 }
      );
    }

    let passportUrl: string | null = null;
    let uploadedPath: string | null = null;

    if (passportFile) {
      if (!ALLOWED_MIME_TYPES.has(passportFile.type)) {
        return NextResponse.json(
          { error: "Format non autorisé (PDF, JPG, PNG uniquement)." },
          { status: 400 }
        );
      }
      if (passportFile.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: "Le passeport dépasse la taille maximale de 10 Mo." },
          { status: 400 }
        );
      }

      const ext = passportFile.name.split(".").pop()?.toLowerCase() || "pdf";
      const filePath = `candidats/${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const buffer = Buffer.from(await passportFile.arrayBuffer());

      const { error: uploadError } = await supabase.storage
        .from("passports")
        .upload(filePath, buffer, {
          contentType: passportFile.type,
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          { error: `Erreur upload passeport : ${uploadError.message}` },
          { status: 500 }
        );
      }

      uploadedPath = filePath;
      const { data: publicData } = supabase.storage
        .from("passports")
        .getPublicUrl(filePath);
      passportUrl = publicData.publicUrl;
    }

    const docsToInsert = DEFAULT_DOCS.map((doc_name, index) => {
      let status = "Manquant";
      let file_url: string | null = null;

      if (doc_name === "Coordonnées personnelles") {
        status = "Reçu";
      } else if (doc_name === "Passeport" && passportUrl) {
        status = "Reçu";
        file_url = passportUrl;
      }

      return {
        doc_name,
        status,
        file_url,
        sort_order: index + 1,
      };
    });

    const initialProgress = recomputeProgress(docsToInsert);

    const { data: dossier, error } = await supabase
      .from("dossiers")
      .insert({
        candidate_name: candidateName,
        birth_date: birthDate,
        email,
        phone,
        address,
        nationality,
        project,
        domain,
        german_level: germanLevel,
        departure_date: departureDate,
        motivation,
        status: "À compléter",
        progress: initialProgress,
        passport_url: passportUrl,
        updated_label: "Aujourd’hui",
      })
      .select()
      .single();

    if (error) {
      if (uploadedPath) {
        await supabase.storage.from("passports").remove([uploadedPath]);
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data: docs, error: docsError } = await supabase
      .from("dossier_documents")
      .insert(
        docsToInsert.map((doc) => ({
          ...doc,
          dossier_id: dossier.id,
        }))
      )
      .select();

    if (docsError) {
      return NextResponse.json({ error: docsError.message }, { status: 500 });
    }

    return NextResponse.json(
      { dossier: { ...dossier, dossier_documents: docs ?? [] } },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}