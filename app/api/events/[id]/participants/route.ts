import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(
  request: Request,
  { params }: RouteContext
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Accès réservé à l’administration." }, { status: 401 });
  }

  const { id } = await params;
  const offset = Number(new URL(request.url).searchParams.get("offset") ?? "0");
  if (!id.trim() || !Number.isSafeInteger(offset) || offset < 0 || offset > 2_000_000_000) {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const pageSize = 50;

  try {
    const { data, error } = await createAdminClient()
      .from("event_registrations")
      .select("id, full_name, email, phone, created_at, confirmed_at")
      .eq("event_id", id)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + pageSize);

    if (error) throw error;

    return NextResponse.json(
      {
        participants: data.slice(0, pageSize),
        nextOffset: data.length > pageSize ? offset + pageSize : null,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Impossible de charger les participants", error);
    return NextResponse.json(
      { error: "Impossible de charger la liste des participants." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Accès réservé à l’administration." }, { status: 401 });
  }

  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return NextResponse.json({ error: "Format de requête invalide." }, { status: 415 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const participantId = body?.participantId;
  const action = body?.action;
  if (
    (typeof participantId !== "string" && typeof participantId !== "number") ||
    !String(participantId).trim() ||
    (action !== "confirm" && action !== "reject")
  ) {
    return NextResponse.json({ error: "Action ou participant invalide." }, { status: 400 });
  }

  const notFound = () =>
    NextResponse.json({ error: "Inscription introuvable pour cet événement." }, { status: 404 });

  try {
    const supabase = createAdminClient();
    if (action === "reject") {
      const { data: registered, error } = await supabase.rpc("reject_event_registration", {
        p_event_id: id,
        p_registration_id: String(participantId),
      });

      if (error) throw error;
      if (registered === null) return notFound();
      return NextResponse.json({ registered });
    }

    const { data, error } = await supabase
      .from("event_registrations")
      .update({ confirmed_at: new Date().toISOString() })
      .eq("event_id", id)
      .eq("id", participantId)
      .select("confirmed_at")
      .maybeSingle();

    if (error) throw error;
    if (!data) return notFound();
    return NextResponse.json({ confirmedAt: data.confirmed_at });
  } catch (error) {
    console.error("Impossible de modifier le statut de l’inscription", error);
    return NextResponse.json({ error: "Impossible de modifier l’inscription." }, { status: 500 });
  }
}
