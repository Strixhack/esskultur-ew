import { img } from "@/i18n/content";

// Real catering formats & starting prices (netto) — source: the client's own
// pricing. Photos: real Esskultur shots where available (catering.jpg,
// plnt.jpg); the remaining slots are curated placeholders awaiting real photos.
export const menuDishes = [
  {
    id: "fingerfood",
    img: "/media/real-fingerfood.jpg",
    cat: "Empfang · Vernissage · Netzwerkabend",
    name: { de: "Fingerfood", en: "Finger Food" },
    ing: { de: "Häppchen & Flying Service für Empfänge und Partys. Ab 20 Gästen.", en: "Bites & flying service for receptions and parties. From 20 guests." },
    tags: { de: ["100 % vegan"], en: ["100% vegan"] },
    included: ["Anlieferung Berlin", "Wärmebehälter", "Servierplatten", "Vorlegebesteck", "Abholung"],
    price: "ab 20 € p. P.",
  },
  {
    id: "buffet",
    img: "/media/real-buffet-line.jpg",
    cat: "Jubiläum · Sommerfest · Konferenz",
    name: { de: "Buffet", en: "Buffet" },
    ing: { de: "Großes pflanzliches Buffet — von Mezze bis Eintopf. Ab 20 Gästen.", en: "A generous plant-based buffet — from mezze to stew. From 20 guests." },
    tags: { de: ["100 % vegan"], en: ["100% vegan"] },
    included: ["Anlieferung Berlin", "Wärmebehälter", "Servierplatten", "Vorlegebesteck", "Abholung"],
    price: "ab 30 € p. P.",
  },
  {
    id: "menu",
    img: "/media/ek_plnt.jpg",
    cat: "3 bis 7 Gänge · PLNT & SIP-Niveau",
    name: { de: "Gesetztes Menü", en: "Set Menu" },
    ing: { de: "Mehrgängiges Menü für besondere Anlässe. Ab 12 Gästen.", en: "A multi-course menu for special occasions. From 12 guests." },
    tags: { de: ["100 % vegan"], en: ["100% vegan"] },
    included: ["Menüvorschlag im Angebot", "Getränkebegleitung zubuchbar"],
    price: "ab 89 € p. P.",
  },
  {
    id: "burger-station",
    img: "/media/ek_catering.jpg",
    cat: "Sommerfest · Festival · Teamevent",
    name: { de: "Burger-Station live", en: "Live Burger Station" },
    ing: { de: "Smashed Plant-Burger, live von der Station gegrillt. Ab 50 Gästen — bis 400 in einer Schicht.", en: "Smashed plant burgers, grilled live at the station. From 50 guests — up to 400 per shift." },
    tags: { de: ["100 % vegan"], en: ["100% vegan"] },
    included: ["Eigenes Equipment", "Abrechnung pro Gast möglich", "Aufbau · Service · Abbau"],
    price: "ab 14 € p. P.",
  },
  {
    id: "office-lunch",
    img: "/media/real-lunch-plate.jpg",
    cat: "Meeting · Workshop · Teamtag",
    name: { de: "Office-Lunch & Frühstück", en: "Office Lunch & Breakfast" },
    ing: { de: "Bowls & Lunch fürs Team — schnell, frisch, unkompliziert. Monatsabrechnung für Stammkunden.", en: "Bowls & lunch for the team — fast, fresh, uncomplicated. Monthly billing for regulars." },
    tags: { de: ["100 % vegan"], en: ["100% vegan"] },
    included: ["Anlieferung Berlin", "Rechnung mit Zahlungsziel", "Allergene gekennzeichnet"],
    price: "ab 18 € p. P.",
  },
];

export const menuCopy = {
  de: {
    tag: "Formate & Preise",
    title: "Was soll auf den Tisch?",
    body: "Die meisten Caterer nennen keinen Preis, bis du angefragt hast. Wir rechnen offen: Der Preis pro Person sinkt mit der Gästezahl. Alle Preise netto — der Richtwert steht so auch im Angebot.",
    includedLabel: "Inklusive",
    note: "Mindestbestellwert 300 € netto — für kleine Runden: Abholung in Neukölln ohne Mindestwert. Zubuchbar: Servicekräfte, Geschirr, Getränke. Glutenfrei auf Wunsch, alle Allergene gekennzeichnet.",
    cta: "Festes Angebot in 24 h holen",
    back: "Zurück",
  },
  en: {
    tag: "Formats & Prices",
    title: "What goes on the table?",
    body: "Most caterers won't name a price until you ask. We calculate openly: the per-person price drops as guest count rises. All prices net — the guide value appears in your quote exactly like this.",
    includedLabel: "Included",
    note: "Minimum order value €300 net — for small groups: pickup in Neukölln with no minimum. Bookable extras: service staff, tableware, drinks. Gluten-free on request, all allergens labelled.",
    cta: "Get a fixed quote within 24 h",
    back: "Back",
  },
};
