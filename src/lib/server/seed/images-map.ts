/**
 * Seed product photos — high-confidence matches from the AI-generated PrintHaus image set
 * (Drive folder "PRINTYY"), picked where the image's description fully matched the product
 * name. Bundled under seed/ so Next.js ships them with the deployed functions (see
 * outputFileTracingIncludes in next.config.ts). Applied once per product by applyImagesOnce()
 * in store.ts — only when the product has no photos yet, so admin-uploaded photos always win.
 */
export const SEED_IMAGES: Record<string, string> = {
  "3d-dome-stickers": "3d-dome-stickers-hero-assortment.jpg",
  "bi-fold-brochure": "bloom-studio-botanical-bi-fold-brochure.jpg",
  "custom-bookmarks": "botanical-bookmarks-with-a-closed-book.jpg",
  "custom-bubble-courier-envelope": "blue-orbit-bubble-courier-envelope.jpg",
  "custom-frosted-zipper-bags": "blank-frosted-zipper-bags-arranged-artistically.jpg",
  "food-box-sleeves-f-and-b": "artful-food-box-sleeves-in-botanical-designs.jpg",
  "gift-voucher": "bloom-room-floral-gift-voucher.jpg",
  "honey-labels": "bee-and-wildflower-honey-labels.jpg",
  "paper-bags": "blush-and-burgundy-boutique-paper-bags.jpg",
  "paper-bags-f-and-b": "blush-and-burgundy-boutique-paper-bags.jpg",
  "paper-bags-hb": "blush-and-burgundy-boutique-paper-bags.jpg",
  "premium-paper-bags": "blush-and-burgundy-boutique-paper-bags.jpg",
  "tuck-top-box": "bold-orange-cobalt-tuck-top-box.jpg",
  "wrapping-paper": "airy-fruit-and-leaf-wrapping-paper-roll.jpg",
  "wrapping-paper-hb": "airy-fruit-and-leaf-wrapping-paper-roll.jpg",
};
