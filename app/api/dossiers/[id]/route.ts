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

    if (body.documentId && body.documentStatus) {
      await supabase
        .from("dossier_documents")
        .update({ status: body.documentStatus })
        .eq("id", body.documentId);

      const { data: allDocs } = await supabase
        .from("dossier_documents")
        .select("status")
        .eq("dossier_id", id);

      if (allDocs && allDocs.length > 0) {
        const received = allDocs.filter((d) => d.status === "Reçu").length;
        const progress = Math.round((received / allDocs.length) * 100);
        await supabase
          .from("dossiers")
          .update({ progress, updated_label: "Aujourd’hui" })
          .eq("id", id);
      }
    }

    if (body.status || body.internal_note !== undefined) {
      const updates: Record<string, unknown> = { updated_label: "Aujourd’hui" };
      if (body.status) updates.status = body.status;
      if (body.internal_note !== undefined) {
        updates.internal_note = body.internal_note;
      }

      await supabase.from("dossiers").update(updates).eq("id", id);
    }

    const { data: updated, error } = await supabase
      .from("dossiers")
      .select("*, dossier_documents(*)")
      .eq("id", id)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ dossier: updated });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = createAdminClient();
    const { error } = await supabase.from("dossiers").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}