import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error("Variables d'environnement Supabase manquantes.");
  }

  return createClient(url, key);
}

export async function POST(req: NextRequest) {
  try {
    const supabase = getSupabase();
    const body = await req.json();

    const eventId = Number(body.eventId);
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const levelOrGoal = String(body.levelOrGoal ?? "").trim();
    const notes = String(body.notes ?? "").trim();

    if (!eventId || !fullName || !email || !phone) {
      return NextResponse.json(
        { error: "Événement, nom, e-mail et téléphone sont requis." },
        { status: 400 }
      );
    }

    const { data: eventRow, error: eventErr } = await supabase
      .from("events")
      .select("id, registered, capacity")
      .eq("id", eventId)
      .single();

    if (eventErr || !eventRow) {
      return NextResponse.json(
        { error: "Événement introuvable." },
        { status: 404 }
      );
    }

    // Tente d'insérer dans event_registrations si la table existe
    let createdRegistration: { id?: number } | null = null;
    const { data: regData, error: regErr } = await supabase
      .from("event_registrations")
      .insert({
        event_id: eventId,
        full_name: fullName,
        email,
        phone,
        level_or_goal: levelOrGoal || null,
        notes: notes || null,
      })
      .select("id")
      .single();

    if (!regErr && regData) {
      createdRegistration = regData;
    }

    // Incrémente le compteur registered sur l'événement
    const nextRegistered = (Number(eventRow.registered) || 0) + 1;
    await supabase
      .from("events")
      .update({ registered: nextRegistered })
      .eq("id", eventId);

    return NextResponse.json(
      {
        success: true,
        registration: createdRegistration ?? { id: Date.now() },
        registered: nextRegistered,
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erreur lors de l'inscription.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}