import type { Category, GuideType, Product } from "@/lib/types";
import { QUOTE_QUESTIONS } from "./quote-questions";
import data from "./quote-products.json";

/** Extra top-level categories these products need. */
export const QUOTE_CATEGORIES: Category[] = [
  { id: "apparel-bags", name: "Apparel & Bags", blurb: "Custom T-shirts, hoodies, uniforms, caps and bags with your logo" },
  { id: "gifts-office", name: "Gifts & Office", blurb: "Mugs, bottles, pens, ID cards, awards, photo gifts and welcome kits" },
];

type Row = { slug: string; name: string; category: string; subcategory: string; art: string; description: string; types: GuideType[] };

export const quoteProducts = (): Product[] =>
  (data as Row[]).map((r) => ({
    slug: r.slug,
    name: r.name,
    category: r.category,
    subcategory: r.subcategory,
    tagline: r.types.length > 1 ? `${r.types.length} types · made to order` : "Made to order",
    description: r.description,
    // Set per job in the quote.
    hsn: "",
    gstRate: 18,
    moq: 1,
    qtyPresets: QUOTE_QUESTIONS[r.slug]?.qty ?? [100, 250, 500, 1000],
    dispatchDays: "",
    options: QUOTE_QUESTIONS[r.slug]?.options ?? [],
    notePrompt: QUOTE_QUESTIONS[r.slug]?.note,
    pricing: { model: "guide", types: r.types },
    weightPerUnitG: 0,
    art: r.art as Product["art"],
    // Drafts: the owner publishes them from Admin → Products.
    active: false,
    images: [],
  }));

/** Types shipped earlier whose features belong to another product ("LED" on a carton). Removed from existing stores once. */
export const MISREAD_TYPES: Record<string, string[]> = {
 "custom-scarves-and-mufflers": [
  "Fabric, magic",
  "Zip"
 ],
 "backpacks-duffels-and-laptop-bags": [
  "Duffel bag, roll",
  "Backpack, duffel bag, roll",
  "Duffel bag, folded, travel",
  "Duffel bag, roll, custom shape",
  "Roll",
  "Self-adhesive, insulated"
 ],
 "special-business-cards": [
  "Shipping",
  "Pocket, metal, drawer"
 ],
 "notebooks-diaries-and-planners": [
  "Hardcover, food",
  "Journal, LED",
  "Photo, food",
  "Planner, LED",
  "Premium, sheet",
  "Roll, photo",
  "Sheet",
  "Sheet, coloured",
  "Sheet, diary",
  "Sheet, faux leather",
  "Sheet, faux leather, magnetic",
  "Sheet, QR or NFC",
  "Sheet, recycled",
  "Sheet, recycled, faux leather",
  "Sheet, recycled, wood",
  "Sheet, textured, faux leather",
  "Sheet, textured, perforated",
  "Sheet, wood"
 ],
 "custom-calendars": [
  "Pocket, photo, LED",
  "Wood, desk, food",
  "Wood, drawer"
 ],
 "rubber-stamps-and-seals": [
  "Food, wedding and event",
  "Roll, self-inking, large"
 ],
 "letter-sheets-and-note-cards": [
  "Shipping",
  "Drawer",
  "Folded, shipping"
 ],
 "bottles-flasks-and-tumblers": [
  "With pen drive, metal"
 ],
 "gift-sets-and-welcome-kits": [
  "Folded",
  "Kit, gift set, LED",
  "Kit, gift set, stapled"
 ],
 "home-and-living-gifts": [
  "Folded",
  "Folded, slim",
  "Lunch box, folded",
  "Personal care, premium, folded"
 ],
 "folded-and-special-flyers": [
  "Desk",
  "Safety"
 ],
 "folded-and-waterproof-menus": [
  "LED"
 ],
 "custom-printed-pens": [
  "Pre-inked"
 ],
 "canvas-and-wall-art-prints": [
  "Tote, fabric"
 ],
 "mesh-event-and-special-banners": [
  "Zip"
 ],
 "roll-floor-and-special-stickers": [
  "LED",
  "Tuck top"
 ],
 "phone-cases-and-tech-accessories": [
  "Drawer",
  "Mouse, folded",
  "Roll, matt",
  "Tank top"
 ],
 "food-handle-and-slim-product-boxes": [
  "Desk",
  "Mirror",
  "Printed, LED",
  "Roll",
  "Roll, printed",
  "Roll, slim",
  "Sheet, transparent"
 ],
 "kraft-and-handle-paper-bags": [
  "Tuck top"
 ],
 "corrugated-shipping-boxes": [
  "Floor",
  "LED",
  "Premium, QR or NFC",
  "Printed, LED"
 ],
 "compostable-food-containers": [
  "Plates, printed, desk",
  "Reflective",
  "Reflective, printed",
  "Ruled, recycled, sugarcane"
 ],
 "gift-and-hamper-boxes": [
  "Recycled, desk",
  "Roll, embossed, wedding and event",
  "Zip"
 ],
 "ripple-clear-and-special-cups": [
  "Desk",
  "Kraft, wall, food",
  "Removable, food",
  "Ruled, 3 ply",
  "Wall, food"
 ],
 "jute-cotton-and-canvas-bags": [
  "Oval, floor"
 ],
 "slim-takeaway-boxes": [
  "Roll"
 ],
 "special-ribbons-and-sleeves": [
  "Pre-inked, gadget",
  "Softcover, printed"
 ],
 "pizza-boxes": [
  "Sheet"
 ],
 "printed-food-wrapping-paper": [
  "Twisted handle",
  "White, twisted handle"
 ],
 "kraft-and-pvc-printed-tape": [
  "Printed, flat handle, shipping"
 ],
 "box-inserts-and-dividers": [
  "Desk",
  "Desk, food"
 ]
};
