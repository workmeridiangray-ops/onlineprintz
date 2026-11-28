import type { Category, Product, QtyTier } from "./types";

// NOTE: All rupee rates below are STARTER PLACEHOLDERS modelled on typical Indian online-print pricing.
// Replace them with the business's real rate sheet before launch. HSN codes and GST rates must be
// confirmed with the CA — they are set per product so a change is one line.

const standardTiers: QtyTier[] = [
  { minQty: 1, multiplier: 1 },
  { minQty: 250, multiplier: 0.9 },
  { minQty: 500, multiplier: 0.8 },
  { minQty: 1000, multiplier: 0.68 },
  { minQty: 5000, multiplier: 0.55 },
];

const smallRunTiers: QtyTier[] = [
  { minQty: 1, multiplier: 1 },
  { minQty: 10, multiplier: 0.92 },
  { minQty: 25, multiplier: 0.85 },
  { minQty: 50, multiplier: 0.78 },
  { minQty: 100, multiplier: 0.7 },
];

const sides = {
  id: "sides",
  label: "Print sides",
  choices: [
    { id: "single", label: "Single side" },
    { id: "double", label: "Both sides" },
  ],
};

// Seed data: copied into the database on first run, then edited from /admin/products.
export const SEED_CATEGORIES: Category[] = [
  { id: "business-cards", name: "Business Cards", blurb: "Standard, premium and textured cards" },
  { id: "stickers-labels", name: "Stickers & Labels", blurb: "Die-cut, round, sheet and product labels" },
  { id: "marketing", name: "Marketing Materials", blurb: "Flyers, brochures and posters" },
  { id: "stationery", name: "Business Stationery", blurb: "Letterheads, envelopes, bill books" },
  { id: "books", name: "Books & Binding", blurb: "Perfect binding, booklets, thesis" },
  { id: "documents", name: "Document & Plan Printing", blurb: "Per-page printing, thesis binding, A0–A2 plans" },
  { id: "packaging", name: "Packaging", blurb: "Custom product and gift boxes" },
  { id: "signage", name: "Flex & Signage", blurb: "Banners, standees, vinyl" },
];

