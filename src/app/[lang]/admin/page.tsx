import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { getSupabase, type DonationRow } from "@/lib/supabase";
import { formatEuros, type ProjectSlug } from "@/lib/projects";
import { fr } from "@/i18n/fr";
import { toggleEngraved, toggleHidden } from "./actions";

export const metadata: Metadata = {
  title: "Espace fondation",
  robots: { index: false, follow: false },
};

const dtf = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" });

export default function AdminPage({ searchParams }: PageProps<"/[lang]/admin">) {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-10 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-forest">Espace fondation</h1>
          <p className="mt-2 text-muted">Dons reçus et arbres à graver.</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- téléchargement CSV (Route Handler), pas une page */}
        <a
          href="/admin/export"
          className="rounded-full border border-forest/25 px-5 py-2.5 text-sm font-semibold text-forest hover:bg-sand"
        >
          Exporter en CSV
        </a>
      </div>
      <Suspense fallback={<p className="mt-8 text-muted">Chargement…</p>}>
        <AdminContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const VIEWS = {
  graver: "À graver",
  payes: "Tous les dons payés",
  tous: "Tous (y compris en attente)",
} as const;

async function AdminContent({ searchParams }: { searchParams: PageProps<"/[lang]/admin">["searchParams"] }) {
  await connection();
  const params = await searchParams;
  const view = (typeof params.vue === "string" && params.vue in VIEWS ? params.vue : "graver") as keyof typeof VIEWS;

  const supabase = getSupabase();
  if (!supabase) {
    return (
      <p className="mt-8 rounded-2xl bg-sand px-5 py-4 text-forest">
        Supabase n&apos;est pas configuré : ajoutez SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY (voir le README).
      </p>
    );
  }

  let query = supabase.from("donations").select("*").order("created_at", { ascending: false }).limit(500);
  if (view === "graver") query = query.eq("status", "paid").eq("project", "arbres").is("engraved_at", null);
  if (view === "payes") query = query.eq("status", "paid");
  const { data, error } = await query.returns<DonationRow[]>();

  if (error) return <p className="mt-8 text-rose">Erreur : {error.message}</p>;
  const rows = data ?? [];
  const total = rows.filter((r) => r.status === "paid").reduce((s, r) => s + r.amount_cents, 0);
  const trees = rows.filter((r) => r.status === "paid" && r.project === "arbres").reduce((s, r) => s + r.quantity, 0);

  return (
    <>
      <nav className="mt-8 flex flex-wrap gap-2 text-sm">
        {Object.entries(VIEWS).map(([key, label]) => (
          <a
            key={key}
            href={`?vue=${key}`}
            className={`rounded-full px-4 py-2 font-medium ${key === view ? "bg-forest text-paper" : "bg-sand text-forest"}`}
          >
            {label}
          </a>
        ))}
      </nav>

      <p className="mt-6 text-sm text-muted">
        {rows.length} ligne(s) · {formatEuros(total)} payés · {trees} arbre(s)
      </p>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead className="bg-sand/70 text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Projet</th>
              <th className="px-4 py-3">Montant</th>
              <th className="px-4 py-3">Gravure</th>
              <th className="px-4 py-3">Donateur</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-muted">
                  Rien à afficher.
                </td>
              </tr>
            ) : null}
            {rows.map((r) => (
              <tr key={r.id} className={`border-t border-line align-top ${r.hidden ? "opacity-50" : ""}`}>
                <td className="whitespace-nowrap px-4 py-3">{dtf.format(new Date(r.paid_at ?? r.created_at))}</td>
                <td className="px-4 py-3">
                  {fr.projects[r.project as ProjectSlug]?.title ?? r.project}
                  {r.project === "arbres" ? <span className="block text-xs text-muted">{r.quantity} arbre(s)</span> : null}
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-medium">{formatEuros(r.amount_cents)}</td>
                <td className="px-4 py-3 font-semibold text-forest">{r.engraving ?? ""}</td>
                <td className="px-4 py-3">
                  {r.donor_name ?? <span className="text-muted">anonyme</span>}
                  {r.donor_email ? <span className="block text-xs text-muted">{r.donor_email}</span> : null}
                  {r.message ? <span className="mt-1 block max-w-xs text-xs italic text-muted">« {r.message} »</span> : null}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={r.status} />
                  {r.engraved_at ? <span className="mt-1 block text-xs text-leaf">gravé</span> : null}
                </td>
                <td className="space-y-1.5 px-4 py-3">
                  {r.status === "paid" && r.project === "arbres" ? (
                    <form action={toggleEngraved}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="done" value={r.engraved_at ? "0" : "1"} />
                      <button className="rounded-full bg-leaf px-3 py-1 text-xs font-semibold text-paper">
                        {r.engraved_at ? "Annuler « gravé »" : "Marquer gravé"}
                      </button>
                    </form>
                  ) : null}
                  {r.status === "paid" ? (
                    <form action={toggleHidden}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="hidden" value={r.hidden ? "0" : "1"} />
                      <button className="rounded-full border border-line px-3 py-1 text-xs font-semibold text-forest">
                        {r.hidden ? "Afficher sur le site" : "Masquer du site"}
                      </button>
                    </form>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function StatusBadge({ status }: { status: DonationRow["status"] }) {
  const map = {
    paid: ["payé", "bg-leaf/15 text-leaf"],
    pending: ["en attente", "bg-sun/20 text-forest"],
    failed: ["échoué", "bg-rose/15 text-rose"],
    refunded: ["remboursé", "bg-line text-muted"],
  } as const;
  const [label, cls] = map[status];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}>{label}</span>;
}
