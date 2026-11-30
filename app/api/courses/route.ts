// app/api/courses/route.ts
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("courses")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ courses: data ?? [] });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const supabase = createAdminClient();

    const family = body.level?.startsWith("B2")
      ? "B2"
      : body.level?.startsWith("B1")
      ? "B1"
      : "A";

    const { data, error } = await supabase
      .from("courses")
      .insert({
        level: body.level,
        title: body.title,
        price: Number(body.price) || 0,
        hours: Number(body.hours) || 36,
        students_count: Number(body.students) || 0,
        capacity: Number(body.capacity) || 20,
        start_date: body.startDate || "Prochainement",
        schedule: body.schedule || "Lun · Mer · Ven (09h00 – 12h00)",
        teacher: body.teacher || "Mme. Ben Salem",
        family,
        formats: body.formats ?? ["Présentiel", "En ligne", "Hybride"],
        image: body.image ?? null,
        status: body.status ?? "Actif",
        description: body.description ?? "",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ course: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}