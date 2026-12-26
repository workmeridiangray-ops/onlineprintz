import type { GuideType, OptionGroup } from "./types";

/**
 * Made-to-order products are priced per type, and a type's name lists what it is made of ("Backpack, cotton, black").
 * This turns those names into questions (style, material, colour…). Each question only offers answers that lead to a
 * type with a price, so whatever the customer picks always matches exactly one type.
 */
type Dim = { id: string; label: string; none: string; words: string };

const DIMS: Dim[] = [
  { id: "style", label: "Style", none: "Standard", words: "" }, // anything not listed below
  { id: "for", label: "Made for", none: "General use", words: "men|women|unisex|wedding and event|thank you|save the date|food|shipping|school|medical|travel|sports|real estate|desk|wall|floor|glass window|vehicle|fridge|apparel|gadget|bottle|prescription|kitchen and dining|personal care|home decor|safety|hanging" },
  { id: "ply", label: "Board thickness", none: "Standard", words: "3 ply|5 ply|7 ply" },
  { id: "material", label: "Material", none: "Standard", words: "recycled|metal|kraft|wood|plastic|acrylic|fabric|corrugated|faux leather|cotton|paperboard|pearl paper|art paper|sugarcane|rubber|vinyl|jute|glass|ceramic|polyester|mesh|foam|non-woven|flex|uncoated|non-tearable|greaseproof" },
  { id: "colour", label: "Colour", none: "Standard", words: "brown|white|black|silver or gold|transparent|coloured|full colour|single colour" },
  { id: "shape", label: "Shape", none: "Standard", words: "round|square|rectangle|oval|heart|hexagon|star|custom shape|die-cut|scallop|rounded corners|flat|feather|large|slim|pocket|oversized" },
  { id: "finish", label: "Finish", none: "No special finish", words: "foil|matt|glossy|laminated|glitter|textured|holographic|embossed|engraved|embroidered|velvet|spot uv|3d dome|sublimation|coloured edges|stitched edge|glow in the dark|white ink|dtf|bubble lined|premium" },
  { id: "print", label: "Printing", none: "Standard", words: "printed|unprinted|photo|qr or nfc|qr code|barcode|date and number|numbered|single sided|double sided" },
  { id: "extra", label: "Extra feature", none: "No extras", words: "window|magnetic|zip|insulated|waterproof|reflective|with light|led|with pen drive|foldable|removable|perforated|self-adhesive|tamper-proof|magic|handle|flat handle|twisted handle|rope handle|gusset|drawer|charger|speaker|stylus|ruled" },
];
const DIM_OF = new Map(DIMS.flatMap((d) => (d.words ? d.words.split("|").map((w) => [w, d.id] as const) : [])));
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const parts = (name: string) => name.split(",").map((s) => s.trim()).filter(Boolean);

/** Answers a type gives, by question: { style: "Backpack", material: "Cotton" }. Unanswered questions are left out. */
export function typeAnswers(name: string): Record<string, string> {
  const by: Record<string, string[]> = {};
  for (const w of parts(name)) if (w.toLowerCase() !== "standard") (by[DIM_OF.get(w.toLowerCase()) ?? "style"] ??= []).push(w);
  return Object.fromEntries(Object.entries(by).map(([k, v]) => [k, cap(v.map((w, i) => (i && /^.[a-z]/.test(w) ? w.charAt(0).toLowerCase() + w.slice(1) : w)).join(" + "))]));
}

export type TypeQuestion = { id: string; label: string; choices: { value: string; label: string }[]; value: string };

/** Questions with the same answer on every type ("Backpack" on the Backpacks page): the page name already says it. */
function settledDims(types: GuideType[]): Set<string> {
  const all = types.map((t) => typeAnswers(t.name));
  return new Set(DIMS.map((d) => d.id).filter((id) => new Set(all.map((a) => a[id] ?? "")).size === 1));
}

