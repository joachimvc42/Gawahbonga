"use server";

import { headers } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdminAuthorization } from "@/lib/admin-auth";
import { getSupabase } from "@/lib/supabase";
import { DONATIONS_TAG } from "@/lib/donations";

async function requireAdmin() {
  const h = await headers();
  if (!isAdminAuthorization(h.get("authorization"))) throw new Error("Non autorisé");
  const supabase = getSupabase();
  if (!supabase) throw new Error("Supabase non configuré");
  return supabase;
}

const UUID = /^[0-9a-f-]{36}$/i;

export async function toggleEngraved(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const done = formData.get("done") === "1";
  if (!UUID.test(id)) return;
  const supabase = await requireAdmin();
  await supabase
    .from("donations")
    .update({ engraved_at: done ? new Date().toISOString() : null })
    .eq("id", id);
  revalidatePath("/[lang]/admin", "page");
}

export async function toggleHidden(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const hidden = formData.get("hidden") === "1";
  if (!UUID.test(id)) return;
  const supabase = await requireAdmin();
  await supabase.from("donations").update({ hidden }).eq("id", id);
  revalidateTag(DONATIONS_TAG, "max");
  revalidatePath("/[lang]/admin", "page");
}
