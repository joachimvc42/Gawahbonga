import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthorization } from "@/lib/admin-auth";
import { getSupabase, type DonationRow } from "@/lib/supabase";

const COLUMNS: (keyof DonationRow)[] = [
  "paid_at",
  "project",
  "quantity",
  "amount_cents",
  "engraving",
  "donor_name",
  "donor_email",
  "message",
  "is_public",
  "engraved_at",
  "hidden",
  "id",
];

function csvCell(value: unknown) {
  if (value === null || value === undefined) return "";
  let s = String(value);
  // Neutralise les formules quand le fichier est ouvert dans un tableur.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// Export des dons payés, ouvrable dans Excel ou Google Sheets.
export async function GET(request: NextRequest) {
  if (!isAdminAuthorization(request.headers.get("authorization"))) {
    return new NextResponse("Non autorisé", { status: 401 });
  }
  const supabase = getSupabase();
  if (!supabase) return new NextResponse("Supabase non configuré", { status: 501 });

  const { data, error } = await supabase
    .from("donations")
    .select(COLUMNS.join(","))
    .eq("status", "paid")
    .order("paid_at", { ascending: true })
    .returns<DonationRow[]>();
  if (error) return new NextResponse(error.message, { status: 500 });

  const lines = [COLUMNS.join(";"), ...(data ?? []).map((r) => COLUMNS.map((c) => csvCell(r[c])).join(";"))];
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse("﻿" + lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dons-gawahbonga-${date}.csv"`,
    },
  });
}
