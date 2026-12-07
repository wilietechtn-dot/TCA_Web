import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKET_NAME = "consultations-docs";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Accès réservé à l’administration." }, { status: 401 });
  }
  try {
    const { id } = await params;
    const body = await request.json();
    const supabase = createAdminClient();

    const updates: Record<string, unknown> = {};

    if (typeof body.status === "string" && body.status.trim()) {
      updates.status = body.status.trim();
    }
    if (typeof body.date === "string" || typeof body.date_label === "string") {
      updates.date_label = String(body.date_label ?? body.date).trim();
    }
    if (typeof body.time === "string" || typeof body.time_label === "string") {
      updates.time_label = String(body.time_label ?? body.time).trim();
    }
    if (typeof body.desired_date === "string") {
      updates.desired_date = body.desired_date.trim();
    }
    if (typeof body.desired_time === "string") {
      updates.desired_time = body.desired_time.trim();
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "Aucune donnée à mettre à jour." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("consultations")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ consultation: data });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Accès réservé à l’administration." }, { status: 401 });
  }
  try {
    const { id } = await params;
    const supabase = createAdminClient();

    const { data: existing } = await supabase
      .from("consultations")
      .select("cv_path, diploma_path")
      .eq("id", id)
      .single();

    const filePaths = [existing?.cv_path, existing?.diploma_path].filter(
      (p): p is string => typeof p === "string" && p.trim().length > 0
    );

    if (filePaths.length > 0) {
      await supabase.storage.from(BUCKET_NAME).remove(filePaths);
    }

    const { error } = await supabase
      .from("consultations")
      .delete()
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 }
    );
  }
}