export const SEED_PRODUCTS: Product[] = [
  {
    slug: "standard-business-cards",
    name: "Standard Business Cards",
    category: "business-cards",
    tagline: "Crisp 350 GSM cards that make a first impression",
    description:
      "Our most popular card. Printed on thick 350 GSM board with sharp, colour-accurate digital print. Add matte or gloss lamination for a premium feel and longer life.",
    hsn: "4911",
    gstRate: 18,
    moq: 100,
    qtyPresets: [100, 250, 500, 1000, 2000],
    dispatchDays: "2–3 working days",
    weightPerUnitG: 3,
    art: "card",
    featured: true,
    options: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "std", label: "Standard", hint: "3.5 × 2 in" },
          { id: "square", label: "Square", hint: "2.5 × 2.5 in" },
          { id: "skinny", label: "Skinny", hint: "3.5 × 1.5 in" },
        ],
      },
      {
        id: "paper",
        label: "Paper",
        choices: [
          { id: "matt350", label: "350 GSM Matt" },
          { id: "gloss350", label: "350 GSM Gloss" },
          { id: "textured", label: "Textured Premium", hint: "Felt / linen finish" },
        ],
      },
      sides,
      {
        id: "finish",
        label: "Lamination",
        choices: [
          { id: "none", label: "None" },
          { id: "matt", label: "Matt lamination" },
          { id: "gloss", label: "Gloss lamination" },
          { id: "velvet", label: "Velvet touch" },
        ],
      },
    ],
    pricing: {
      model: "unit",
      base: {
        std: { matt350: 1.4, gloss350: 1.4, textured: 3.2 },
        square: { matt350: 1.5, gloss350: 1.5, textured: 3.4 },
        skinny: { matt350: 1.3, gloss350: 1.3, textured: 3.0 },
      },
      addons: {
        sides: { single: 0, double: 0.6 },
        finish: { none: 0, matt: 0.5, gloss: 0.5, velvet: 1.4 },
      },
      qtyTiers: standardTiers,
      setupFee: 49,
    },
  },
  {
    slug: "custom-shape-stickers",
    name: "Custom Shape Stickers",
    category: "stickers-labels",
    tagline: "Die-cut to any shape — logos, mascots, labels",
    description:
      "Kiss-cut or die-cut stickers in any outline you upload. Waterproof vinyl options for bottles and laptops, paper options for packaging seals.",
    hsn: "4821",
    gstRate: 18,
    moq: 50,
    qtyPresets: [50, 100, 250, 500, 1000],
    dispatchDays: "3–4 working days",
    weightPerUnitG: 2,
    art: "sticker",
    featured: true,
    options: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "2in", label: "2 × 2 in" },
          { id: "3in", label: "3 × 3 in" },
          { id: "4in", label: "4 × 4 in" },
        ],
      },
      {
        id: "paper",
        label: "Material",
        choices: [
          { id: "chromo", label: "Chromo paper" },
          { id: "vinyl", label: "Waterproof vinyl" },
          { id: "transparent", label: "Transparent vinyl" },
        ],
      },
      {
        id: "finish",
        label: "Finish",
        choices: [
          { id: "gloss", label: "Gloss" },
          { id: "matt", label: "Matt" },
        ],
      },
    ],
    pricing: {
      model: "unit",
      base: {
        "2in": { chromo: 2.2, vinyl: 4.5, transparent: 5.2 },
        "3in": { chromo: 3.6, vinyl: 7.2, transparent: 8.4 },
        "4in": { chromo: 5.4, vinyl: 10.5, transparent: 12.0 },
      },
      addons: { finish: { gloss: 0, matt: 0.3 } },
      qtyTiers: standardTiers,
      setupFee: 99,
    },
  },
  {
    slug: "round-stickers",
    name: "Round Stickers",
    category: "stickers-labels",
    tagline: "Perfect circles for seals, packaging and giveaways",
    description: "Machine-cut round stickers in four diameters. Great as box seals, thank-you stickers and product labels.",
    hsn: "4821",
    gstRate: 18,
    moq: 100,
    qtyPresets: [100, 250, 500, 1000, 2500],
    dispatchDays: "2–3 working days",
    weightPerUnitG: 1,
    art: "sticker",
    options: [
      {
        id: "size",
        label: "Diameter",
        choices: [
          { id: "1in", label: "1 in" },
          { id: "1_5in", label: "1.5 in" },
          { id: "2in", label: "2 in" },
          { id: "3in", label: "3 in" },
        ],
      },
      {
        id: "paper",
        label: "Material",
        choices: [
          { id: "chromo", label: "Chromo paper" },
          { id: "vinyl", label: "Waterproof vinyl" },
        ],
      },
    ],
    pricing: {
      model: "unit",
      base: {
        "1in": { chromo: 0.9, vinyl: 1.8 },
        "1_5in": { chromo: 1.3, vinyl: 2.6 },
        "2in": { chromo: 1.8, vinyl: 3.6 },
        "3in": { chromo: 3.0, vinyl: 6.0 },
      },
      qtyTiers: standardTiers,
      setupFee: 49,
    },
  },
  {
    slug: "flyers",
    name: "Flyers & Leaflets",
    category: "marketing",
    tagline: "Hand-outs that get read, not binned",
    description: "Full-colour flyers on 130–300 GSM paper. Ideal for promotions, menus, events and door-to-door campaigns.",
    hsn: "4911",
    gstRate: 18,
    moq: 100,
    qtyPresets: [100, 250, 500, 1000, 5000],
    dispatchDays: "2–3 working days",
    weightPerUnitG: 6,
    art: "flyer",
    featured: true,
    options: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "a6", label: "A6", hint: "105 × 148 mm" },
          { id: "a5", label: "A5", hint: "148 × 210 mm" },
          { id: "a4", label: "A4", hint: "210 × 297 mm" },
        ],
      },
      {
        id: "paper",
        label: "Paper",
        choices: [
          { id: "gloss130", label: "130 GSM Gloss art" },
          { id: "matt170", label: "170 GSM Matt art" },
          { id: "gloss300", label: "300 GSM Gloss board" },
        ],
      },
      sides,
    ],
    pricing: {
      model: "unit",
      base: {
        a6: { gloss130: 1.6, matt170: 2.0, gloss300: 3.2 },
        a5: { gloss130: 2.8, matt170: 3.5, gloss300: 5.6 },
        a4: { gloss130: 5.0, matt170: 6.2, gloss300: 9.8 },
      },
      addons: { sides: { single: 0, double: 1.2 } },
      qtyTiers: standardTiers,
      setupFee: 49,
    },
  },
  {
    slug: "brochures",
    name: "Tri-fold Brochures",
    category: "marketing",
    tagline: "Tell the full story in six panels",
    description: "A4 brochures folded to DL size. Printed both sides on 170 GSM art paper, machine-folded and ready to hand out.",
    hsn: "4911",
    gstRate: 18,
    moq: 100,
    qtyPresets: [100, 250, 500, 1000],
    dispatchDays: "3–4 working days",
    weightPerUnitG: 12,
    art: "flyer",
    options: [
      {
        id: "size",
        label: "Format",
        choices: [
          { id: "a4tri", label: "A4 tri-fold", hint: "Folds to DL" },
          { id: "a4bi", label: "A4 bi-fold", hint: "Folds to A5" },
        ],
      },
      {
        id: "paper",
        label: "Paper",
        choices: [
          { id: "matt170", label: "170 GSM Matt art" },
          { id: "gloss170", label: "170 GSM Gloss art" },
          { id: "matt250", label: "250 GSM Matt art" },
        ],
      },
    ],
    pricing: {
      model: "unit",
      base: {
        a4tri: { matt170: 9.5, gloss170: 9.5, matt250: 12.8 },
        a4bi: { matt170: 8.8, gloss170: 8.8, matt250: 11.9 },
      },
      qtyTiers: standardTiers,
      setupFee: 99,
    },
  },
  {
    slug: "letterheads",
    name: "Letterheads",
    category: "stationery",
    tagline: "Official stationery that looks the part",
    description: "A4 letterheads on 100 GSM executive bond or 120 GSM premium paper, printer-friendly for daily office use.",
    hsn: "4911",
    gstRate: 18,
    moq: 100,
    qtyPresets: [100, 250, 500, 1000],
    dispatchDays: "2–3 working days",
    weightPerUnitG: 6,
    art: "letter",
    options: [
      { id: "size", label: "Size", choices: [{ id: "a4", label: "A4" }] },
      {
        id: "paper",
        label: "Paper",
        choices: [
          { id: "bond100", label: "100 GSM Executive bond" },
          { id: "prem120", label: "120 GSM Premium" },
        ],
      },
      sides,
    ],
    pricing: {
      model: "unit",
      base: { a4: { bond100: 3.4, prem120: 4.6 } },
      addons: { sides: { single: 0, double: 1.5 } },
      qtyTiers: standardTiers,
      setupFee: 49,
    },
  },
  {
    slug: "envelopes",
    name: "Printed Envelopes",
    category: "stationery",
    tagline: "Branded envelopes for invoices and letters",
    description: "Printed envelopes in DL, C5 and C4 sizes with your logo and address.",
    hsn: "4817",
    gstRate: 18,
    moq: 100,
    qtyPresets: [100, 250, 500, 1000],
    dispatchDays: "3–4 working days",
    weightPerUnitG: 10,
    art: "letter",
    options: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "dl", label: "DL", hint: "220 × 110 mm" },
          { id: "c5", label: "C5", hint: "229 × 162 mm" },
          { id: "c4", label: "C4", hint: "324 × 229 mm" },
        ],
      },
      { id: "paper", label: "Paper", choices: [{ id: "maplitho100", label: "100 GSM Maplitho" }] },
    ],
    pricing: {
      model: "unit",
      base: { dl: { maplitho100: 4.2 }, c5: { maplitho100: 5.8 }, c4: { maplitho100: 8.5 } },
      qtyTiers: standardTiers,
      setupFee: 99,
    },
  },
  {
    slug: "perfect-binding-books",
    name: "Perfect Binding Books",
    category: "books",
    tagline: "Print your book, thesis or catalogue — from 1 copy",
    description:
      "Paperback books with a glued spine and a 300 GSM laminated cover. Priced by page count and size, with colour charged as an add-on only for the pages you need.",
    hsn: "4901",
    gstRate: 18,
    moq: 1,
    qtyPresets: [1, 10, 25, 50, 100],
    dispatchDays: "4–6 working days",
    weightPerUnitG: 350,
    art: "book",
    featured: true,
    options: [
      {
        id: "size",
        label: "Book size",
        choices: [
          { id: "a4", label: "A4", hint: "8.3 × 11.7 in" },
          { id: "b5", label: "B5", hint: "6.9 × 9.8 in" },
          { id: "6x9", label: "6 × 9 in", hint: "US Trade" },
          { id: "a5", label: "A5", hint: "5.8 × 8.3 in" },
          { id: "b6", label: "B6", hint: "4.9 × 6.9 in" },
        ],
      },
      {
        id: "color",
        label: "Inner pages",
        choices: [
          { id: "bw", label: "Black & white" },
          { id: "color", label: "Full colour" },
        ],
      },
      {
        id: "paper",
        label: "Inner paper",
        choices: [
          { id: "natural70", label: "70 GSM Natural shade" },
          { id: "white70", label: "70 GSM White" },
          { id: "white90", label: "90 GSM White" },
        ],
      },
      {
        id: "binding",
        label: "Cover finish",
        choices: [
          { id: "gloss", label: "300 GSM, gloss lamination" },
          { id: "matt", label: "300 GSM, matt lamination" },
        ],
      },
    ],
    pricing: {
      model: "book",
      minPages: 40,
      maxPages: 900,
      bwRates: {
        a4: [
          { minPages: 1, maxPages: 500, rate: 0.7 },
          { minPages: 501, maxPages: 1000, rate: 0.66 },
        ],
        b5: [
          { minPages: 1, maxPages: 500, rate: 0.45 },
          { minPages: 501, maxPages: 1000, rate: 0.42 },
        ],
        "6x9": [
          { minPages: 1, maxPages: 500, rate: 0.45 },
          { minPages: 501, maxPages: 1000, rate: 0.42 },
        ],
        a5: [
          { minPages: 1, maxPages: 500, rate: 0.35 },
          { minPages: 501, maxPages: 1000, rate: 0.33 },
        ],
        b6: [
          { minPages: 1, maxPages: 500, rate: 0.25 },
          { minPages: 501, maxPages: 1000, rate: 0.23 },
        ],
      },
      colorAddon: { a4: 2.5, b5: 1.8, "6x9": 1.8, a5: 1.2, b6: 0.9 },
      paperAddon: { natural70: 0, white70: 0, white90: 0.08 },
      binding: {
        a4: { gloss: 45, matt: 45 },
        b5: { gloss: 38, matt: 38 },
        "6x9": { gloss: 38, matt: 38 },
        a5: { gloss: 32, matt: 32 },
        b6: { gloss: 28, matt: 28 },
      },
      copyTiers: smallRunTiers,
    },
  },
  {
    slug: "saddle-stitch-booklets",
    name: "Stapled Booklets",
    category: "books",
    tagline: "Catalogues, manuals and event programmes",
    description: "Centre-stapled booklets from 8 to 64 pages. Page count must be a multiple of 4.",
    hsn: "4901",
    gstRate: 18,
    moq: 10,
    qtyPresets: [10, 25, 50, 100, 250],
    dispatchDays: "3–5 working days",
    weightPerUnitG: 90,
    art: "book",
    options: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "a4", label: "A4" },
          { id: "a5", label: "A5" },
        ],
      },
      {
        id: "color",
        label: "Inner pages",
        choices: [
          { id: "bw", label: "Black & white" },
          { id: "color", label: "Full colour" },
        ],
      },
      { id: "paper", label: "Paper", choices: [{ id: "gloss130", label: "130 GSM Gloss art" }] },
      {
        id: "binding",
        label: "Cover",
        choices: [
          { id: "self", label: "Self cover (same paper)" },
          { id: "card250", label: "250 GSM card cover" },
        ],
      },
    ],
    pricing: {
      model: "book",
      minPages: 8,
      maxPages: 64,
      pageMultiple: 4,
      bwRates: {
        a4: [{ minPages: 1, maxPages: 64, rate: 1.2 }],
        a5: [{ minPages: 1, maxPages: 64, rate: 0.7 }],
      },
      colorAddon: { a4: 3.0, a5: 1.6 },
      binding: { a4: { self: 6, card250: 18 }, a5: { self: 4, card250: 12 } },
      copyTiers: smallRunTiers,
    },
  },
  {
    slug: "product-boxes",
    name: "Custom Product Boxes",
    category: "packaging",
    tagline: "Branded mono-cartons for retail and D2C",
    description: "Printed folding cartons in duplex board with optional lamination. Sized for cosmetics, sweets, candles and gifts.",
    hsn: "4819",
    gstRate: 18,
    moq: 100,
    qtyPresets: [100, 250, 500, 1000],
    dispatchDays: "7–10 working days",
    weightPerUnitG: 40,
    art: "box",
    featured: true,
    options: [
      {
        id: "size",
        label: "Box size",
        choices: [
          { id: "s", label: "Small", hint: "up to 4 × 3 × 2 in" },
          { id: "m", label: "Medium", hint: "up to 6 × 4 × 3 in" },
          { id: "l", label: "Large", hint: "up to 9 × 6 × 4 in" },
        ],
      },
      {
        id: "paper",
        label: "Board",
        choices: [
          { id: "duplex300", label: "300 GSM Duplex" },
          { id: "sbs350", label: "350 GSM SBS (premium white)" },
        ],
      },
      {
        id: "finish",
        label: "Finish",
        choices: [
          { id: "none", label: "No lamination" },
          { id: "gloss", label: "Gloss lamination" },
          { id: "matt", label: "Matt lamination" },
        ],
      },
    ],
    pricing: {
      model: "unit",
      base: {
        s: { duplex300: 14, sbs350: 18 },
        m: { duplex300: 22, sbs350: 28 },
        l: { duplex300: 34, sbs350: 43 },
      },
      addons: { finish: { none: 0, gloss: 2.5, matt: 2.5 } },
      qtyTiers: standardTiers,
      setupFee: 499,
    },
  },
  {
    slug: "flex-banners",
    name: "Flex Banners",
    category: "signage",
    tagline: "Weatherproof banners for shops and events",
    description: "Outdoor flex banners with eyelets every 2 feet. Priced per banner by size.",
    hsn: "4911",
    gstRate: 18,
    moq: 1,
    qtyPresets: [1, 2, 5, 10, 25],
    dispatchDays: "1–2 working days",
    weightPerUnitG: 600,
    art: "banner",
    options: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "3x2", label: "3 × 2 ft" },
          { id: "4x3", label: "4 × 3 ft" },
          { id: "6x3", label: "6 × 3 ft" },
          { id: "8x4", label: "8 × 4 ft" },
        ],
      },
      {
        id: "paper",
        label: "Material",
        choices: [
          { id: "normal", label: "Normal flex" },
          { id: "star", label: "Star flex (premium)" },
        ],
      },
      {
        id: "finish",
        label: "Finishing",
        choices: [
          { id: "eyelets", label: "Eyelets" },
          { id: "pole", label: "Pole pocket" },
        ],
      },
    ],
    pricing: {
      model: "unit",
      base: {
        "3x2": { normal: 120, star: 180 },
        "4x3": { normal: 240, star: 360 },
        "6x3": { normal: 360, star: 540 },
        "8x4": { normal: 640, star: 960 },
      },
      addons: { finish: { eyelets: 0, pole: 40 } },
      qtyTiers: smallRunTiers,
    },
  },
  {
    slug: "roll-up-standees",
    name: "Roll-up Standees",
    category: "signage",
    tagline: "Portable display for expos and storefronts",
    description: "Printed graphic with an aluminium roll-up stand and carry bag. Sets up in under a minute.",
    hsn: "4911",
    gstRate: 18,
    moq: 1,
    qtyPresets: [1, 2, 5, 10],
    dispatchDays: "2–3 working days",
    weightPerUnitG: 3500,
    art: "banner",
    options: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "2x5", label: "2.5 × 6 ft" },
          { id: "3x6", label: "3 × 6 ft" },
        ],
      },
      {
        id: "paper",
        label: "Stand",
        choices: [
          { id: "economy", label: "Economy stand" },
          { id: "premium", label: "Premium broad-base" },
        ],
      },
    ],
    pricing: {
      model: "unit",
      base: { "2x5": { economy: 1450, premium: 2250 }, "3x6": { economy: 1750, premium: 2650 } },
      qtyTiers: smallRunTiers,
    },
  },

  {
    slug: "document-printing",
    name: "Document Printing",
    category: "documents",
    tagline: "Reports, notes and manuals — black & white or colour, per page",
    description:
      "Upload your PDF and we print it on crisp 75 GSM copier paper. Choose single or double side, colour only where you need it, and add stapling or spiral binding.",
    hsn: "4911",
    gstRate: 18,
    moq: 1,
    qtyPresets: [1, 2, 5, 10, 25],
    dispatchDays: "1–2 working days",
    weightPerUnitG: 120,
    art: "letter",
    options: [
      {
        id: "size",
        label: "Paper size",
        choices: [
          { id: "a4", label: "A4" },
          { id: "a3", label: "A3" },
        ],
      },
      {
        id: "color",
        label: "Print",
        choices: [
          { id: "bw", label: "Black & white" },
          { id: "color", label: "Colour" },
        ],
      },
      {
        id: "paper",
        label: "Paper",
        choices: [
          { id: "copier75", label: "75 GSM Copier" },
          { id: "bond100", label: "100 GSM Bond", hint: "Thicker, premium feel" },
        ],
      },
      {
        id: "binding",
        label: "Finishing",
        choices: [
          { id: "loose", label: "Loose sheets" },
          { id: "staple", label: "Corner stapled" },
          { id: "spiral", label: "Spiral binding" },
        ],
      },
    ],
    pricing: {
      model: "book",
      minPages: 1,
      maxPages: 1000,
      bwRates: {
        a4: [
          { minPages: 1, maxPages: 100, rate: 1.5 },
          { minPages: 101, maxPages: 1000, rate: 1.2 },
        ],
        a3: [
          { minPages: 1, maxPages: 100, rate: 3 },
          { minPages: 101, maxPages: 1000, rate: 2.5 },
        ],
      },
      colorAddon: { a4: 6.5, a3: 13 },
      paperAddon: { copier75: 0, bond100: 0.6 },
      binding: { a4: { loose: 0, staple: 2, spiral: 35 }, a3: { loose: 0, staple: 3, spiral: 60 } },
      copyTiers: smallRunTiers,
    },
  },
  {
    slug: "thesis-binding",
    name: "Thesis & Project Binding",
    category: "documents",
    tagline: "University-ready hard bound and spiral thesis copies",
    description:
      "Printed and bound to university format with gold or silver foil lettering on the hard cover. Spiral and soft-bound options for drafts and project reports.",
    hsn: "4911",
    gstRate: 18,
    moq: 1,
    qtyPresets: [1, 2, 3, 5, 10],
    dispatchDays: "2–3 working days",
    weightPerUnitG: 450,
    art: "book",
    featured: true,
    options: [
      { id: "size", label: "Size", choices: [{ id: "a4", label: "A4" }] },
      {
        id: "color",
        label: "Inner pages",
        choices: [
          { id: "bw", label: "Black & white" },
          { id: "color", label: "Full colour" },
        ],
      },
      {
        id: "paper",
        label: "Paper",
        choices: [
          { id: "bond80", label: "80 GSM Bond" },
          { id: "bond100", label: "100 GSM Executive bond" },
        ],
      },
      {
        id: "binding",
        label: "Binding",
        choices: [
          { id: "hard_gold", label: "Hard bound, gold foil" },
          { id: "hard_silver", label: "Hard bound, silver foil" },
          { id: "soft", label: "Soft bound" },
          { id: "spiral", label: "Spiral with clear cover" },
        ],
      },
    ],
    pricing: {
      model: "book",
      minPages: 20,
      maxPages: 600,
      bwRates: { a4: [{ minPages: 1, maxPages: 600, rate: 1.5 }] },
      colorAddon: { a4: 6.5 },
      paperAddon: { bond80: 0, bond100: 0.4 },
      binding: { a4: { hard_gold: 350, hard_silver: 350, soft: 90, spiral: 45 } },
      copyTiers: smallRunTiers,
    },
  },
  {
    slug: "plan-printing",
    name: "A0–A2 Plan Printing",
    category: "documents",
    tagline: "Architectural and engineering drawings, sharp to the last line",
    description:
      "Large-format plotting for CAD drawings, site plans and layouts on bond or tracing paper. Line drawings and full-colour renders.",
    hsn: "4911",
    gstRate: 18,
    moq: 1,
    qtyPresets: [1, 5, 10, 25, 50],
    dispatchDays: "1–2 working days",
    weightPerUnitG: 60,
    art: "flyer",
    options: [
      {
        id: "size",
        label: "Sheet size",
        choices: [
          { id: "a0", label: "A0", hint: "841 × 1189 mm" },
          { id: "a1", label: "A1", hint: "594 × 841 mm" },
          { id: "a2", label: "A2", hint: "420 × 594 mm" },
        ],
      },
      {
        id: "paper",
        label: "Media",
        choices: [
          { id: "bond", label: "80 GSM Plotter bond" },
          { id: "tracing", label: "Tracing paper" },
        ],
      },
      {
        id: "print",
        label: "Print type",
        choices: [
          { id: "line", label: "Line drawing" },
          { id: "color", label: "Colour / image render" },
        ],
      },
    ],
    pricing: {
      model: "unit",
      base: { a0: { bond: 60, tracing: 110 }, a1: { bond: 35, tracing: 65 }, a2: { bond: 20, tracing: 38 } },
      addons: { print: { line: 0, color: 90 } },
      qtyTiers: smallRunTiers,
    },
  },
];

