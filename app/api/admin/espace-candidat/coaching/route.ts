import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Accès réservé à l’administration." }, { status: 401, headers });
  }

  const month = new URL(request.url).searchParams.get("month") ?? "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || month < "1900-01" || month > "9998-12") {
    return NextResponse.json({ error: "Mois invalide." }, { status: 400, headers });
  }

  const start = new Date(`${month}-01T00:00:00+01:00`);
  const [year, monthNumber] = month.split("-").map(Number);
  const end = new Date(Date.UTC(year, monthNumber, 1, -1));
  const pageSize = 500;

  try {
    const supabase = createAdminClient();
    const query = supabase.from("candidate_followups")
      .select("id, candidate_id, title, scheduled_at, candidate_profiles(full_name)")
      .eq("kind", "session")
      .gte("scheduled_at", start.toISOString())
      .lt("scheduled_at", end.toISOString())
      .order("scheduled_at")
      .order("id");

    const sessions = [];
    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await query.range(offset, offset + pageSize - 1);
      if (error) throw error;
      sessions.push(...data);
      if (data.length < pageSize) break;
    }

    return NextResponse.json({ sessions }, { headers });
  } catch {
    return NextResponse.json({ error: "Impossible de charger les séances de coaching." }, { status: 500, headers });
  }
}
