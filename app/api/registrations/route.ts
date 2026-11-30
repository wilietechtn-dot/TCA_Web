// app/api/registrations/route.ts
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("registrations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ registrations: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const level = String(body.level ?? "").trim();
    const format = String(body.format ?? "Présentiel").trim();

    if (!fullName || !email || !phone || !level) {
      return NextResponse.json(
        { error: "Nom, e-mail, téléphone et niveau sont requis." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const formattedPhone = phone.startsWith("+") ? phone : `+216 ${phone}`;
    const dateLabel = new Date().toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const { data, error } = await supabase
      .from("registrations")
      .insert({
        candidate_name: fullName,
        email,
        phone: formattedPhone,
        course: `Allemand ${level}`,
        level,
        format: ["Présentiel", "En ligne", "Hybride"].includes(format)
          ? format
          : "Présentiel",
        city: String(body.city ?? "").trim() || "Tunis",
        availability: String(body.availability ?? "").trim() || "Matin",
        message: String(body.message ?? "").trim() || null,
        date_label: dateLabel,
        status: "En attente",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ registration: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 }
    );
  }
}