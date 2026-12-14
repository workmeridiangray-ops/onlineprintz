/**
 * Blog posts. Body is a small Markdown subset rendered by <BlogBody>:
 * "## " and "### " headings, "- " bullet lines, blank-line paragraphs, **bold** and [text](/internal-link).
 */
export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  category: "Business printing" | "Packaging" | "Stickers & labels" | "Books" | "International" | "Guides";
  audience: string;
  body: string;
};

export const POSTS: BlogPost[] = [
  {
    slug: "custom-printed-boxes-cost-guide",
    title: "What decides the price of custom printed boxes (and how to pay less per box)",
    description: "The five things that set the price of custom packaging, why bigger runs cost less per box, and how to plan an order that fits your budget.",
    date: "2026-12-14",
    category: "Packaging",
    audience: "Brands and D2C businesses ordering packaging",
    body: `Custom boxes are often the biggest print cost for a product brand, and the price can feel hard to predict. It isn't random. Five things decide almost all of it.

## 1. Quantity

Printing has a fixed setup cost for every job: plates or file preparation, machine make-ready, die-cutting setup and checking. Spread over 25 boxes that setup is a large part of each box. Spread over 1,000 it almost disappears. That's why every product on our site shows the price at each quantity break, so you can see where the per-box cost drops.

**Tip:** if you'll use 500 boxes over six months, ordering 500 at once usually costs far less than five orders of 100.

## 2. Size

Bigger boxes use more board and fit fewer pieces on each printed sheet. A small change, such as taking 5 mm off the depth, can sometimes fit more boxes per sheet and lower the price. If your product allows it, ask us to check the sheet layout in a [quote request](/quote).

## 3. Board and paper

Standard paperboard, kraft, rigid board and corrugated each cost differently. Rigid and collapsible rigid boxes look premium but use more material and hand work. For shipping boxes that only need to protect the product, a simpler board is often enough.

## 4. Finish

Matt or gloss lamination, foil stamping, spot UV and embossing all add a step. Choose one finish that carries your brand rather than stacking several.

## 5. Inserts and extras

Inserts, windows, handles and ribbons add material and assembly. Plan them only where they protect the product or make the unboxing worth sharing.

## How to plan your order

- Decide the size from the product, then add 2–3 mm of clearance on each side.
- Pick the board for the job: display, gifting or shipping.
- Check the quantity breaks on the product page and order at the break that covers your next few months.
- Send your logo and brand colours if you don't have a dieline yet. We share the dieline and a digital proof before printing.

Browse [boxes and packaging](/products?category=boxes-packaging) to see live prices, or [request a quote](/quote) for custom sizes and large runs.`,
  },
  {
    slug: "print-ready-file-checklist",
    title: "Print-ready file checklist: bleed, resolution, colour and fonts",
    description: "Eight checks that stop your print job from being delayed or printed wrong, with plain explanations of bleed, safe zone, DPI and CMYK.",
    date: "2026-12-14",
    category: "Guides",
    audience: "Anyone uploading artwork",
    body: `Most print delays come from the same handful of file problems. Run through this list before you upload and your order goes straight to print.

## The checklist

- **Size:** set the document to the final trim size of the product you ordered.
- **Bleed:** extend backgrounds and images 3 mm past the trim on every side. Without it, thin white edges can show after cutting.
- **Safe zone:** keep text and logos at least 3 mm inside the trim, more on folded or die-cut items.
- **Resolution:** images should be 300 DPI at the printed size. A logo copied from a website is usually 72 DPI and will look soft.
- **Colour:** design in CMYK. Bright RGB screen colours print slightly duller.
- **Black text:** set small text in 100% black (K only) so it stays crisp.
- **Fonts:** outline them or embed them in the PDF.
- **Format:** export a PDF if you can. We also accept AI, CDR, PSD, EPS, TIFF, PNG and JPG.

## What bleed actually means

Cutting machines are precise, but a stack of paper can shift by a fraction of a millimetre. Bleed is extra background beyond the cut line, so a tiny shift cuts into colour instead of exposing white paper.

## What happens if something is wrong

Every file we receive is checked by a person before printing. If we spot a problem, such as missing bleed or a low-resolution image, we tell you exactly what to change. For boxes and bags we also send a digital proof.

See the full [artwork guidelines](/artwork-guidelines), or upload your file on any [product page](/products).`,
  },
  {
    slug: "gst-invoice-input-tax-credit-printing",
    title: "Buying print for your business? How a GST invoice helps you claim input tax credit",
    description: "What to check on a printing invoice so a GST-registered business can claim input tax credit, and how CGST, SGST and IGST apply.",
    date: "2026-12-14",
    category: "Business printing",
    audience: "GST-registered businesses in India",
    body: `If your business is registered for GST, the tax you pay on business printing such as packaging, labels, stationery and marketing material can usually be claimed as input tax credit. To do that, the invoice has to be right. Here's what to look for.

## Add your GSTIN before you pay

At checkout, enter your business GSTIN and the legal name it's registered under. The invoice is generated with those details. An invoice without your GSTIN is a normal retail invoice, and your accountant can't use it for credit.

## CGST and SGST, or IGST

- If the seller and your billing address are in the same state, the invoice shows CGST and SGST, each at half the rate.
- If they're in different states, it shows IGST at the full rate.

The total tax is the same either way. Which one applies depends on the place of supply, and our checkout works it out from the state you choose.

## What a proper tax invoice shows

- Seller's legal name, address and GSTIN
- Your name, address and GSTIN
- An invoice number and date
- Each item with its HSN code, quantity, taxable value and tax rate
- Tax split as CGST/SGST or IGST, and the total

## Keep it simple for your accountant

Every order on our site comes with a downloadable invoice from your account page. If you order regularly, sign in with your work email so every invoice is in one place.

This article is general information, not tax advice. Your accountant or CA can confirm what your business can claim.

Ready to order? Start with [business cards and stationery](/products?category=business-cards-stationery) or [request a bulk quote](/quote).`,
  },
  {
    slug: "ordering-printing-from-india-international",
    title: "Ordering printing from India for delivery to the US, UK or UAE: how it works",
    description: "A step-by-step guide for overseas brands and publishers ordering packaging, labels or books from India, including shipping options and customs.",
    date: "2026-12-14",
    category: "International",
    audience: "Businesses outside India",
    body: `Brands, publishers and agencies abroad print in India because the quality is high, the range of finishes is wide and the cost for mid-size runs is often lower. Here's how an international order with us works.

## 1. Send your brief

Use the [international order form](/international). Tell us the product, size, material, finish, quantity, deadline and the city it's going to. Attach your artwork or a reference if you have one.

## 2. Get a quote with shipping included

We reply within one working day with the print price, the shipping cost to your door and a timeline. Smaller orders usually travel by international courier. Large runs can be handed to your own freight forwarder in India.

## 3. Approve a proof

Every file is checked by hand, and you approve a digital proof before anything prints. For packaging, we share the dieline first.

## 4. Pay and we print

Once you approve the quote and proof, we send payment details and start production. You get tracking as soon as it ships.

## Customs and import taxes

Import duties and taxes in your country are set by your customs authority and are normally paid by the receiver when the parcel arrives. If you need a different arrangement, ask in your quote request.

## Tips for a smooth first order

- Order a small run first to check colour and material, then scale up.
- Allow extra time for shipping and customs on top of the production time shown on each product page.
- Tell us if your product has labelling rules in your market, so the artwork leaves space for them.

Start with the [international order form](/international), or browse the [catalogue](/products) to pick products and sizes.`,
  },
  {
    slug: "choosing-sticker-material",
    title: "Paper, vinyl, transparent or holographic: which sticker material should you choose?",
    description: "A plain guide to sticker and label materials, where each one works best, and which to choose for packaging, bottles, laptops and outdoor use.",
    date: "2026-12-14",
    category: "Stickers & labels",
    audience: "Brands choosing stickers and labels",
    body: `The material decides how a sticker looks, how long it lasts and what it can stick to. Here's how to pick.

## Paper

The most affordable choice. Great for packaging seals, thank-you stickers and labels on dry products indoors. Paper can tear and doesn't like water.

**Choose it for:** box seals, envelopes, giveaways, short-term promotions.

## Vinyl

Waterproof, tear-resistant and flexible. Vinyl handles fridges, bathrooms, water bottles and handling in transit.

**Choose it for:** bottle and jar labels, cosmetics, laptop and gadget stickers, anything that gets wet. See [premium vinyl stickers](/products/premium-vinyl-water-proof-and-durable).

## Transparent

Clear film lets the product show through, so the design looks printed straight onto glass or plastic. Use white ink behind colours that need to stay bright.

**Choose it for:** glass jars, candles, clear packaging. See [transparent stickers](/products/transparent-stickers) and [white-ink clear stickers](/products/white-ink-clear-stickers).

## Holographic and foil

Reflective finishes that catch the light. They make a small sticker feel premium.

**Choose it for:** limited editions, gift packaging, brand merch. See [holographic stickers](/products/holographic-stickers) and [foil stickers](/products/foil-stickers).

## Kraft

A natural brown paper look that suits handmade, organic and eco brands.

## Quick rules

- Wet, cold or handled a lot: vinyl.
- On glass and you want a no-label look: transparent.
- Short-term and budget-led: paper.
- Shelf appeal for a premium product: foil or holographic.

Browse all [stickers and labels](/products?category=stickers-labels) to compare prices by size and quantity.`,
  },
  {
    slug: "moq-bulk-discounts-explained",
    title: "Minimum order quantities and bulk discounts, explained",
    description: "Why print products have a minimum order, how quantity breaks lower the price per piece, and how to choose the right quantity for your business.",
    date: "2026-12-14",
    category: "Business printing",
    audience: "Businesses planning print budgets",
    body: `Every product on our site has a minimum order quantity (MOQ) and a set of quantity breaks. Here's why, and how to use them to your advantage.

## Why there's a minimum

Each print job has setup work that costs the same whether you print 10 pieces or 10,000: preparing the file, setting up the press, cutting and checking. The MOQ is the smallest run where that setup still makes sense for you and for us.

## How quantity breaks work

Above the minimum, the price is set at fixed quantities, such as 100, 250, 500 and 1,000. The product page shows the total and the price per piece for each one. As the quantity goes up, the setup cost is shared across more pieces, so each piece usually costs less.

## Choosing the right quantity

- Estimate how many you'll use in the next three to six months.
- Look at the next break up. If the total is only a little higher, the extra pieces may cost very little each.
- Don't overbuy items that will change soon, such as packaging with a seasonal design or cards with a phone number you may replace.

## Mixed designs and large runs

Need several designs in one order, a quantity that isn't listed, or more than the largest break? Send a [quote request](/quote) and we'll price it as one job.

See how it works on [Business pricing](/business).`,
  },
  {
    slug: "book-printing-binding-guide",
    title: "Book printing in India: perfect, spiral, wire-O, hard case and more",
    description: "How to choose a binding for a self-published book, thesis, catalogue or manual, with the pros and cons of each.",
    date: "2026-12-14",
    category: "Books",
    audience: "Authors, publishers, students and businesses printing books",
    body: `The binding shapes how a book feels, how it opens and how long it lasts. Here's a quick guide.

## Perfect binding

Pages are glued into a wrap-around cover with a flat spine, like most paperbacks. It looks professional and fits a title on the spine.

**Best for:** novels, self-published books, catalogues, reports over about 40 pages.

## Soft binding

A simple soft cover, good value for short runs and documents.

**Best for:** project reports, manuals, short booklets.

## Spiral and wire-O

Pages are punched and held by a plastic spiral or a metal wire loop. The book lies flat and can fold back on itself.

**Best for:** workbooks, cookbooks, training manuals, calendars and notebooks.

## Hard case binding

A rigid board cover wrapped in printed paper or cloth. The most durable and premium option.

**Best for:** coffee-table books, special editions, theses that need a formal finish.

## How the price works

Book prices depend on the page count, page size, paper, colour or black-and-white printing, the binding and the number of copies. On our book products you can set each of these and see the price per copy instantly.

## Tips for self-publishing authors

- Use a standard size such as A5 or 6 x 9 inches to keep costs down.
- Black-and-white inside pages with a colour cover is the most economical mix.
- Order a single proof copy before a larger run.

Start with [books and binding](/products?category=books) or [request a quote](/quote) for larger runs.`,
  },
  {
    slug: "food-and-cosmetic-labels-planning",
    title: "Planning labels for food, beverage and cosmetic products",
    description: "Material, size and layout tips for product labels that hold up on jars, bottles and tubes, plus what to leave space for on the artwork.",
    date: "2026-12-14",
    category: "Stickers & labels",
    audience: "Food, beverage and beauty brands",
    body: `Product labels have to do a lot: look good on the shelf, survive handling and moisture, and carry the information your market requires.

## Pick the material for the conditions

- **Fridge, freezer or oily products:** vinyl or a durable label stock.
- **Glass jars and bottles:** transparent or white vinyl, depending on the look you want.
- **Dry goods in boxes or pouches:** paper or kraft labels are usually enough.

See [bottle and jar labels](/products/bottle-and-jar-labels) and [health and beauty labels](/products/health-and-beauty-labels).

## Measure the label area properly

Measure the flat area of the container, not the full height. On curved bottles, leave a little room so the label doesn't wrinkle on the curve. A tapered jar may need a custom shape.

## Leave space for required information

Food and cosmetic labels often need ingredients, net quantity, batch and expiry details, and the maker's details. The exact rules depend on your product and the country you sell in, so check them with your regulatory advisor before finalising the design. Leave a clear area for any batch or date that's added after printing.

## Test before a big run

Order a small quantity first and test the labels on real containers: in the fridge, in the shower, or in a courier box. Then scale up at a better quantity break.

Browse [stickers and labels](/products?category=stickers-labels), or [request a quote](/quote) for custom shapes.`,
  },
  {
    slug: "paper-bags-vs-courier-mailers",
    title: "Paper bags or courier mailers: what should your brand use?",
    description: "When to choose printed paper bags, when to use courier poly mailers, and how to make both work for your brand.",
    date: "2026-12-14",
    category: "Packaging",
    audience: "Retail and online brands",
    body: `Both carry your product and your logo, but they do different jobs.

## Printed paper bags

Paper bags are for handing over in person: in a store, at an event or as a gift. A sturdy bag with your logo is a small advertisement every time a customer carries it out.

**Choose them for:** boutiques, cafés, events, gifting.

See [premium paper bags](/products/premium-paper-bags).

## Courier mailers

Poly mailers are made for shipping. They're light, water-resistant and tamper-evident, which keeps shipping costs down and protects soft goods in transit.

**Choose them for:** online orders of clothing, accessories and other soft items.

## Using both

Many brands ship in a printed mailer and add a branded paper bag or tissue inside for the unboxing moment. Add a [thank-you card](/products/flat-thank-you-cards) and a seal sticker to finish it off.

## Tips

- Match the bag or mailer size to your most common order, not your largest.
- Keep the outside design simple. One strong logo reads better at a distance.
- Order at the quantity break that covers a few months of sales.

Browse [boxes and packaging](/products?category=boxes-packaging) to compare options.`,
  },
  {
    slug: "business-card-finishes-guide",
    title: "Business card finishes: matt, gloss, textured, foil and more",
    description: "How each business card finish looks and feels, and which one suits your brand.",
    date: "2026-12-14",
    category: "Business printing",
    audience: "Professionals and teams ordering business cards",
    body: `A business card is often the first thing someone holds from your brand. The finish changes how it feels in the hand.

## Matt

Soft, smooth and no glare. Easy to write on, and it suits most brands.

## Gloss

Shiny and vivid, which makes photos and bright colours stand out. It can show fingerprints and is harder to write on.

## Textured

Uncoated papers with a feel like linen or felt. They suit lawyers, architects, designers and premium brands.

## Foil

A metallic gold, silver or coloured foil on the logo or name. It catches the light and makes a simple design feel special.

## Rounded corners and special shapes

Rounded corners stop cards from fraying in a wallet. Special shapes stand out but cost more to cut.

## Ordering for a team

- Keep one master design and change only the name, title and contact details.
- Order for everyone at once to reach a better quantity break.
- Sign in with your work email so anyone can reorder the same design later.

Compare finishes on [standard business cards](/products/standard-business-cards) and browse [business cards and stationery](/products?category=business-cards-stationery).`,
  },
];

export function getPost(slug: string) {
  return POSTS.find((p) => p.slug === slug);
}
