# Gawah Bonga Foundation, site de dons

Site de dons pour la [Gawah Bonga Foundation](https://www.gawahbongafoundation.org/),
à Dusun Bongak, Desa Tumpak (Lombok Tengah, Indonésie).
Le donateur choisit un projet : adopter un arbre (10 €, avec un nom ou un mot gravé),
la bibliothèque de l'école de la fondation (en construction), soutenir un enseignant,
l'éducation des jeunes filles, l'aquaponie (projet le plus récent), ou « là où c'est le plus utile ».

Le site existe en français (`/fr`) et en anglais (`/en`).

Stack : Next.js 16 (App Router) sur Vercel, Supabase pour la base, Stripe Checkout pour le paiement.

## Pages

| URL | Rôle |
|---|---|
| `/fr`, `/en` | Accueil : chiffres de la fondation, projets, aperçu de la forêt |
| `/fr/donner?projet=arbres` | Formulaire de don (projet, montant, gravure) |
| `/fr/merci` | Remerciement après paiement |
| `/fr/foret` | Forêt des donateurs : chaque arbre financé et sa gravure |
| `/admin` | Espace fondation (en français), protégé par mot de passe : arbres à graver, export CSV |

Une adresse sans langue (`/`, `/donner`) redirige vers `/fr` ou `/en` : d'abord selon le dernier
choix du visiteur (cookie `lang`), sinon selon la langue de son navigateur, avec l'anglais par défaut.
Le bouton FR/EN de l'en-tête change de langue sur la même page. Stripe Checkout s'affiche
dans la langue du site.

## Lancer en local

```bash
npm install
cp .env.example .env.local
npm run dev
```

Sans aucune variable, le site tourne en **mode démo** : le formulaire mène directement à la page
de remerciement, sans paiement ni enregistrement.

## Mise en service (environ 30 minutes)

### 1. Supabase

1. Créez un projet sur supabase.com.
2. SQL Editor > New query : collez `supabase/migrations/0001_donations.sql`, puis Run.
3. Project Settings > API : copiez l'URL et la clé `service_role` dans `SUPABASE_URL` et
   `SUPABASE_SERVICE_ROLE_KEY`.

La clé `service_role` reste côté serveur. La table a la RLS activée sans policy : le navigateur n'y a aucun accès.

### 2. Stripe

1. Créez un compte sur stripe.com, au nom de l'entité qui recevra l'argent (voir « Questions ouvertes »).
2. Developers > API keys : copiez la clé secrète dans `STRIPE_SECRET_KEY`. Commencez par la clé de test `sk_test_...`.
3. Developers > Webhooks > Add endpoint :
   - URL : `https://VOTRE-DOMAINE/api/stripe/webhook`
   - événements : `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
     `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded`
   - copiez le « Signing secret » dans `STRIPE_WEBHOOK_SECRET`.
4. Settings > Payment methods : activez les moyens voulus (carte, Apple Pay, Google Pay, SEPA, TWINT…).
   Le site n'impose aucune liste : Stripe affiche ceux qui sont activés.

Carte de test : `4242 4242 4242 4242`, n'importe quelle date future, n'importe quel CVC.

### 3. Vercel

1. vercel.com > Add New Project > importez ce dépôt GitHub.
2. Ajoutez les variables de `.env.example` dans Settings > Environment Variables.
3. Mettez `NEXT_PUBLIC_SITE_URL` à l'URL du site, puis redéployez.

### 4. Espace fondation

Choisissez un mot de passe dans `ADMIN_PASSWORD`. L'adresse `/admin` demande alors
l'identifiant `fondation` (ou `ADMIN_USER`) et ce mot de passe. Sans `ADMIN_PASSWORD`, l'espace est fermé.

La vue « À graver » liste les arbres payés et pas encore gravés, avec le texte à graver.
Le bouton « Marquer gravé » les retire de la liste. « Masquer du site » retire une gravure
inappropriée de la forêt publique.

## Modifier le contenu

- Textes du site : `src/i18n/fr.ts` et `src/i18n/en.ts` (mêmes clés ; TypeScript signale une clé manquante en anglais)
- Chiffres, adresse et liens de la fondation : `src/lib/foundation.ts`
- Logo : `public/logo-gbf.png` (logo officiel, recadré)
- Projets, prix, montants proposés : `src/lib/projects.ts` (les valeurs marquées « À VALIDER » sont à confirmer)
- Illustrations : `src/components/illustrations.tsx` (à remplacer par des photos, voir `public/images/LISEZMOI.md`)

## Parcours d'un don

1. Le formulaire envoie le projet, la quantité ou le montant, et la gravure à `/api/checkout`.
2. Le serveur recalcule le montant, enregistre le don en `pending` dans Supabase et crée une session Stripe Checkout.
3. Après paiement, Stripe renvoie le donateur sur `/api/checkout/confirm`, qui passe le don en `paid`.
   Le webhook fait la même chose de son côté, au cas où le donateur ferme l'onglet.
4. Les totaux et la forêt sont mis en cache et rafraîchis à chaque don confirmé.

## Questions ouvertes

- **Canal de don actuel** : le site de la fondation renvoie tous les dons vers un lien PayPal.me personnel.
  Un compte Stripe au nom d'une entité légale est plus solide pour les donateurs et pour la comptabilité.
- **Partenaires** : le site de la fondation cite deux ONG partenaires, Sourire à Tous et Pour Deux Mains.
  L'une d'elles pourrait servir d'association relais pour encaisser en euros.
- **Chiffres** : le site affiche 80 000+ arbres (le site de la fondation dit encore « 75k+ ») et
  annonce 6 000 arbres plantés début décembre 2026. À mettre à jour dans `src/lib/foundation.ts`.
- **Bibliothèque** : les montants proposés (20, 50, 100, 250 €) sont des valeurs de départ ;
  un coût total ou un objectif chiffré rendrait le projet plus concret.
- **Jeunes filles** : ce projet vient du brief et n'apparaît pas sur le site de la fondation.

- **Qui encaisse ?** Le compte Stripe doit appartenir à une entité légale : la fondation en Indonésie,
  ou une association relais en Europe. Ce choix décide aussi des reçus fiscaux.
- **Prix des autres projets** : seul l'arbre à 10 € est fixé. Les montants proposés pour l'école,
  les jeunes filles et l'aquaponie sont des valeurs de départ.
- **Traduction** : l'anglais a été écrit sans relecture par la fondation.
- **Photos** : le site utilise des illustrations en attendant des photos de la fondation.
