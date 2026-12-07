import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

const headers = { "Cache-Control": "private, no-store" };
const registrationFields = "id, course_id, course, status";

function json(body: object, status = 200) {
  return NextResponse.json(body, { status, headers });
}

async function loadCandidate(candidateId: unknown) {
  if (typeof candidateId !== "string" || !/^[0-9a-f-]{36}$/i.test(candidateId)) return null;
  const supabase = createAdminClient();
  const { data: profile, error } = await supabase.from("candidate_profiles")
    .select("full_name, email, phone, city").eq("id", candidateId).maybeSingle();
  if (error) throw error;
  return profile ? { supabase, profile } : null;
}

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) return json({ error: "Accès réservé à l’administration." }, 401);
  try {
    const candidate = await loadCandidate(new URL(request.url).searchParams.get("candidateId"));
    if (!candidate) return json({ error: "Candidat introuvable." }, 404);
    const { supabase, profile } = candidate;
    const [courses, registrations] = await Promise.all([
      supabase.from("courses").select("id, title, level, start_date").order("level").order("title"),
      supabase.from("registrations").select(registrationFields).eq("email", profile.email)
        .neq("status", "Annulée").order("created_at", { ascending: false }),
    ]);
    if (courses.error) throw courses.error;
    if (registrations.error) throw registrations.error;
    return json({ courses: courses.data, registrations: registrations.data });
  } catch {
    return json({ error: "Impossible de charger les affectations." }, 500);
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return json({ error: "Accès réservé à l’administration." }, 401);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return json({ error: "Format de requête invalide." }, 415);
  }
  try {
    const body = await request.json().catch(() => null);
    if (typeof body?.courseId !== "string" || typeof body?.registrationId !== "string") {
      return json({ error: "Sélectionne un cours et une inscription." }, 400);
    }
    const candidate = await loadCandidate(body.candidateId);
    if (!candidate) return json({ error: "Candidat introuvable." }, 404);
    const { supabase, profile } = candidate;
    const { data: course, error: courseError } = await supabase.from("courses")
      .select("id, title, level, formats").eq("id", body.courseId).maybeSingle();
    if (courseError) throw courseError;
    if (!course) return json({ error: "Cours introuvable." }, 404);

    const rawFormat = course.formats?.[0];
    const format = rawFormat === "En ligne" || rawFormat === "Online" ? "En ligne"
      : rawFormat === "Hybride" ? "Hybride" : "Présentiel";
    const assignment = {
      course_id: course.id,
      course: course.title || `Allemand ${course.level} — ${format}`,
      level: course.level,
      format,
      status: "Confirmée",
    };

    if (body.registrationId) {
      const expected = body.expected;
      if (!expected || (expected.course_id !== null && typeof expected.course_id !== "string")) {
        return json({ error: "Affectation de départ invalide." }, 400);
      }
      let query = supabase.from("registrations").update(assignment)
        .eq("id", body.registrationId).eq("email", profile.email).neq("status", "Annulée");
      query = expected.course_id === null ? query.is("course_id", null) : query.eq("course_id", expected.course_id);
      const { data, error } = await query.select(registrationFields).maybeSingle();
      if (error) throw error;
      if (!data) return json({ error: "L’inscription a changé. Recharge les affectations puis réessaie." }, 409);
      return json({ registration: data });
    }

    const { data: existing, error: lookupError } = await supabase.from("registrations")
      .select("id").eq("email", profile.email).neq("status", "Annulée").limit(1);
    if (lookupError) throw lookupError;
    if (existing.length) return json({ error: "Une inscription existe déjà. Recharge les affectations puis sélectionne-la." }, 409);

    const { data, error } = await supabase.from("registrations").insert({
      ...assignment,
      candidate_name: profile.full_name,
      email: profile.email,
      phone: profile.phone,
      city: profile.city || "Tunis",
      availability: "Matin",
      date_label: new Intl.DateTimeFormat("fr-TN", { dateStyle: "medium", timeZone: "Africa/Tunis" }).format(new Date()),
    }).select(registrationFields).single();
    if (error) throw error;
    return json({ registration: data }, 201);
  } catch (cause) {
    if (cause && typeof cause === "object" && "code" in cause && cause.code === "23514") {
      return json({ error: "L’inscription ne respecte pas les valeurs autorisées dans Supabase. Vérifie notamment le niveau du cours." }, 409);
    }
    return json({ error: "Impossible d’affecter le candidat au cours." }, 500);
  }
}
