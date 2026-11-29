import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("consultations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ consultations: data ?? [] });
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
    const candidateName = String(
      body.candidateName ?? body.fullName ?? ""
    ).trim();
    const email = String(body.email ?? "").trim();
    const rawPhone = String(body.phone ?? "").trim();

    if (!candidateName || !email || !rawPhone) {
      return NextResponse.json(
        { error: "Nom complet, e-mail et téléphone sont obligatoires." },
        { status: 400 }
      );
    }

    const phone = rawPhone.startsWith("+") ? rawPhone : `+216 ${rawPhone}`;
    const level = String(body.level ?? body.germanLevel ?? "A1").trim();
    const course =
      String(body.course ?? "").trim() ||
      (level === "debutant"
        ? "Orientation Débutant (A0)"
        : `Orientation Allemand ${level}`);

    const supabase = createAdminClient();
    const reference = `CONS-${Math.floor(100 + Math.random() * 900)}`;

    const { data, error } = await supabase
      .from("consultations")
      .insert({
        reference,
        candidate_name: candidateName,
        email,
        phone,
        city: body.city ?? "Tunis",
        course,
        level,
        format: body.format ?? "Présentiel",
        date_label: body.date ?? "Aujourd’hui",
        time_label: body.time ?? "À planifier",
        message: String(body.message ?? "").trim(),
        status: "En attente",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ consultation: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 }
    );
  }
}