/** Default selection = the product's defaults (or first choices), first quantity preset (and 100 pages for books). */
export function defaultSelection(p: Product) {
  const options = Object.fromEntries(p.options.map((g) => [g.id, p.defaults?.[g.id] ?? g.choices[0].id]));
  // Grid products: make sure the default combination actually has a price, else fall back to the first priced one.
  if (p.pricing.model === "grid") {
    const key = p.options.filter((g) => g.id !== "size").map((g) => options[g.id]).join("|") || "_";
    if (!p.pricing.totals[options.size]?.[key]) {
      const size = Object.keys(p.pricing.totals)[0];
      const combo = Object.keys(p.pricing.totals[size] ?? {})[0];
      if (size && combo) {
        options.size = size;
        const others = p.options.filter((g) => g.id !== "size");
        if (combo !== "_") combo.split("|").forEach((cid, i) => (options[others[i].id] = cid));
      }
    }
  }
  let quantity = p.qtyPresets[0];
  if (p.pricing.model === "grid") {
    const key = p.options.filter((g) => g.id !== "size").map((g) => options[g.id]).join("|") || "_";
    const row = p.pricing.totals[options.size]?.[key] ?? [];
    const firstPriced = p.pricing.breaks.find((b, i) => row[i] != null);
    if (firstPriced !== undefined && firstPriced > quantity) quantity = firstPriced;
  }
  return {
    slug: p.slug,
    options,
    quantity,
    pages: p.pricing.model === "book" ? Math.max(p.pricing.minPages, Math.min(100, p.pricing.maxPages)) : undefined,
    colorPages: p.pricing.model === "book" && p.pricing.mixedColor ? 0 : undefined,
  };
}

