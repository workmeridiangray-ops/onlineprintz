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

  // ── Batch 2 (Parts 2 and 12 of the PrintHaus image set) ─────────────────────
  "3d-raised-and-embossed-sticker": "raised-botanical-embossed-sticker-set.jpg",
  "business-cards-f-and-b": "printhaus-geometric-business-cards-front-and-back.jpg",
  "business-cards-h-and-b": "printhaus-geometric-business-cards-front-and-back.jpg",
  "candle-labels": "botanical-candle-labels-on-unbranded-jars.jpg",
  "custom-ribbon": "sweet-little-things-gift-ribbon.jpg",
  "custom-roll-up-standees": "teal-roll-up-standees-two-sizes.jpg",
  "custom-round-sticker": "botanical-round-sticker-size-guide.jpg",
  "hang-tags": "botanical-folded-fashion-hang-tags.jpg",
  "holographic-stickers": "rainbow-holographic-cosmic-floral-stickers.jpg",
  "kraft-candle-labels": "botanical-kraft-candle-labels.jpg",
  "premium-thank-you-cards": "spot-uv-botanical-thank-you-cards.jpg",
  "rigid-envelope": "rigid-envelope-size-comparison-guide.jpg",
  "roll-on-bottle-labels": "roll-on-bottle-labels-size-guide.jpg",
  "spot-uv-hang-tags": "botanical-fashion-hang-tags-with-spot-uv.jpg",
  "spot-uv-thank-you-cards": "spot-uv-botanical-thank-you-cards.jpg",
  "standard-business-cards": "standard-business-cards-size-and-material-guide.jpg",

  // ── Batch 3 (Parts 3, 6 and 7 of the PrintHaus image set) ───────────────────
  "brown-printed-tape": "brown-geometric-printed-tape-rolls.jpg",
  "custom-packaging-tape": "clear-decorative-packaging-tape.jpg",
  "custom-paper-cups": "citrus-botanical-custom-paper-cups.jpg",
  "danglers": "gloss-and-matte-promotional-danglers.jpg",
  "door-hangers": "indigo-celestial-guesthouse-door-hangers.jpg",
  "foil-stickers": "citrus-and-wheat-foil-bakery-stickers.jpg",
  "foil-stickers-f-and-b": "citrus-and-wheat-foil-bakery-stickers.jpg",
  "foil-stickers-h-and-b": "citrus-and-wheat-foil-bakery-stickers.jpg",
  "glow-in-the-dark-stickers": "glow-in-the-dark-star-moon-planet-and-leaf-stickers.jpg",
  "jamlabels-pfd": "jam-bottle-labels-size-comparison-guide.jpg",
  "kraft-paper-mailer-envelopes": "kraft-paper-mailer-envelopes-artfully-arranged.jpg",
  "label-applicator-guide": "label-applicator-guide-size-comparison.jpg",
  "large-glass-stickers": "large-abstract-glass-stickers.jpg",
  "luxury-foil-paper-bags": "luxury-foil-paper-bags-flat-lay.jpg",
  "paper-food-tray": "geometric-paper-food-tray-showcase.jpg",
  "premium-luggage-tags": "make-it-yours-custom-pvc-luggage-tags.jpg",
  "spicepicklelabel-pfb": "illustrated-spice-and-pickle-labels.jpg",
  "tent-cards": "freestanding-tabletop-tent-cards.jpg",

  // ── Batch 4 (Parts 5, 8, 11 and 13 of the PrintHaus image set) ──────────────
  "certificates": "batch4-01.jpg",
  "corner-and-edge-protectors": "batch4-02.jpg",
  "custom-wrapping-paper-rolls": "batch4-03.jpg",
  "economical-labels-f-and-b": "batch4-04.jpg",
  "economical-labels-h-and-b": "batch4-04.jpg",
  "economical-perfume-oils": "batch4-04.jpg",
  "foil-thank-you-cards": "batch4-05.jpg",
  "gadget-stickers": "batch4-06.jpg",
  "laptop-and-gadget-stickers": "batch4-06.jpg",
  "glass-bottle-labels": "batch4-07.jpg",
  "premium-shiny-labels": "batch4-08.jpg",
  "premium-shiny-labels-h-and-b": "batch4-08.jpg",
  "shiny-labels-perfume": "batch4-08.jpg",
  "transparent-printed-tape": "batch4-09.jpg",
  "transparent-size-stickers": "batch4-10.jpg",
  "transparent-stickers": "batch4-10.jpg",
  "tri-fold-brochure": "batch4-11.jpg",
  "waterproof-healthbeauty": "batch4-12.jpg",
  "whitetape": "batch4-13.jpg",

  // ── Batch 5 (Part 4 of the PrintHaus image set) ─────────────────────────────
  "custom-logo-keychains": "batch5-01.jpg",
  "custom-shape-magnets": "batch5-02.jpg",
};
