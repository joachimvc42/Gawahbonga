// Chiffres et coordonnées de la fondation. Toutes les pages s'en servent.
// Source : gawahbongafoundation.org (relevé du 10 décembre 2026).
export const FOUNDATION = {
  name: "Gawah Bonga Foundation",
  shortName: "Gawah Bonga",
  founder: "Burhan",
  since: 2021,
  hamlet: "Dusun Bongak",
  village: "Desa Tumpak",
  mountain: "mont Bonga",
  regency: "Lombok Tengah",
  island: "Lombok",
  country: "Indonesia",
  address: "Dusun Bongak, Desa Tumpak, Kecamatan Pujut, Lombok Tengah, NTB, Indonesia",

  // Leur site affiche « 75k+ » ; 6 000 arbres plantés début décembre 2026 (info du porteur du projet).
  treesPlanted: 80_000,
  latestPlanting: { trees: 6_000, month: "2026-12" },
  hectaresRestored: 96,
  scholarshipStudents: 400,
  youthEducated: 500,
  familiesSupported: 120,
  womenTrained: 50,

  website: "https://www.gawahbongafoundation.org/",
  instagram: "https://www.instagram.com/gawahbonga.foundation/",
  facebook: "https://www.facebook.com/share/1CQ9pdDBT4/",
  tiktok: "https://www.tiktok.com/@gawahbongafoundation",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@gawahbongafoundation.org",
};