/** Human-readable summary of a configured line, e.g. "Standard · 350 GSM Matt · Both sides". */
export function describeSelection(sel: { slug: string; options: Record<string, string>; pages?: number; colorPages?: number }, products: Product[]) {
  const p = products.find((x) => x.slug === sel.slug);
  if (!p) return "";
  const parts = p.options.map((g) => g.choices.find((c) => c.id === sel.options[g.id])?.label).filter(Boolean) as string[];
  if (p.pricing.model === "book" && sel.pages)
    parts.push(p.pricing.mixedColor ? `${sel.pages} pages${sel.colorPages ? ` (${sel.colorPages} colour)` : " (all B&W)"}` : `${sel.pages} pages`);
  return parts.join(" · ");
}

/** Size and shape are dropdowns, materials/paper are picture swatches, everything else text tiles — unless set per product. */
export function optionDisplay(g: { id: string; label: string; display?: "dropdown" | "tiles" | "swatches"; choices: unknown[] }): "dropdown" | "tiles" | "swatches" {
  if (g.display) return g.display;
  const l = `${g.id} ${g.label}`.toLowerCase();
  if (g.id === "size" || /shape/.test(l)) return "dropdown";
  if (/material|paper|stock|media|board/.test(l)) return "swatches";
  return g.choices.length > 8 ? "dropdown" : "tiles";
}
