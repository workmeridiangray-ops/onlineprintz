/**
 * Hand-written product introductions, keyed by slug. Applied once to existing catalogs
 * (only where a product still has its original generic description, so admin edits win)
 * and used for fresh installs. The "Materials", "How to order" and "Artwork" sections on
 * the product page are generated live from each product's options — see lib/product-copy.ts.
 */
export const PRODUCT_DESCRIPTIONS: Record<string, string> = {
  // ── Product labels ──────────────────────────────────────────────────────────
  "address-labels":
    "Pre-printed address and return labels that save you writing the same details on every parcel, envelope and invoice. Add your business name, address, logo and contact number once, and peel-and-stick from then on — a small touch that makes every shipment look professional.",
  "bottle-and-jar-labels":
    "Labels sized and shaped for bottles, jars and tubs — pickles, sauces, oils, spices, creams and more. Choose a material that suits your product and storage, and give your packaging a clean, shelf-ready finish that tells customers exactly what's inside.",
  "candle-labels":
    "Labels made for candle jars, tins and votives — with room for your brand, fragrance name, burn time and safety notes. Printed in sharp colour on materials that hold up to handling, so your candles look as good on the shelf as they smell.",
  "coffee-tea-labels":
    "Labels for coffee bags, tea pouches, tins and jars. Show off your blend, roast level, origin and brewing instructions with crisp print that sticks firmly to paper, foil and plastic packaging.",
  "container-labels-packed-f-and-b":
    "Labels for packed food and beverage containers — tubs, boxes, cups and lids. Ideal for cloud kitchens, bakeries, sweet shops and packaged-food brands that need clear product names, ingredients, dates and FSSAI details on every pack.",
  "dry-fruit-labels":
    "Labels for dry fruit, nut and mithai boxes, jars and pouches. Perfect for festive gifting and retail packs — add your brand, product name, weight and best-before details in a finish that feels premium.",
  "economical-labels-h-and-b":
    "Budget-friendly labels for health and beauty products — soaps, creams, oils and small cosmetic packs. A practical choice when you need a large number of clean, well-printed labels without paying for premium materials.",
  "economical-labels-f-and-b":
    "Budget-friendly labels for food and beverage packs — jars, pouches, boxes and containers. The practical choice for everyday products and high-volume runs where cost per label matters most.",
  "food-service-labels":
    "Labels for restaurants, cafés, caterers and cloud kitchens — for takeaway boxes, bags, cups and containers. Brand your deliveries, mark items and seal orders so every meal leaves your kitchen looking finished.",
  "glass-bottle-labels":
    "Labels designed for glass bottles — juices, kombucha, sauces, oils, perfumes and more. Choose clear or opaque materials for a no-label look or a bold printed panel, with adhesive that grips glass firmly.",
  "health-and-beauty-labels":
    "Labels for skincare, haircare, cosmetics and wellness products — bottles, tubes, jars and boxes. Present your brand, ingredients and usage directions with crisp print on materials chosen for products that live in bathrooms and handbags.",
  "honey-labels":
    "Labels for honey jars and bottles, from small batch to retail range. Showcase the source, flower variety, weight and your brand story with sharp print that sticks well to glass and plastic.",
  "industrial-hi-adhesive-labels":
    "Extra-strong adhesive labels for industrial use — machinery, equipment, cartons, drums and tools. Made to stay put on tough, uneven or textured surfaces where ordinary labels peel off.",
  "kraft-candle-labels":
    "Natural kraft paper labels for candles — perfect for an earthy, handmade or eco-friendly look. Pairs beautifully with amber jars, tins and minimal branding.",
  "premium-stickers-and-labels":
    "Our top-tier stickers and labels for brands that want packaging to feel special. Choose from premium materials and finishes that look richer, feel better in the hand and last longer.",
  "premium-shiny-labels-h-and-b":
    "Glossy, eye-catching labels for health and beauty products. A high-shine finish that makes colours pop on bottles, jars and tubes and gives your range a polished, retail-ready look.",
  "product-labels":
    "All-purpose product labels for almost anything you sell — jars, bottles, boxes, pouches and bags. Pick the size, shape and material that suits your packaging, and get sharp, vibrant labels that make your product look ready for the shelf.",
  "roll-on-bottle-labels":
    "Small, precisely sized labels for roll-on bottles — attars, perfume oils, essential oils and aromatherapy blends. Clear print even at tiny sizes, made to wrap neatly around narrow bottles.",
  "premium-shiny-labels":
    "High-gloss labels with a striking, shiny finish. Ideal for products that need to stand out on a crowded shelf — colours look deeper and the surface catches the light.",
  "textured-labels":
    "Premium textured-paper labels with a tactile, crafted feel. Popular with wine, spirits, gourmet foods, candles and luxury goods where the label itself needs to feel expensive.",
  "void-tamper-proof-label":
    "Security labels that leave a visible \"VOID\" pattern behind if anyone tries to peel them off. Use them to seal boxes, protect warranties and show customers their product hasn't been opened or tampered with.",
  "warning-labels":
    "Clear, durable labels for safety warnings, handling instructions and compliance notices — \"Fragile\", \"Handle with care\", hazard symbols and more. Built to stay readable on cartons, equipment and products.",
  "warranty-labels":
    "Labels for warranty seals, serial numbers and service dates on electronics, appliances and equipment. Helps you track warranties and discourage unauthorised opening or repair.",
  "water-and-oil-proof-labels-packed-f-and-b":
    "Labels that resist water, oil and grease — made for packed foods, sauces, oils, dairy and refrigerated products. They stay clean, readable and stuck on even with damp or oily handling.",
  "white-ink-product-labels":
    "Labels printed with an opaque white ink layer, so colours stay bright on clear, kraft or coloured surfaces. Perfect for a modern, premium look on transparent bottles and jars.",
  "transparent-white-ink-labels-packed-f-and-b":
    "Clear labels with white-ink backing for food and beverage packs — your design appears printed directly on the jar or bottle. A clean, premium \"no-label\" look for packaged foods and drinks.",

  // ── Boxes & packaging ───────────────────────────────────────────────────────
  "custom-agarbatti-incense-stick-box":
    "Long, slim printed boxes made for agarbatti, incense sticks and dhoop. Choose your size and board finish to give your fragrance brand a neat, retail-ready pack.",
  "custom-cosmetic-boxes":
    "Printed boxes for cosmetics and skincare — serums, creams, lipsticks, perfumes and gift sets. Strong board, sharp print and premium finishes like spot UV and foil turn your product into a gift-worthy package.",
  "brown-printed-tape":
    "Brown packaging tape printed with your logo or message. Seals your cartons securely while branding every parcel — and makes tampering easy to spot.",
  "candle-box":
    "Printed boxes sized for candle jars and tins. Protects the glass in transit and gives your candles a finished, gift-ready presentation on shelves and at your doorstep.",
  "candle-dust-cover":
    "Printed paper covers that sit on top of candle jars to keep dust out and show off your brand. An inexpensive way to make every candle look finished and premium.",
  "custom-collapsible-rigid-box":
    "Luxury rigid boxes that fold flat for storage and shipping, then open into a sturdy, premium gift box. Ideal for hampers, apparel, corporate gifts and high-value products.",
  "custom-ribbon":
    "Ribbon printed with your logo or message — for gift wrapping, hampers, bouquets and packaging. A simple finishing touch that makes your brand part of the unboxing.",
  "paper-box-monocarton-bulk":
    "Printed paper boxes (monocartons) at bulk pricing — for brands packaging larger quantities of a single product. Same quality board and print, with a lower cost per box at volume.",
  "custom-paper-boxes":
    "Printed paper product boxes in a range of sizes and board finishes — for cosmetics, food, accessories, electronics and gifts. Your design on every side, with sharp colour and a clean fold.",
  "food-box-container-labels":
    "Labels for food boxes and containers — great for sealing takeaway packs, naming dishes and adding your brand to plain packaging.",
  "paper-food-tray":
    "Printed food-grade paper trays for street food, snacks, fries, desserts and café service. Branded serving with a finish that's safe for direct food contact.",
  "box-with-handle":
    "Printed boxes with a built-in carry handle — perfect for sweets, bakery items, gifts and takeaway. Easy for customers to carry, and a great canvas for your brand.",
  "kraft-paper-product-box":
    "Product boxes made from natural kraft board — an eco-friendly, earthy look for handmade, organic and sustainable brands.",
  "full-print-corrugated-mailer-box":
    "Strong corrugated mailer boxes printed edge to edge. Built for e-commerce shipping, subscription boxes and PR kits — your parcel becomes the first impression of your brand.",
  "custom-medicine-and-pharma-box":
    "Printed boxes for medicines, nutraceuticals, ayurvedic and pharma products. Clear space for composition, dosage, batch and regulatory details, on board that protects what's inside.",
  "custom-packaging-tape":
    "Packaging tape printed with your logo, website or message — brand every carton you ship while sealing it securely.",
  "package-sleeves-h-and-b":
    "Printed sleeves that slide over boxes and packs for health and beauty products. An affordable way to brand plain packaging, show product details, or create gift sets.",
  "food-box-sleeves-f-and-b":
    "Printed sleeves that wrap around food boxes and containers — for bakeries, sweet shops, cloud kitchens and gourmet brands. Branding and product details without printing the whole box.",
  "custom-paper-cups":
    "Paper cups printed with your brand — for cafés, events, offices and corporate gifting. Every cup becomes a walking advertisement.",
  "custom-perfume-attar-boxes":
    "Elegant printed boxes for perfumes and attars. Premium board and finishes like foil and spot UV give your fragrance the luxury presentation it deserves.",
  "tray-liners-placemats":
    "Printed paper tray liners and placemats for restaurants, cafés and food courts — keep trays clean and use the space for your menu, offers or brand story.",
  "popcorn-box":
    "Printed popcorn boxes for cinemas, events, parties, kids' birthdays and snack stalls. Fun, branded and ready to fill.",
  "corrugated-mailer-box-single-color":
    "Sturdy corrugated mailer boxes printed in a single colour — a cost-effective way to ship in branded boxes. Ideal for e-commerce sellers moving to custom packaging.",
  "soap-boxes":
    "Printed boxes sized for handmade and bar soaps. Show your brand, ingredients and fragrance while protecting the soap on shelves and in shipping.",
  "transparent-printed-tape":
    "Clear packaging tape printed with your logo or message — a subtle, professional way to brand cartons and parcels.",
  "tuck-top-box":
    "Classic tuck-top boxes with a fold-in lid — easy to pack, easy to open. Suits cosmetics, accessories, small electronics, gifts and retail products.",
  "wrapping-paper":
    "Gift wrapping paper printed with your own design or logo. Turn every purchase into a branded gift — great for boutiques, gift shops and festive packaging.",
  "custom-wrapping-paper-rolls":
    "Custom-printed wrapping paper on rolls, for stores that wrap gifts and orders every day. Your pattern or logo, ready to cut to any size at the counter.",

  // ── Stickers ────────────────────────────────────────────────────────────────
  "arch-shape-sticker":
    "Stickers cut in an elegant arch shape — a stylish choice for product labels, jar tops, candles and boutique packaging.",
  "bulk-stickers":
    "Stickers at bulk pricing for large runs — packaging seals, giveaways, campaigns and product labelling. The same sharp print, with a lower cost per sticker at volume.",
  "custom-shape-stickers":
    "Stickers cut precisely to any shape you want — your logo, a mascot, a product outline or any custom design. A fun, memorable way to put your brand on laptops, bottles, packaging and more.",
  "3d-dome-stickers":
    "Stickers topped with a clear, raised resin dome that gives a glossy 3D look and a soft, cushioned feel. Popular for logos on products, electronics, nameplates and promotional items.",
  "dtf-transfer-stickers-for-fabrics":
    "DTF (direct-to-film) transfers you press onto fabric with heat — T-shirts, hoodies, bags, caps and uniforms. Vibrant, flexible prints that stretch with the fabric and survive washing.",
  "edge-seal-stickers-f-and-b":
    "Seal stickers that wrap over the edge of food boxes, bags and containers — closing the pack and showing it hasn't been opened. Ideal for deliveries and takeaway.",
  "foil-stickers-f-and-b":
    "Stickers with metallic foil accents for food and beverage packaging — sweets, gifting boxes, bakery and gourmet products. Adds a festive, premium shine.",
  "foil-stickers-h-and-b":
    "Stickers with gold or silver foil detailing for health and beauty products. A luxurious finish for cosmetics, perfumes and skincare packaging.",
  "foil-stickers":
    "Stickers with real metallic foil — gold, silver and more — for logos, seals and premium packaging. Catches the light and instantly feels high-end.",
  "front-adhesive-reverse-stickers":
    "Stickers with the adhesive on the printed side, made to be applied on the inside of glass so they read from outside. Perfect for shop windows, car windscreens and glass doors.",
  "die-cut-stickers-cut-to-shape":
    "Stickers cut exactly around the outline of your design, with no extra border. Clean, professional and perfect for logos, illustrations and merchandise.",
  "gadget-stickers":
    "Stickers made for phones, laptops, power banks and gadgets — durable, easy to apply and great for branding devices or giving away as merchandise.",
  "window-glass-stickers":
    "Stickers for shop windows, glass doors and partitions — display your logo, timings, offers or decorative designs on glass.",
  "glow-in-the-dark-stickers":
    "Stickers that glow in the dark after absorbing light. Fun for kids' products and events, and useful for safety markings, switches and exit signs.",
  "heart-shape-stickers":
    "Heart-shaped stickers for thank-you notes, gifting, weddings, Valentine's packaging and anything made with love.",
  "holographic-stickers":
    "Stickers on holographic material that shimmer with rainbow colours as they catch the light. Eye-catching for packaging, merchandise and security seals.",
  "ink-transfer-a4-and-a3-sheets":
    "Ink transfer sheets in A4 and A3 sizes — rub or press the design onto a surface and only the ink stays behind, with no visible sticker edge. Great for decorating glass, wood, candles and gifts.",
  "ink-transfer-stickers":
    "Transfer stickers that leave only your printed design on the surface — no background film. A painted-on look for candles, jars, glass, mugs and handmade products.",
  "kraft-paper-stickers":
    "Natural brown kraft paper stickers for an earthy, handmade or eco-friendly look. Perfect for organic products, bakeries and sustainable packaging.",
  "laptop-and-gadget-stickers":
    "Durable stickers designed for laptops and gadgets — great for brand merchandise, events, startups and fan giveaways.",
  "large-glass-stickers":
    "Large-format stickers for glass storefronts, office cabins and partitions — big, bold graphics for branding, privacy or decoration.",
  "luxury-metal-stickers":
    "Thin metallic stickers that look like engraved metal nameplates. A premium way to brand jewellery boxes, electronics, furniture, bottles and luxury packaging.",
  "one-time-use-stickers":
    "Fragile stickers that tear apart if removed — ideal as tamper-evident seals for boxes, deliveries and product packaging.",
  "oval-stickers":
    "Oval stickers for labels, seals and logos — a classic shape for jars, bottles, wine, candles and gourmet products.",
  "retro-reflective-stickers":
    "Reflective stickers that shine brightly when hit by headlights or torchlight. Used for vehicles, helmets, safety gear and signage that must be seen at night.",
  "round-edge-square-and-rectangle-stickers":
    "Square and rectangle stickers with softly rounded corners — a modern, friendly shape for labels, branding and packaging.",
  "custom-round-sticker":
    "Round stickers in your choice of size and material — the go-to shape for logos, packaging seals, thank-you stickers and product labels.",
  "scallop-stickers":
    "Stickers with a scalloped (wavy) edge — a charming, vintage-style shape for bakeries, gifting, boutiques and handmade brands.",
  "custom-seal-stamp-sticker":
    "Stickers designed to look like a classic wax seal or stamp. Add an elegant finishing touch to invitations, envelopes and gift packaging.",
  "seal-stickers-packed-f-and-b":
    "Seal stickers for packed food and beverage products — close bags, boxes and containers neatly while showing your brand.",
  "edge-seal-stickers":
    "Stickers that fold over the edge of a box, bag or envelope to seal it — branding and tamper evidence in one.",
  "silver-and-gold-vinyl-stickers":
    "Vinyl stickers on metallic silver or gold material for a rich, reflective look. Durable and water-resistant — great for premium products and outdoor use.",
  "3d-raised-and-embossed-sticker":
    "Stickers with raised, embossed detailing you can feel. Gives logos and labels a textured, premium finish.",
  "square-and-rectangle-stickers":
    "Square and rectangle stickers in many sizes — versatile for product labels, packaging, branding and information stickers.",
  "standard-economical-stickers":
    "Our most affordable stickers, printed on standard paper stock. Ideal for high-volume use — giveaways, packaging seals, pricing and everyday labelling.",
  "starburst-stickers":
    "Starburst-shaped stickers that grab attention — perfect for offers, \"New\", \"Sale\" and promotional callouts on packaging and products.",
  "multiple-stickers-in-sheets":
    "Several sticker designs printed together on one sheet — great for sticker packs, kids' products, merchandise and labelling sets.",
  "machine-sticker-durable":
    "Durable stickers for machines and equipment — for model plates, instructions, branding and warnings that need to last in workshops and factories.",
  "transparent-size-stickers":
    "Clear stickers for sizes, variants and small product details — they blend into the packaging and show only the text.",
  "transparent-stickers":
    "Clear stickers that let the surface show through, so your design looks printed directly onto glass, plastic or packaging.",
  "vehicle-bumper-stickers":
    "Weatherproof stickers for car and bike bumpers — for brand promotion, slogans, campaigns and fun messages that survive sun and rain.",
  "premium-vinyl-water-proof-and-durable":
    "Premium vinyl stickers that are waterproof, scratch-resistant and built to last indoors or outdoors. Ideal for bottles, laptops, vehicles and products that get handled a lot.",
  "wall-stickers":
    "Large decorative and branding stickers for walls — for offices, cafés, shops, schools and homes.",
  "white-ink-clear-stickers":
    "Clear stickers with white-ink printing, so your design stands out boldly on glass, bottles and dark surfaces.",
  "thin-film-stickers":
    "Thin film stickers that sit flat and smooth on the surface for a neat, almost printed-on finish. A great indoor option for packaging and products.",

  // ── Promotional & gifts ─────────────────────────────────────────────────────
  "button-badges":
    "Round pin-back button badges with your design — for events, campaigns, schools, fan merchandise and corporate branding.",
  "custom-bookmarks":
    "Printed bookmarks for bookstores, authors, libraries, schools and brand giveaways. A useful keepsake that keeps your name in front of readers.",
  "car-magnet-stickers":
    "Magnetic signs for cars that you can put on and take off whenever you like — no glue, no residue. Ideal for delivery vehicles, home businesses and temporary promotions.",
  "disposable-coasters":
    "Printed paper coasters for cafés, bars, restaurants, hotels and events — protect tables and promote your brand with every drink.",
  "custom-desk-organiser":
    "A branded desk organiser for pens, cards and stationery — a practical corporate gift that stays on desks for years.",
  "custom-logo-keychains":
    "Keychains with your logo or design — affordable giveaways for events, corporate gifting, real estate, automobiles and merchandise.",
  "custom-shape-magnets":
    "Fridge magnets cut to any shape — for restaurants, delivery services, tourism, events and souvenirs that stay in customers' homes.",

  // ── Marketing & signage ─────────────────────────────────────────────────────
  "premium-banners":
    "Large-format banners for shops, events, exhibitions and promotions. Bold, vibrant print on durable material that's easy to hang indoors or out.",
  "bi-fold-brochure":
    "A brochure folded once into four panels — perfect for company profiles, product catalogues, menus and service overviews.",
  "danglers":
    "Hanging point-of-sale displays that dangle from ceilings or shelves to grab shoppers' attention — great for offers, new launches and in-store branding.",
  "door-hangers":
    "Printed cards that hang on door handles — for hotels, real estate, local services, food delivery and neighbourhood promotions.",
  "event-flyers-and-leaflets":
    "Flyers and leaflets for events — concerts, exhibitions, sales, workshops and openings. Get the word out with eye-catching print.",
  "flyers-and-leaflets-bulk":
    "Flyers and leaflets at bulk pricing — for door-to-door campaigns, newspaper inserts and large promotions where volume matters.",
  "flyers-and-leaflets":
    "Single-sheet flyers and leaflets for promotions, menus, offers and announcements. Fast, affordable and effective marketing.",
  "single-leaf-foam-board-menu":
    "Restaurant and café menus printed on rigid foam board — sturdy, easy to wipe and long-lasting on counters and tables.",
  "foam-board-signs":
    "Lightweight, rigid foam board signs for shops, offices, events and exhibitions — directional signs, notices and displays.",
  "gift-voucher":
    "Printed gift vouchers and gift cards for salons, spas, restaurants, retail stores and services. Encourage gifting and bring new customers in.",
  "leaflets-f-and-b":
    "Leaflets for food and beverage businesses — menus, delivery flyers, offers and new launches for restaurants, cafés and cloud kitchens.",
  "luxury-promo-cards":
    "Thick, premium promotional cards for launches, VIP invitations, discount offers and loyalty programmes.",
  "posters":
    "Posters for promotions, events, décor and announcements — vibrant print in a range of sizes.",
  "premium-adhesive-posters":
    "Self-adhesive posters that stick directly to walls, glass and boards — no frame, tape or pins needed.",
  "custom-roll-up-standees":
    "Portable roll-up standees that set up in seconds — for exhibitions, events, store entrances, seminars and product launches.",
  "tent-cards":
    "Folded tent cards that stand on tables and counters — for menus, offers, table numbers, QR codes and event information.",
  "tri-fold-brochure":
    "A brochure folded twice into six panels — ideal for detailed product information, service menus, travel guides and company profiles.",

  // ── Ready to ship (unprinted) ───────────────────────────────────────────────
  "black-courier-poly-bags-not-printed":
    "Plain black, tamper-evident courier bags with a strong self-seal strip. Opaque, waterproof and ideal for shipping apparel and e-commerce orders.",
  "corner-and-edge-protectors":
    "Protectors that shield the corners and edges of boxes, frames, furniture and fragile goods during shipping and handling.",
  "corrugated-mailer-box-not-printed":
    "Plain corrugated mailer boxes — sturdy, easy to assemble and ready to ship. A reliable everyday box for e-commerce orders.",
  "draw-string-bags-not-printed":
    "Plain drawstring pouches for jewellery, accessories, gifts and storage. Simple, reusable packaging that's easy to open and close.",
  "frosted-zipper-bags-not-printed":
    "Frosted, semi-transparent zip-lock bags for apparel, accessories and small products. Resealable and gives a premium look.",
  "kraft-paper-mailer-envelopes-not-printed":
    "Plain kraft paper mailer envelopes — an eco-friendly way to ship documents, apparel, books and flat items.",
  "label-applicator-guide":
    "A guide tool that helps you apply labels straight and in the same position on every jar, bottle or box — faster, neater labelling.",
  "courier-poly-bags-pod-not-printed":
    "Plain courier bags with a POD (proof-of-delivery) pocket to hold your invoice or shipping slip. Tamper-evident and waterproof.",
  "round-neck-t-shirt-not-printed":
    "Plain round-neck T-shirts — the blank base for your own printing, uniforms, events and merchandise.",
  "silver-bubble-poly-bags-not-printed":
    "Metallic silver bags with bubble lining that cushion and protect fragile items like cosmetics, electronics and accessories in transit.",
  "stand-up-zip-pouch-not-printed":
    "Plain stand-up pouches with a zip lock — for snacks, coffee, tea, spices, dry fruits and more. They stand on shelves and reseal after opening.",
  "white-bubble-envelope-not-printed":
    "White envelopes with bubble lining to protect delicate items like jewellery, electronics and cosmetics during shipping.",

  // ── Bags & courier packaging ────────────────────────────────────────────────
  "black-custom-courier-poly-bags-with-pod":
    "Black courier bags printed with your branding, with a POD pocket for the invoice. Tamper-evident and waterproof — branded shipping for e-commerce stores.",
  "custom-bubble-courier-envelope":
    "Bubble-lined courier envelopes printed with your brand — protect fragile items while making a memorable first impression.",
  "custom-silver-bubble-poly-bags":
    "Silver bubble bags printed with your branding. Premium-looking protective packaging for cosmetics, electronics and accessories.",
  "custom-frosted-zipper-bags":
    "Frosted zip-lock bags printed with your logo — premium, resealable packaging for apparel, accessories and lifestyle products.",
  "d-cut-handle-bags":
    "Bags with a die-cut \"D\" handle — lightweight and cost-effective for retail stores, exhibitions and events.",
  "draw-string-bags":
    "Drawstring pouches printed with your brand — reusable packaging for jewellery, accessories, gifts and merchandise.",
  "luxury-foil-paper-bags":
    "Premium paper bags with metallic foil branding — for jewellery stores, boutiques, luxury retail and corporate gifting.",
  "kraft-paper-mailer-envelopes":
    "Kraft paper mailer envelopes printed with your brand — eco-friendly shipping for apparel, books and flat products.",
  "paper-bags":
    "Printed paper carry bags for shops, boutiques, bakeries and events. Strong handles and your brand on display wherever customers go.",
  "white-paper-bags-bulk":
    "White paper bags at bulk pricing — a clean, versatile carry bag for stores that need large quantities.",
  "paper-bags-f-and-b":
    "Paper bags for food and beverage businesses — takeaway, bakery, sweets and café orders, carried out with your branding.",
  "custom-courier-poly-bags-with-pod":
    "Courier bags printed with your branding and a POD pocket for documents. Tamper-evident, waterproof and made for e-commerce shipping.",
  "premium-paper-bags":
    "Premium printed paper bags with sturdy handles and a high-quality finish — for boutiques, brands and gifting.",
  "premium-paper-bags-bulk":
    "Premium paper bags at bulk pricing — luxury carry bags for brands that need them in volume.",
  "custom-print-stand-up-zip-pouch":
    "Stand-up zip pouches printed with your design — for snacks, coffee, tea, spices, pet food and more. Shelf-ready, resealable and protective.",

  // ── Business cards & stationery ─────────────────────────────────────────────
  "business-cards-bulk":
    "Business cards at bulk pricing — for large teams, sales staff and anyone who goes through cards quickly.",
  "business-cards-f-and-b":
    "Business cards designed for food and beverage businesses — restaurants, cafés, caterers and bakeries. Can double as loyalty or menu cards.",
  "business-cards-h-and-b":
    "Business cards for health and beauty professionals — salons, spas, clinics, doctors and wellness brands.",
  "certificates":
    "Printed certificates on quality paper for awards, course completions, appreciation and recognition.",
  "rigid-envelope":
    "Sturdy rigid envelopes that won't bend — for certificates, photographs and important documents.",
  "raised-foil-business-cards":
    "Business cards with raised metallic foil you can see and feel. The kind of card people remember and keep.",
  "gloss-laminated-business-cards":
    "Business cards with a glossy laminated finish — bright colours, a smooth shine and extra protection against wear.",
  "key-card-paper-sleeves":
    "Paper sleeves for hotel key cards, printed with your branding — a polished touch for hotels and serviced apartments.",
  "kraft-business-cards":
    "Business cards on natural kraft paper — an earthy, eco-friendly look for sustainable and handmade brands.",
  "letterheads-bulk":
    "Letterheads at bulk pricing — branded stationery for offices that use a lot of letterhead paper.",
  "letterheads":
    "Professional letterheads printed with your logo and contact details — for letters, quotations, invoices and official documents.",
  "magnetic-business-cards":
    "Business cards with a magnetic back that stick to fridges and metal surfaces — great for delivery services, plumbers, electricians and restaurants.",
  "non-tear-business-cards":
    "Waterproof, tear-proof synthetic business cards that last much longer than paper — ideal for industrial, outdoor and frequent-use settings.",
  "raised-spot-uv-business-card":
    "Business cards with raised spot UV — a glossy, textured coating on selected areas that makes your logo and details stand out.",
  "standard-business-cards":
    "Classic business cards printed in sharp colour on quality card stock — an affordable, professional choice for every business.",
  "velvet-touch-business-cards":
    "Business cards with a soft, velvety matt lamination that feels luxurious in the hand. Understated and elegant.",

  // ── Thank-you cards & tags ──────────────────────────────────────────────────
  "candle-care-cards":
    "Small cards with candle care and safety instructions — include them with every candle to help customers enjoy a better, safer burn.",
  "flat-thank-you-cards-h-and-b":
    "Flat thank-you cards for health and beauty brands — add a personal touch to every order and encourage repeat purchases.",
  "flat-thank-you-cards":
    "Flat thank-you cards to tuck into orders — thank your customers, share a discount code or invite a review.",
  "foil-thank-you-cards":
    "Thank-you cards with metallic foil accents for a premium, memorable unboxing experience.",
  "foldable-hang-tags":
    "Folded hang tags with extra space for brand stories, care instructions and product details — perfect for clothing and gifts.",
  "hang-tags-garment-and-fashion":
    "Hang tags made for garments and fashion — brand, price, size and care details on every piece of clothing.",
  "hang-tags":
    "Hang tags for products, gifts and merchandise — show your brand, price and product details.",
  "bag-toppers-header-cards":
    "Folded cards that staple over the top of poly bags to brand them — a cost-effective retail packaging solution for snacks, accessories and small goods.",
  "non-tear-hang-tags":
    "Tear-proof, waterproof hang tags that stay intact through handling, washing and travel.",
  "premium-luggage-tags":
    "Premium luggage tags with your brand — for travel agencies, hotels, airlines and corporate gifting.",
  "premium-thank-you-cards":
    "Premium thank-you cards on thick, luxurious stock — show appreciation in style.",
  "spot-uv-thank-you-cards":
    "Thank-you cards with spot UV highlights that add shine and texture to your design.",
  "spot-uv-hang-tags":
    "Hang tags with spot UV detailing for a premium touch on clothing and products.",
  "flat-thank-you-cards-f-and-b":
    "Thank-you cards for food and beverage businesses — tuck them into delivery orders to build loyalty and repeat customers.",
  "thank-you-cards-packed-f-and-b":
    "Thank-you cards for packed food and beverage brands — add a personal touch to every box that goes out.",

  // ── Books & documents (services) ────────────────────────────────────────────
  "perfect-binding-books":
    "Paperback books with a glued spine and a thick laminated cover — the format used for novels, catalogues, yearbooks, manuals and self-published titles. Print from a single copy upwards, and pay for colour only on the pages that need it.",
  "print-on-demand-books":
    "Self-publish your book exactly the way you want it — choose the size, paper and binding, from a classic paperback to spiral, Wire-O, hard case or premium rexin. Enter your total page count and how many of those pages are in colour, and you only pay colour rates for those pages. Order a single copy to proof, or hundreds for a launch — the per-copy price on hard case and rexin binding drops from 11 copies.",
  "saddle-stitch-booklets":
    "Booklets stapled through the centre fold — the classic format for catalogues, brochures, event programmes, menus, newsletters and manuals. Page count must be a multiple of 4.",
  "document-printing":
    "Upload your PDF and we print it on crisp paper — reports, study notes, manuals, presentations and assignments. Choose single or double sided, colour only where needed, and add stapling or spiral binding.",
  "thesis-binding":
    "Thesis and project reports printed and bound to university format — hard bound with gold or silver foil lettering, or soft and spiral bound for drafts and submissions.",
  "plan-printing":
    "Large-format printing for architectural, engineering and CAD drawings — sharp, accurate lines on plotter bond or tracing paper, plus full-colour renders.",

  // ── Added from the full pricing sheet ───────────────────────────────────────
  "custom-cosmeticbox":
    "Custom cosmetic boxes sized and papered to protect and present skincare, makeup and beauty products on the shelf or in a gift set.",
  "economical-packedf-b":
    "Budget-friendly labels for packed food and beverage products — shape, material and quantity picked to fit your packaging line.",
  "economical-perfume-oils":
    "Economical labels for perfume, attar and oil bottles — a cost-effective finish for everyday product runs.",
  "jamlabels-pfd":
    "Jam and preserve jar labels in a range of shapes and finishes, sized for bottle and jar fronts.",
  "packing-sleeves":
    "Printed packing sleeves that slide over a box or product for a branded finish, with a choice of paper quality and glued edges.",
  "paper-bags-hb":
    "Paper carry bags for health and beauty retail — printed with your branding, sized for salons, pharmacies and skincare stores.",
  "paper-bags-pfd":
    "Paper carry bags for packed food and beverage retail — sturdy, printed, and sized for takeaway and grocery use.",
  "paperbag-fashion":
    "Paper carry bags for fashion and apparel retail — a branded finishing touch for every purchase that leaves the store.",
  "shiny-labels-perfume":
    "Premium shiny labels for perfume and fragrance bottles — a glossy finish that reads as high-end on the shelf.",
  "size-price-labels":
    "Size and price labels for retail garments and products — small, clear, and quick to apply at scale.",
  "spicepicklelabel-pfb":
    "Spice and pickle jar labels sized for bottle and jar fronts, with shape and material options to match your packaging.",
  "thank-you-cards-fashion":
    "Thank-you cards for fashion and apparel orders — a small personal touch to include with every shipment.",
  "waterproof-healthbeauty":
    "Water and oil-proof labels for health and beauty products that need to survive splashes, steam and handling.",
  "whitetape":
    "White printed packing tape with your logo or message in a single colour print — seals boxes and reinforces your brand at the same time.",
  "wrapping-paper-hb":
    "Custom wrapping paper for health and beauty products and gift sets, printed single or double-sided.",
  "wrappingpaper-garment":
    "Custom wrapping paper for garment and fashion packaging, printed single or double-sided.",
};
