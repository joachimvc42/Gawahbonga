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
  country: "Indonésie",
  address: "Dusun Bongak, Desa Tumpak, Kecamatan Pujut, Lombok Tengah, NTB, Indonésie",

  // « 75k+ » sur leur site. Le brief initial disait 80 000 : à confirmer avec la fondation.
  treesPlanted: 75_000,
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
