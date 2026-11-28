import type { Product } from "./types";

/**
 * Plain-language explanations of the materials, papers, finishes and formats used
 * across the catalog. The product page explains every choice a product offers, so
 * customers know what they're picking without needing print jargon.
 */
const GLOSSARY: Record<string, string> = {
  // Sticker & label materials
  "standard - economical": "Our most affordable paper sticker stock. Bright print with a smooth finish — best for indoor use, short-term packaging and high volumes.",
  "thin film (indoor use)": "A thin, flexible plastic film that sits flat and smooth on the surface. Tougher than paper and resists light moisture — for indoor use.",
  "transparent (indoor use)": "Clear film so the surface shows through and your design looks printed straight onto it. Best on light-coloured or clear surfaces, indoors.",
  "kraft paper": "Natural brown, unbleached paper with an earthy, handmade look. Colours print slightly muted — lovely for eco-friendly and artisanal brands.",
  "premium vinyl (indoor/ outdoor)": "Thick, waterproof, scratch-resistant vinyl. Survives water, sun and handling — use it on bottles, laptops, vehicles and anything outdoors.",
  "vinyl with raised effect": "Premium vinyl with a raised, glossy coating on the print that you can feel — adds depth and a luxury touch.",
  "clear vinyl (color+white)": "Waterproof clear vinyl printed with a white ink layer under the colours, so your design stays bright and opaque even on dark or clear surfaces.",
  holographic: "A metallic rainbow film that shifts colour as it catches the light. Eye-catching for packaging, merchandise and security seals.",
  "silver film": "A metallic silver film with a mirror-like shine. Prints with a reflective, premium metallic look.",
  "white vinyl (full adhesive)": "White vinyl with adhesive across the full back — sticks firmly edge to edge and is water-resistant.",
  "transparent vinyl (full adhesive)": "Clear vinyl with full-back adhesive — a durable, water-resistant see-through sticker.",
  "holographic (full adhesive)": "Rainbow holographic film with full-back adhesive for a strong, even hold.",
  "glow in the dark (full adhesive)": "Charges under light and glows in the dark afterwards. Full-back adhesive for a firm hold.",
  "white paper (foil only)": "White paper stock with your design in metallic foil only — clean, classic and elegant.",
  "paper(colour with foil)": "Full-colour print on paper with metallic foil highlights on selected areas.",
  "transparent (raised foil )": "Clear stock with raised metallic foil — the foil appears to float on the surface.",
  "uncoated paper": "A natural, matte paper you can write on with a pen — good for labels that need dates, prices or notes added by hand.",
  "void (matt white)": "Matt white security material — if peeled off, it leaves a \"VOID\" pattern behind so tampering is obvious.",
  "magnetic material": "A flexible magnetic sheet — sticks to fridges, cars and metal surfaces and can be removed and reused without residue.",
  "textured (premium)": "A premium textured paper with a tactile, crafted feel — popular for wine, gourmet and luxury labels.",
  "95% pvc clear (color+white)": "Highly transparent PVC with white ink under the colours, for vivid clear labels on bottles and jars.",
  "white ink on clear vinyl": "Clear vinyl printed in opaque white ink only — a minimal, modern look on glass and dark surfaces.",
  "color & white ink on clear vinyl": "Clear vinyl printed with colour plus a white backing layer, so colours stay bright on any surface.",
  "premium fabric banner": "A soft, wrinkle-resistant fabric banner with rich colour — looks premium and folds without creasing.",
  "multicolor print (4mm foam board)": "Full-colour print mounted on a rigid 4 mm foam board — lightweight, flat and sturdy.",

  // Boards & papers
  "300gsm board (matt finish)": "A thick 300 GSM board with a smooth, non-reflective matt finish — elegant and easy to read.",
  "300gsm board (gloss finish)": "A thick 300 GSM board with a shiny gloss finish that makes colours look vivid.",
  "300gsm premium - spot uv": "300 GSM board with spot UV — a glossy, slightly raised coating on chosen parts of your design (like the logo) for contrast and shine.",
  "300gsm premium - raised foiling": "300 GSM board with raised metallic foil on chosen areas — shiny, textured and luxurious.",
  "300gsm foodgrade (inside pe coated) ssfb": "Food-grade 300 GSM board with a PE coating on the inside, safe for direct food contact and resistant to grease and moisture.",
  "premium 320gsm flex": "A durable 320 GSM flex material for banners — strong, weather-resistant and good for outdoor display.",
  "300gsm artboard (matt) ssfb": "300 GSM art board with a matt finish, printed on one side.",
  "300gsm artboard (glossy) ssfb": "300 GSM art board with a glossy finish, printed on one side.",
  "350gsm standard board": "A solid 350 GSM card — the classic weight for business cards.",
  "300gsm ivory texture": "A 300 GSM ivory card with a subtle textured surface — natural, warm and premium.",
  "300gsm ivory (texture)": "A 300 GSM ivory card with a subtle textured surface — natural, warm and premium.",
  "matt finish (350gsm)": "350 GSM card with a matt lamination — smooth, non-reflective and resistant to smudges.",
  "gloss finish (350gsm)": "350 GSM card with a gloss lamination — shiny, vibrant and protected.",
  "350gsm - velvet touch (matt)": "350 GSM card with a soft-touch velvet lamination — feels silky and luxurious in the hand.",
  "velvet touch (matt)": "A soft-touch velvet matt lamination that feels silky and luxurious.",
  "400gsm (with 1 side spotuv)": "Extra-thick 400 GSM card with spot UV highlights on one side.",
  "400gsm (with 1 side foil)": "Extra-thick 400 GSM card with metallic foil on one side.",
  "170gsm standard paper": "A 170 GSM paper — light and flexible, good for flyers and inserts.",
  "250gsm standard paper": "A 250 GSM paper — firmer than flyer paper, good for cards and tags.",
  "300gsm standard art board": "A 300 GSM art board with a smooth surface for sharp, bright print.",
  "silver pearl finish paper - 250gsm": "A 250 GSM paper with a shimmering pearl-silver finish.",
  "kraft paper - 280gsm": "A 280 GSM natural kraft card — earthy, sturdy and eco-friendly.",
  "400gsm thick ( matt laminated)": "Extra-thick 400 GSM card with matt lamination — feels substantial and premium.",
  "170gsm standard art paper": "A 170 GSM art paper — smooth and bright, ideal for flyers and leaflets.",
  "250gsm standard art board": "A 250 GSM art board — firm, smooth and good for cards and tags.",
  "130gsm standard art paper": "A 130 GSM art paper — light and economical, ideal for bulk flyers.",
  "non tearable (250micron)": "A 250-micron synthetic sheet that is waterproof and can't be torn by hand.",
  "320gsm kraft board (with white)": "A 320 GSM kraft board with white ink available for printing on the brown surface.",
  "100gsm maplitho paper": "A 100 GSM uncoated paper, smooth for writing and printing — the standard for letterheads.",
  "120gsm premium ivory": "A 120 GSM premium ivory paper with a richer, heavier feel for letterheads.",
  "120gsm white paper": "A 120 GSM bright white paper.",
  "gloss laminated - 300gsm": "300 GSM card with gloss lamination.",
  "matt laminated - 300gsm": "300 GSM card with matt lamination.",
  "matt finish (320gsm)": "320 GSM with a matt finish.",
  "gloss finish (320gsm)": "320 GSM with a gloss finish.",
  "matt finish (220gsm)": "220 GSM with a matt finish.",
  "gloss finish (220gsm)": "220 GSM with a gloss finish.",
  "matt finish (210gsm)": "210 GSM with a matt finish.",
  "gloss finish (210gsm)": "210 GSM with a gloss finish.",
  "110gsm paper - 1 side print": "A 110 GSM paper printed on one side.",
  "premium thick (260gsm)": "A premium 260 GSM thick card.",
  "pvc tags (hi-quality thick loop)": "Durable PVC tags with a thick, high-quality loop.",
  "1.5mm thick - premium matt finish": "A rigid 1.5 mm board with a premium matt finish.",
  "matt finish (3ply corrugated)": "3-ply corrugated board with a matt printed finish — strong and shipping-ready.",
  "gloss finish (3ply corrugated)": "3-ply corrugated board with a gloss printed finish — strong and shipping-ready.",

  // Quality
  basic: "Good everyday quality at the lowest price.",
  premium: "Better material and finish for a more polished, durable result.",

  // Formats
  "fully die-cut in individual pieces": "Each sticker is cut out individually — easy to hand out or apply one at a time.",
  "supplied in sheets": "Stickers come arranged on sheets — quicker to peel, easier to store and usually cheaper.",
  "stickers cut in a sheet": "Stickers are cut on a sheet so you peel each one off.",
  "fully die-cut & punched out": "Each piece is cut and punched out completely.",
  "kiss cut (with extra base)": "The sticker is cut through but the backing stays intact, leaving a border of backing around it — easy to peel.",

  // Sides, corners
  "both sides": "Printed on the front and back.",
  "single side": "Printed on the front only.",
  "straight corners": "Classic square corners.",
  "rounded corners": "Softly rounded corners — modern and less prone to bending.",
  "straight corner": "Classic square corners.",
  "rounded edge": "Softly rounded corners.",

  // Misc
  "outside the glass": "Applied on the outside surface of the glass, facing the viewer.",
  "inside the glass": "Applied on the inside of the glass and read through it — protected from weather and tampering.",
  "white base + color": "A white layer printed under the colours so they stay bright on dark or clear surfaces.",
  "0.5inch wide glued edges": "Edges reinforced with a half-inch glued strip for extra strength.",
  "with zip lock & tear notch": "Resealable zip lock with a tear notch for easy opening.",
  "bopp + metpet + poly": "A three-layer laminate (BOPP, metallised PET and poly) that keeps out moisture, air and light — keeps contents fresh.",
};

