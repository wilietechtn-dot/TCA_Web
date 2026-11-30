import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const supabase = createAdminClient();

    const updates: Record<string, unknown> = {};
    if (body.level !== undefined) updates.level = String(body.level).trim();
    if (body.title !== undefined) updates.title = String(body.title).trim();
    if (body.price !== undefined) updates.price = Number(body.price) || 0;
    if (body.hours !== undefined) updates.hours = Number(body.hours) || 36;
    if (body.startDate !== undefined || body.start_date !== undefined) {
      updates.start_date = String(body.startDate ?? body.start_date).trim();
    }
    if (body.teacher !== undefined) {
      updates.teacher = String(body.teacher).trim();
    }
    if (body.family !== undefined) updates.family = body.family;
    if (body.format !== undefined) updates.format = String(body.format).trim();
    if (body.image !== undefined) updates.image = body.image;
    if (body.status !== undefined) updates.status = body.status;
    if (body.description !== undefined) {
      updates.description = String(body.description).trim();
    }

    const { data, error } = await supabase
      .from("courses")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ course: data });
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
    const { error } = await supabase.from("courses").delete().eq("id", id);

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