import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const DEFAULT_DOCS = [
  "Coordonnées personnelles",
  "CV",
  "Diplôme du baccalauréat",
  "Diplôme universitaire",
  "Relevés de notes",
  "Certificat d’allemand",
  "Lettre de motivation",
];

export async function GET() {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("dossiers")
      .select("*, dossier_documents(*)")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ dossiers: data ?? [] });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const supabase = createAdminClient();

    const { data: dossier, error } = await supabase
      .from("dossiers")
      .insert({
        candidate_name: body.name,
        email: body.email,
        phone: body.phone ?? "",
        project: body.project ?? "Ausbildung",
        adviser: body.adviser ?? "Amel Ben Salah",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data: docs } = await supabase
      .from("dossier_documents")
      .insert(
        DEFAULT_DOCS.map((doc_name, index) => ({
          dossier_id: dossier.id,
          doc_name,
          status: "Manquant",
          sort_order: index + 1,
        }))
      )
      .select();

    return NextResponse.json(
      { dossier: { ...dossier, dossier_documents: docs ?? [] } },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}