"use client";

import { useMemo, useState } from "react";
import {
  ENGRAVING_MAX,
  MAX_AMOUNT_CENTS,
  MAX_TREES,
  MIN_AMOUNT_CENTS,
  PROJECTS,
  formatEuros,
  getProject,
  unitLabel,
  type ProjectSlug,
} from "@/lib/projects";
import { ProjectIcon, TreeGlyph } from "./illustrations";

type Props = {
  initialProject?: string;
  cancelled?: boolean;
};

export function DonationForm({ initialProject, cancelled }: Props) {
  const [slug, setSlug] = useState<ProjectSlug>(getProject(initialProject)?.slug ?? "arbres");
  const project = getProject(slug)!;

  const [quantity, setQuantity] = useState(1);
  const [amountCents, setAmountCents] = useState<number>(5000);
  const [customAmount, setCustomAmount] = useState("");
  const [engraving, setEngraving] = useState("");
  const [donorName, setDonorName] = useState("");
  const [message, setMessage] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalCents = useMemo(() => {
    if (project.unit) return quantity * project.unit.priceCents;
    if (customAmount) {
      const n = Math.round(Number(customAmount.replace(",", ".")) * 100);
      return Number.isFinite(n) ? n : 0;
    }
    return amountCents;
  }, [project, quantity, amountCents, customAmount]);

  const amountValid = totalCents >= MIN_AMOUNT_CENTS && totalCents <= MAX_AMOUNT_CENTS;

  function selectProject(next: ProjectSlug) {
    setSlug(next);
    setError(null);
    const p = getProject(next)!;
    if (p.presetsCents && !p.presetsCents.includes(amountCents)) setAmountCents(p.presetsCents[1] ?? p.presetsCents[0]);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!amountValid) {
      setError(`Le montant doit être compris entre ${formatEuros(MIN_AMOUNT_CENTS)} et ${formatEuros(MAX_AMOUNT_CENTS)}.`);
      return;
    }
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project: slug,
          quantity: project.unit ? quantity : undefined,
          amountCents: project.unit ? undefined : totalCents,
          engraving: project.engraving && engraving.trim() ? engraving : undefined,
          donorName: donorName.trim() || undefined,
          message: message.trim() || undefined,
          isPublic,
        }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Une erreur est survenue.");
      window.location.assign(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-10 lg:grid-cols-[1.35fr_1fr]">
      <div className="space-y-10">
        {cancelled ? (
          <p className="rounded-2xl bg-sand px-5 py-4 text-sm text-forest">
            Paiement annulé : rien n&apos;a été prélevé. Vous pouvez reprendre votre don ci-dessous.
          </p>
        ) : null}

        {/* 1. Projet */}
        <fieldset>
          <legend className="font-display text-2xl font-semibold text-forest">1. Le projet</legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {PROJECTS.map((p) => {
              const active = p.slug === slug;
              return (
                <label
                  key={p.slug}
                  className={`accent-${p.accent} relative flex cursor-pointer gap-3 rounded-2xl border p-4 transition ${
                    active ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-line bg-white hover:border-forest/30"
                  }`}
                >
                  <input
                    type="radio"
                    name="project"
                    value={p.slug}
                    checked={active}
                    onChange={() => selectProject(p.slug)}
                    className="sr-only"
                  />
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white"
                    style={{ color: "var(--accent)" }}
                  >
                    <ProjectIcon slug={p.slug} className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-semibold text-forest">{p.title}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-muted">
                      {p.unit ? `${formatEuros(p.unit.priceCents)} par ${p.unit.singular}` : "Montant libre"}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted">{project.description}</p>
          {project.impact ? <p className="mt-2 text-sm font-medium text-forest">{project.impact}</p> : null}
        </fieldset>

        {/* 2. Montant */}
        <fieldset>
          <legend className="font-display text-2xl font-semibold text-forest">
            2. {project.unit ? "Le nombre d'arbres" : "Le montant"}
          </legend>
          {project.unit ? (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {project.unit.presets.map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => setQuantity(n)}
                  aria-pressed={quantity === n}
                  className={`rounded-full border px-5 py-2.5 font-semibold transition ${
                    quantity === n ? "border-forest bg-forest text-paper" : "border-line bg-white text-forest hover:border-forest/40"
                  }`}
                >
                  {unitLabel(project, n)}
                </button>
              ))}
              <label className="flex items-center gap-2 text-sm text-muted">
                ou
                <input
                  type="number"
                  min={1}
                  max={MAX_TREES}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(MAX_TREES, Number(e.target.value) || 1)))}
                  className="w-20 rounded-xl border border-line bg-white px-3 py-2 text-forest"
                  aria-label="Nombre d'arbres"
                />
              </label>
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {project.presetsCents!.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => {
                    setAmountCents(c);
                    setCustomAmount("");
                  }}
                  aria-pressed={!customAmount && amountCents === c}
                  className={`rounded-full border px-5 py-2.5 font-semibold transition ${
                    !customAmount && amountCents === c
                      ? "border-forest bg-forest text-paper"
                      : "border-line bg-white text-forest hover:border-forest/40"
                  }`}
                >
                  {formatEuros(c)}
                </button>
              ))}
              <label className="flex items-center gap-2 text-sm text-muted">
                autre
                <span className="relative">
                  <input
                    inputMode="decimal"
                    placeholder="Montant"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value.replace(/[^\d.,]/g, ""))}
                    className="w-28 rounded-xl border border-line bg-white py-2 pl-3 pr-7 text-forest"
                    aria-label="Autre montant en euros"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-forest">€</span>
                </span>
              </label>
            </div>
          )}
        </fieldset>

        {/* 3. Gravure */}
        {project.engraving ? (
          <fieldset>
            <legend className="font-display text-2xl font-semibold text-forest">3. Le texte gravé</legend>
            <p className="mt-2 text-sm text-muted">
              Un prénom, un nom, une date ou un mot. {quantity > 1 ? `Le même texte sera gravé sur vos ${quantity} arbres.` : ""}
            </p>
            <div className="mt-4 flex items-center gap-3">
              <input
                value={engraving}
                maxLength={ENGRAVING_MAX}
                onChange={(e) => setEngraving(e.target.value)}
                placeholder="Ex. Pour Lina, 2026"
                className="w-full rounded-xl border border-line bg-white px-4 py-3 text-forest"
                aria-describedby="engraving-count"
              />
              <span id="engraving-count" className="w-14 shrink-0 text-right text-sm text-muted">
                {engraving.length}/{ENGRAVING_MAX}
              </span>
            </div>
          </fieldset>
        ) : null}

        {/* 4. Donateur */}
        <fieldset>
          <legend className="font-display text-2xl font-semibold text-forest">
            {project.engraving ? "4." : "3."} Vous
          </legend>
          <div className="mt-4 grid gap-4">
            <label className="grid gap-1.5 text-sm font-medium text-forest">
              Votre nom (facultatif)
              <input
                value={donorName}
                maxLength={60}
                onChange={(e) => setDonorName(e.target.value)}
                className="rounded-xl border border-line bg-white px-4 py-3 font-normal"
                autoComplete="name"
              />
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-forest">
              Un message pour la fondation (facultatif)
              <textarea
                value={message}
                maxLength={280}
                rows={3}
                onChange={(e) => setMessage(e.target.value)}
                className="rounded-xl border border-line bg-white px-4 py-3 font-normal"
              />
            </label>
            <label className="flex items-start gap-3 text-sm text-muted">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--color-forest)]"
              />
              Afficher mon nom dans la forêt des donateurs. Décoché, seul le texte gravé apparaît.
            </label>
            <p className="text-xs text-muted">
              Votre adresse e-mail est demandée à l&apos;étape du paiement, pour le reçu.
            </p>
          </div>
        </fieldset>
      </div>

      {/* Récapitulatif */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className={`accent-${project.accent} overflow-hidden rounded-3xl border border-line bg-white shadow-sm`}>
          <div className="flex items-end justify-center gap-2 px-6 pt-8" style={{ background: "var(--accent-soft)" }}>
            {project.unit ? (
              <div className="relative flex flex-col items-center">
                <TreeGlyph className="h-36 w-28" hue={2} />
                <span className="font-display absolute top-[62%] w-max max-w-[10rem] -translate-y-1/2 rounded bg-[#f4e4c8] px-2 py-1 text-center text-sm font-semibold leading-tight text-[#5a3d22] shadow ring-1 ring-[#c9a978]">
                  {engraving.trim() || "Votre texte"}
                </span>
              </div>
            ) : (
              <span className="mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-white" style={{ color: "var(--accent)" }}>
                <ProjectIcon slug={project.slug} className="h-12 w-12" />
              </span>
            )}
          </div>
          <div className="p-6">
            <p className="text-sm text-muted">{project.title}</p>
            {project.unit ? <p className="font-semibold text-forest">{unitLabel(project, quantity)}</p> : null}
            <p className="font-display mt-2 text-4xl font-semibold text-forest">
              {formatEuros(Math.max(totalCents, 0))}
            </p>
            {!amountValid ? (
              <p className="mt-1 text-xs text-muted">
                Entre {formatEuros(MIN_AMOUNT_CENTS)} et {formatEuros(MAX_AMOUNT_CENTS)}.
              </p>
            ) : null}
            {error ? (
              <p role="alert" className="mt-4 rounded-xl bg-rose/10 px-4 py-3 text-sm text-rose">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={pending || !amountValid}
              className="mt-5 w-full rounded-full bg-forest px-6 py-3.5 font-semibold text-paper shadow-sm transition hover:bg-forest-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? "Redirection vers le paiement…" : `Donner ${amountValid ? formatEuros(totalCents) : ""}`}
            </button>
            <p className="mt-3 text-center text-xs text-muted">Paiement sécurisé par Stripe</p>
          </div>
        </div>
      </aside>
    </form>
  );
}