const MATERIAL_GROUP = /material|paper|quality|finish|board|media|cover|print type|format|binding|corner|sides|application|multi layered|glued/i;

export function explainChoice(label: string): string | undefined {
  return GLOSSARY[label.trim().toLowerCase().replace(/\s+/g, " ")];
}

export type DetailGroup = { label: string; items: { label: string; note?: string }[] };

export function productDetails(p: Product) {
  const sizeGroup = p.options.find((o) => /size/i.test(o.label));
  const materials: DetailGroup[] = p.options
    .filter((o) => o !== sizeGroup && MATERIAL_GROUP.test(o.label))
    .map((o) => ({ label: o.label, items: o.choices.map((c) => ({ label: c.label, note: explainChoice(c.label) })) }));
  const others: DetailGroup[] = p.options
    .filter((o) => o !== sizeGroup && !MATERIAL_GROUP.test(o.label))
    .map((o) => ({ label: o.label, items: o.choices.map((c) => ({ label: c.label, note: explainChoice(c.label) })) }));
  const sizes = sizeGroup?.choices.map((c) => c.label) ?? [];
  return { sizes, sizeLabel: sizeGroup?.label ?? "Size", materials, others };
}

/** Category-specific artwork guidance shown under "Preparing your artwork". */
export function artworkTips(p: Product): string[] {
  const base = [
    "Upload a print-ready PDF if you can. We also accept AI, CDR, PSD, EPS, TIFF, PNG and JPG.",
    "Use images at 300 DPI at the final print size so nothing looks blurry.",
    "Keep important text and logos at least 3 mm inside the edge.",
  ];
  const isReady = p.category === "ready" || p.category === "ready-to-buy";
  if (isReady) return ["This item is supplied plain (unprinted) — no artwork is needed. Just choose the size and quantity."];
  const sub = (p.subcategory ?? "").toLowerCase();
  switch (p.category) {
    case "stickers":
    case "labels":
    case "stickers-labels":
      return [...base, "Add 2–3 mm of bleed around your design. For custom shapes, include the cut outline as a separate layer, or tell us and we'll create it for you.", "For clear or white-ink materials, mention which areas should be white so we can prepare the white layer."];
    case "boxes":
    case "bags":
      return [...base, "Not sure how to lay out a box or bag? Place your order with your logo and brand colours, and our team will share a dieline and a digital proof before printing."];
    case "boxes-packaging":
      if (/box/.test(sub) || sub === "paper bags" || /courier bags/.test(sub))
        return [...base, "Not sure how to lay out a box or bag? Place your order with your logo and brand colours, and our team will share a dieline and a digital proof before printing."];
      return [...base, "Add 3 mm of bleed on all sides if your design runs to the edge."];
    case "books":
    case "documents":
      return ["Upload your content as a single PDF, in page order, at the size you've chosen.", "Supply the cover as a separate file if you have one.", "Keep text at least 10 mm from the spine edge so nothing is lost in the binding."];
    default:
      return [...base, "Add 3 mm of bleed on all sides if your design runs to the edge."];
  }
}
