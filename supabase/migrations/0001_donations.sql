-- Table des dons Gawahbonga.
-- À exécuter dans Supabase : SQL Editor > New query > coller > Run.

create extension if not exists pgcrypto;

create table if not exists public.donations (
  id                    uuid primary key default gen_random_uuid(),
  created_at            timestamptz not null default now(),
  project               text not null check (project in ('arbres', 'enseignants', 'ecole', 'filles', 'aquaponie', 'general')),
  quantity              integer not null default 1 check (quantity between 1 and 500),
  amount_cents          integer not null check (amount_cents > 0),
  currency              text not null default 'eur',
  donor_name            text check (char_length(donor_name) <= 60),
  donor_email           text,
  engraving             text check (char_length(engraving) <= 30),
  message               text check (char_length(message) <= 280),
  is_public             boolean not null default true,
  status                text not null default 'pending'
                          check (status in ('pending', 'paid', 'failed', 'refunded')),
  stripe_session_id     text unique,
  stripe_payment_intent text,
  paid_at               timestamptz,
  engraved_at           timestamptz,
  hidden                boolean not null default false
);

create index if not exists donations_status_project_idx on public.donations (status, project);
create index if not exists donations_paid_at_idx on public.donations (paid_at desc);
create index if not exists donations_payment_intent_idx on public.donations (stripe_payment_intent);

-- Sécurité : RLS activée sans aucune policy.
-- Les clés « anon » et « authenticated » n'ont donc aucun accès.
-- Seul le serveur Next.js, avec la clé service_role, lit et écrit.
alter table public.donations enable row level security;