/** An answer without the words every type shares, so the Hoodies page offers "Standard" and "Tank top", not "Hoodie" and "Hoodie + tank top". */
function shortLabels(types: GuideType[]): (id: string, value: string, none: string) => string {
  const words = (v: string) => v.split(" + ").filter(Boolean);
  const all = types.map((t) => typeAnswers(t.name));
  return (id, value, none) => {
    const left = words(value).filter((w) => !all.every((a) => words(a[id] ?? "").some((x) => x.toLowerCase() === w.toLowerCase())));
    return left.length ? cap(left.join(" + ")) : none;
  };
}

/** The questions to show for the answers so far, and the one type they lead to. Later answers that no longer fit move to the first that does. */
export function askTypes(types: GuideType[], answers: Record<string, string>, productName = ""): { questions: TypeQuestion[]; type: GuideType } {
  let left = types.map((t) => ({ t, a: typeAnswers(t.name) }));
  const settled = settledDims(types);
  const short = shortLabels(types);
  const questions: TypeQuestion[] = [];
  const title = productName.toLowerCase();
  const inTitle = (v: string) => v !== "" && v.toLowerCase().split(" + ").every((w) => title.includes(w));
  for (const d of DIMS) {
    const values = [...new Set(left.map((x) => x.a[d.id] ?? ""))]; // types run from most to least common
    const value = values.includes(answers[d.id]) ? answers[d.id] : values[0];
    // "Standard" material on Metal Business Cards would mislead, so that answer asks us to suggest one instead.
    const none = d.id !== "style" && d.id !== "for" && values.some(inTitle) ? "Not sure, suggest one" : d.none;
    if ((values.length > 1 || values[0]) && !settled.has(d.id)) questions.push({ id: d.id, label: d.label, value, choices: values.map((v) => ({ value: v, label: short(d.id, v, none) })) });
    left = left.filter((x) => (x.a[d.id] ?? "") === value);
  }
  return { questions, type: left[0].t };
}

/** The three type questions most types actually answer. The rest sit under "More options" so the form stays short. */
export function mainTypeQuestions(types: GuideType[]): string[] {
  const share = new Map<string, number>();
  for (const t of types) for (const id of Object.keys(typeAnswers(t.name))) share.set(id, (share.get(id) ?? 0) + 1);
  const settled = settledDims(types);
  return [...share].filter(([id]) => !settled.has(id)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => id);
}

/** Questions the chosen type has already answered ("Embroidered" settles the printing method), by question label. */
const SETTLED: [label: RegExp, words: RegExp][] = [
  [/printing method|logo go on/i, /embroidered|engraved|sublimation|dtf|embossed/i],
  [/lamination/i, /\bmatt\b|glossy|laminated|velvet/i],
  [/^product colour/i, /\b(black|white|brown|coloured|transparent|silver or gold)\b/i],
  [/corners/i, /\bround\b|rounded|oval|custom shape|heart|die-cut|hexagon|star/i],
  [/special printing/i, /foil|spot uv|embossed/i],
  [/how should it open/i, /magnetic|drawer/i],
  [/print colours|print area|printing on the bag|^printing$/i, /unprinted|full colour|single colour/i],
];

/** The product's own questions that still matter for the chosen type. A printed type can't be ordered with "No printing". */
export function askOptions(options: OptionGroup[], typeName: string): OptionGroup[] {
  const printed = /(^|, )printed/i.test(typeName);
  return options
    .filter((g) => !SETTLED.some(([label, words]) => label.test(g.label) && words.test(typeName)))
    .map((g) => {
      const choices = printed ? g.choices.filter((c) => c.label !== "No printing") : g.choices;
      return choices.length && choices.length < g.choices.length ? { ...g, choices } : g;
    });
}

/** Design and delivery come last, after quantity, as on other print sites. */
export const isLastQuestion = (g: { label: string }) => /^(your design|when do you need it)/i.test(g.label);
