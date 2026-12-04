import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const WEEKDAYS_FR = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

function computeDayLabel(payload: Record<string, unknown>): string {
  if (typeof payload.day_label === "string" && payload.day_label.trim()) {
    return payload.day_label.trim();
  }
  const day = Number(payload.day ?? 1) || 1;
  const monthAbbr = String(payload.month ?? "NOV").toUpperCase();
  const months: Record<string, number> = {
    JAN: 0,
    FÉV: 1,
    FEV: 1,
    MAR: 2,
    AVR: 3,
    MAI: 4,
    JUIN: 5,
    JUIL: 6,
    AOÛT: 7,
    AOUT: 7,
    SEP: 8,
    OCT: 9,
    NOV: 10,
    DÉC: 11,
    DEC: 11,
  };
  const m = months[monthAbbr] ?? 10;
  const yearMatch = String(payload.date ?? "").match(/\b(20\d{2})\b/);
  const year = yearMatch ? Number(yearMatch[1]) : 2026;
  const d = new Date(year, m, day);
  return WEEKDAYS_FR[d.getDay()] ?? "Sam";
}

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

export async function GET(req: NextRequest) {
  try {
    const supabase = getSupabase();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const category = searchParams.get("category");

    let query = supabase
      .from("events")
      .select("*")
      .order("id", { ascending: true });

    if (status && status !== "Tous") {
      query = query.eq("status", status);
    }

    if (category && category !== "Tous") {
      query = query.eq("category", category);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ events: data ?? [] }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erreur serveur interne.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = getSupabase();
    const contentType = req.headers.get("content-type") || "";

    let payload: Record<string, unknown> = {};

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      formData.forEach((value, key) => {
        if (typeof value === "string") {
          payload[key] = value;
        }
      });

      const file = formData.get("image");
      if (file instanceof File && file.size > 0) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const base64 = buffer.toString("base64");
        payload.image_url = `data:${file.type || "image/png"};base64,${base64}`;
      }
    } else {
      payload = await req.json();
    }

    const title = String(payload.title ?? "").trim();
    if (!title) {
      return NextResponse.json(
        { error: "Le titre de l'événement est obligatoire." },
        { status: 400 }
      );
    }

    const month = String(payload.month ?? "NOV").toUpperCase();
    const monthLabel = String(payload.month_label ?? month).toUpperCase();
    const timeStr = String(payload.time ?? payload.time_range ?? "09h00 – 12h00");
    const timeRange = String(payload.time_range ?? timeStr);
    const placeStr = String(payload.place ?? payload.location ?? "TCA – Tunis");
    const locationStr = String(payload.location ?? placeStr);

    const newEvent = {
      title,
      day: Number(payload.day ?? 1) || 1,
      day_label: computeDayLabel(payload),
      month,
      month_label: monthLabel,
      date: String(payload.date ?? ""),
      time: timeStr,
      time_range: timeRange,
      place: placeStr,
      location: locationStr,
      speaker: String(payload.speaker ?? ""),
      category: String(payload.category ?? "Atelier"),
      status: String(payload.status ?? "Publié"),
      registered: Number(payload.registered ?? 0) || 0,
      capacity: Math.max(1, Number(payload.capacity ?? 30) || 30),
      price: String(payload.price ?? "Participation gratuite"),
      color: String(payload.color ?? "red"),
      image_url:
        typeof payload.image_url === "string"
          ? payload.image_url
          : typeof payload.imageUrl === "string"
          ? payload.imageUrl
          : null,
    };

    const { data, error } = await supabase
      .from("events")
      .insert(newEvent)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ event: data }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erreur lors de la création.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}