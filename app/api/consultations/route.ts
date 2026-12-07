import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKET_NAME = "consultations-docs";
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 Mo
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
]);
const ALLOWED_DB_LEVELS = new Set(["A1", "A2", "B1", "B2", "C1"]);

function sanitizeFileName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_");
}

function getExtension(file: File): string {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && /^[a-z0-9]{2,5}$/.test(fromName)) {
    return fromName;
  }
  const mimeMap: Record<string, string> = {
    "application/pdf": "pdf",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      "docx",
    "image/jpeg": "jpg",
    "image/png": "png",
  };
  return mimeMap[file.type] ?? "bin";
}

function normalizeDbLevel(rawLevel: string): string {
  const upper = rawLevel.trim().toUpperCase();
  if (ALLOWED_DB_LEVELS.has(upper)) {
    return upper;
  }
  return "A1";
}

async function uploadConsultationFile(
  supabase: ReturnType<typeof createAdminClient>,
  file: File,
  folder: "cv" | "diploma",
  reference: string
): Promise<string> {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(
      `Le fichier (${folder}) dépasse la taille maximale autorisée de 5 Mo.`
    );
  }

  if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error(
      `Format de fichier non autorisé pour ${folder} (${file.type}).`
    );
  }

  const ext = getExtension(file);
  const baseName =
    sanitizeFileName(file.name.replace(/\.[^/.]+$/, "")) || folder;
  const filePath = `${folder}/${reference.toLowerCase()}-${Date.now()}-${baseName}.${ext}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, buffer, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });

  if (error) {
    throw new Error(`Échec de l'upload du ${folder} : ${error.message}`);
  }

  return filePath;
}

