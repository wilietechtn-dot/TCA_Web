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
    const body = await req.json();
    const eventId =
      typeof body.eventId === "string" || typeof body.eventId === "number"
        ? String(body.eventId).trim()
        : "";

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

    const supabase = getSupabase();
    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("id, registered")
      .eq("id", eventId)
      .maybeSingle();

    if (eventError) {
      throw eventError;
    }

    if (!event) {
      return NextResponse.json(
        { error: "Événement introuvable." },
        { status: 404 }
      );
    }

    const { data: registration, error: registrationError } = await supabase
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

    if (registrationError) {
      throw registrationError;
    }

    const nextRegistered = (Number(event.registered) || 0) + 1;
    const { error: countError } = await supabase
      .from("events")
      .update({ registered: nextRegistered })
      .eq("id", eventId);

    if (countError) {
      console.error("Échec de la mise à jour du compteur", countError.code);
    }

    return NextResponse.json(
      {
        success: true,
        registration,
        registered: countError ? event.registered : nextRegistered,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Échec de l'inscription à l'événement", error);
    return NextResponse.json(
      { error: "Impossible d'enregistrer votre inscription." },
      { status: 500 }
    );
  }
}