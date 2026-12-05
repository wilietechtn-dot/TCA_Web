import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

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
    if (body.status !== undefined) updates.status = body.status;
    if (body.course_id !== undefined) updates.course_id = body.course_id;
    if (body.course !== undefined) updates.course = body.course;
    if (body.level !== undefined) updates.level = body.level;
    if (body.format !== undefined) updates.format = body.format;

    let query = supabase.from("registrations").update(updates).eq("id", id);
    const expected = body.expectedAssignment;
    if (expected !== undefined) {
      if (
        !expected ||
        (expected.courseId !== null && typeof expected.courseId !== "string") ||
        (expected.courseId === null && typeof expected.course !== "string")
      ) {
        return NextResponse.json({ error: "Affectation de départ invalide." }, { status: 400 });
      }

      query = expected.courseId === null
        ? query.is("course_id", null).eq("course", expected.course)
        : query.eq("course_id", expected.courseId);
    }

    const { data, error } = await query.select().maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json(
        { error: expected ? "L’affectation a changé. Actualise la page et réessaie." : "Inscription introuvable." },
        { status: expected ? 409 : 404 }
      );
    }

    return NextResponse.json({ registration: data });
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
  try {
    const { id } = await params;
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("registrations")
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