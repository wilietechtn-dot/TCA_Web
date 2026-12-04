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

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supabase = getSupabase();

    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Événement introuvable." },
        { status: 404 }
      );
    }

    return NextResponse.json({ event: data }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erreur serveur interne.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supabase = getSupabase();
    const contentType = req.headers.get("content-type") || "";

    const updates: Record<string, unknown> = {};

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      formData.forEach((value, key) => {
        if (typeof value === "string") {
          updates[key] = value;
        }
      });

      const file = formData.get("image");
      if (file instanceof File && file.size > 0) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const base64 = buffer.toString("base64");
        updates.image_url = `data:${file.type || "image/png"};base64,${base64}`;
      }
      if ("month" in updates && typeof updates.month === "string") {
        updates.month = updates.month.toUpperCase();
        updates.month_label = String(
          updates.month_label ?? updates.month
        ).toUpperCase();
      }
      if ("time" in updates && typeof updates.time === "string") {
        updates.time_range = String(updates.time_range ?? updates.time);
      }
      if ("place" in updates && typeof updates.place === "string") {
        updates.location = String(updates.location ?? updates.place);
      } else if ("location" in updates && typeof updates.location === "string") {
        updates.place = updates.location;
      }
    } else {
      const body = await req.json();
      if ("title" in body) updates.title = String(body.title ?? "").trim();
      if ("day" in body) updates.day = Number(body.day) || 1;
      if ("month" in body) {
        const upperMonth = String(body.month ?? "NOV").toUpperCase();
        updates.month = upperMonth;
        updates.month_label = String(
          body.month_label ?? upperMonth
        ).toUpperCase();
      } else if ("month_label" in body) {
        updates.month_label = String(body.month_label ?? "NOV").toUpperCase();
      }
      if ("date" in body) updates.date = String(body.date ?? "");
      if ("time" in body || "time_range" in body) {
        const nextTime = String(
          body.time_range ?? body.time ?? updates.time ?? "09h00 – 12h00"
        );
        updates.time = String(body.time ?? nextTime);
        updates.time_range = nextTime;
      }
      if ("place" in body || "location" in body) {
        const nextPlace = String(
          body.place ?? body.location ?? updates.place ?? "TCA – Tunis"
        );
        updates.place = String(body.place ?? nextPlace);
        updates.location = String(body.location ?? nextPlace);
      }
      if ("speaker" in body) updates.speaker = String(body.speaker ?? "");
      if ("category" in body) updates.category = String(body.category ?? "Atelier");
      if ("status" in body) updates.status = String(body.status ?? "Publié");
      if ("registered" in body) updates.registered = Number(body.registered) || 0;
      if ("capacity" in body)
        updates.capacity = Math.max(1, Number(body.capacity) || 30);
      if ("price" in body) updates.price = String(body.price ?? "");
      if ("color" in body) updates.color = String(body.color ?? "red");
      if ("image_url" in body) updates.image_url = body.image_url ?? null;
      if ("imageUrl" in body) updates.image_url = body.imageUrl ?? null;
      if (
        "day" in body ||
        "month" in body ||
        "date" in body ||
        "day_label" in body
      ) {
        updates.day_label = computeDayLabel({ ...body, ...updates });
      }
    }

    const { data, error } = await supabase
      .from("events")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ event: data }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erreur lors de la mise à jour.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, context: RouteContext) {
  return PATCH(req, context);
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supabase = getSupabase();

    const { error } = await supabase.from("events").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ deleted: true, id }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erreur lors de la suppression.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}