async function attachSignedUrls(
  supabase: ReturnType<typeof createAdminClient>,
  row: Record<string, unknown>
) {
  const cvPath = typeof row.cv_path === "string" ? row.cv_path.trim() : "";
  const diplomaPath =
    typeof row.diploma_path === "string" ? row.diploma_path.trim() : "";

  let cvUrl: string | null =
    typeof row.cv_url === "string" && row.cv_url.trim()
      ? row.cv_url.trim()
      : null;
  let diplomaUrl: string | null =
    typeof row.diploma_url === "string" && row.diploma_url.trim()
      ? row.diploma_url.trim()
      : null;

  if (cvPath) {
    const { data } = await supabase.storage
      .from(BUCKET_NAME)
      .createSignedUrl(cvPath, 60 * 60); // 1 heure
    if (data?.signedUrl) {
      cvUrl = data.signedUrl;
    }
  }

  if (diplomaPath) {
    const { data } = await supabase.storage
      .from(BUCKET_NAME)
      .createSignedUrl(diplomaPath, 60 * 60); // 1 heure
    if (data?.signedUrl) {
      diplomaUrl = data.signedUrl;
    }
  }

  return {
    ...row,
    cv_url: cvUrl,
    diploma_url: diplomaUrl,
  };
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Accès réservé à l’administration." }, { status: 401 });
  }
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("consultations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const rows = Array.isArray(data) ? data : [];
    const consultations = await Promise.all(
      rows.map((row) =>
        attachSignedUrls(supabase, row as Record<string, unknown>)
      )
    );

    return NextResponse.json({ consultations });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    let candidateName = "";
    let email = "";
    let rawPhone = "";
    let rawLevel = "A1";
    let course = "";
    let message = "";
    let city = "Tunis";
    let format = "Présentiel";
    let dateLabel = "Aujourd’hui";
    let timeLabel = "À planifier";
    let cvFile: File | null = null;
    let diplomaFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      candidateName = String(
        formData.get("candidateName") ?? formData.get("fullName") ?? ""
      ).trim();
      email = String(formData.get("email") ?? "").trim();
      rawPhone = String(formData.get("phone") ?? "").trim();
      rawLevel = String(
        formData.get("level") ?? formData.get("germanLevel") ?? "A1"
      ).trim();
      course = String(formData.get("course") ?? "").trim();
      message = String(formData.get("message") ?? "").trim();
      city = String(formData.get("city") ?? "Tunis").trim() || "Tunis";
      format =
        String(formData.get("format") ?? "Présentiel").trim() || "Présentiel";
      dateLabel =
        String(formData.get("date") ?? "Aujourd’hui").trim() || "Aujourd’hui";
      timeLabel =
        String(formData.get("time") ?? "À planifier").trim() || "À planifier";

      const rawCv = formData.get("cv");
      const rawDiploma = formData.get("diploma");

      if (rawCv instanceof File && rawCv.size > 0) {
        cvFile = rawCv;
      }
      if (rawDiploma instanceof File && rawDiploma.size > 0) {
        diplomaFile = rawDiploma;
      }
    } else {
      const body = await request.json();
      candidateName = String(
        body.candidateName ?? body.fullName ?? ""
      ).trim();
      email = String(body.email ?? "").trim();
      rawPhone = String(body.phone ?? "").trim();
      rawLevel = String(body.level ?? body.germanLevel ?? "A1").trim();
      course = String(body.course ?? "").trim();
      message = String(body.message ?? "").trim();
      city = body.city ?? "Tunis";
      format = body.format ?? "Présentiel";
      dateLabel = body.date ?? "Aujourd’hui";
      timeLabel = body.time ?? "À planifier";
    }

    if (!candidateName || !email || !rawPhone) {
      return NextResponse.json(
        { error: "Nom complet, e-mail et téléphone sont obligatoires." },
        { status: 400 }
      );
    }

    const phone = rawPhone.startsWith("+") ? rawPhone : `+216 ${rawPhone}`;
    const isBeginner =
      rawLevel.toLowerCase() === "debutant" || rawLevel.toUpperCase() === "A0";
    const level = normalizeDbLevel(rawLevel);
    const resolvedCourse =
      course ||
      (isBeginner
        ? "Orientation Débutant (A0)"
        : `Orientation Allemand ${level}`);

    const supabase = createAdminClient();
    email = email.toLowerCase();
    const { data: alreadySubmitted, error: findError } = await supabase
      .from("consultations").select("id").eq("email", email).limit(1).maybeSingle();
    if (findError) throw findError;
    if (alreadySubmitted) {
      return NextResponse.json(
        { error: "Cette adresse e-mail a déjà été utilisée pour une demande de consultation." },
        { status: 409 }
      );
    }

    const reference = `CONS-${Math.floor(100 + Math.random() * 900)}`;

    const cvPath = cvFile
      ? await uploadConsultationFile(supabase, cvFile, "cv", reference)
      : null;
    const diplomaPath = diplomaFile
      ? await uploadConsultationFile(
          supabase,
          diplomaFile,
          "diploma",
          reference
        )
      : null;

    const { data, error } = await supabase
      .from("consultations")
      .insert({
        reference,
        candidate_name: candidateName,
        email,
        phone,
        city,
        course: resolvedCourse,
        level,
        format,
        date_label: dateLabel,
        time_label: timeLabel,
        message,
        status: "En attente",
        cv_path: cvPath,
        diploma_path: diplomaPath,
      })
      .select()
      .single();

    if (error) {
      const pathsToClean = [cvPath, diplomaPath].filter((p): p is string =>
        Boolean(p)
      );
      if (pathsToClean.length > 0) {
        await supabase.storage.from(BUCKET_NAME).remove(pathsToClean);
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const enriched = await attachSignedUrls(
      supabase,
      data as Record<string, unknown>
    );

    return NextResponse.json({ consultation: enriched }, { status: 201 });
  } catch (err) {
    const messageText = (err as Error).message || "Erreur serveur.";
    const statusCode =
      messageText.includes("5 Mo") || messageText.includes("Format de fichier")
        ? 400
        : 500;
    return NextResponse.json({ error: messageText }, { status: statusCode });
  }
}