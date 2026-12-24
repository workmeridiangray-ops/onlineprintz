import type { OptionGroup } from "@/lib/types";

/** What customers are asked for each made-to-order product, on top of the type questions that set the price. */
type Ask = { options: OptionGroup[]; qty: number[]; note: string };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const q = (label: string, choices: string[]): OptionGroup => ({ id: `ask-${slug(label)}`, label, choices: choices.map((c) => ({ id: slug(c), label: c })), display: choices.length > 6 ? "dropdown" : "tiles" });
const OTHER = "Other size (tell us below)";
const size = (...l: string[]) => q("Size", [...l, OTHER]);

const COLOURS = q("Print colours", ["Full colour", "1 colour", "2 colours", "Not sure, suggest one"]);
const COLOURS_OR_PLAIN = q("Print colours", ["Full colour", "1 colour", "2 colours", "No printing"]);
const SIDES = q("Printed sides", ["One side", "Both sides"]);
const WEAR = q("Garment sizes", ["Mixed sizes (list them below)", "All S", "All M", "All L", "All XL", "All XXL"]);
const WEAR_PLACE = q("Where should your design go?", ["Front", "Back", "Front and back", "Left chest", "Sleeve"]);
const BRAND = q("How should your logo go on?", ["Printed", "Engraved or embossed", "Not sure, suggest one"]);
const PACK = q("Packing", ["Standard packing", "Individual gift box"]);
const PERSONAL = q("Names or details on each piece", ["Same design on all", "Different name on each"]);
const CARD = size("89 × 51 mm", "85 × 55 mm", "90 × 54 mm");
const INVITE = size("5 × 7 in", "A5", "A6", "6 × 6 in", "DL (99 × 210 mm)");
const PAPER = size("A4", "A5", "A6", "DL (99 × 210 mm)");
const ENVELOPE = q("Envelopes", ["With envelopes", "Without envelopes"]);
const PAGES = q("Inside pages", ["100 pages", "160 pages", "200 pages", "240 pages", "Other (tell us below)"]);
const RULING = q("Inside ruling", ["Ruled", "Plain", "Dotted", "Printed with my design"]);
const PHOTO = size("8 × 10 in", "12 × 18 in", "16 × 20 in", "18 × 24 in", "24 × 36 in");
const PLACE = q("Where will it be used?", ["Indoors", "Outdoors"]);
const FIT = q("Do you need fitting?", ["No, just the product", "Yes, please quote for fitting"]);
const BOX = size("Small (up to 6 in)", "Medium (6 to 10 in)", "Large (10 to 16 in)");
const BAG = size("Small (8 × 10 in)", "Medium (10 × 14 in)", "Large (14 × 18 in)");
const ROLL_W = q("Tape width", ["24 mm (1 in)", "48 mm (2 in)", "72 mm (3 in)", "Other width (tell us below)"]);
const ROLL_L = q("Length of each roll", ["50 m", "65 m", "100 m", "Other length (tell us below)"]);
const WRAP = size("6 × 6 in", "10 × 10 in", "12 × 12 in", "15 × 20 in", "Roll");
const POUCH = size("50 g", "100 g", "250 g", "500 g", "1 kg");
const COURIER = size("6 × 8 in", "8 × 10 in", "10 × 14 in", "12 × 16 in", "14 × 18 in");
const FOODBOX = size("Small (1 serving)", "Medium (2 servings)", "Large (3 to 4 servings)");
const TAG = size("2 × 3 in", "2 × 3.5 in", "2 × 4 in", "1.5 × 3 in");

const PRINTS = [100, 250, 500, 1000, 2000, 5000];
const GIFTS = [10, 25, 50, 100, 250, 500];
const SIGNS = [1, 2, 5, 10, 25, 50];
const ROLLS = [1, 6, 12, 24, 48, 100];

const N_DESIGN = "Text, colours, deadline or anything else we should know.";
const N_SIZE = "Exact size if it isn't listed, delivery city and your deadline.";
const N_WEAR = "How many of each size (for example S 10, M 20, L 15) and the garment colour you want.";
const N_BOX = "Inside length × width × height, what goes in it and its weight.";
const N_KIT = "What you want inside and your budget for each set.";

const a = (options: OptionGroup[], qty: number[], note: string): Ask => ({ options, qty, note });

export const QUOTE_QUESTIONS: Record<string, Ask> = {
  // Clothing and bags
  "polo-and-custom-t-shirts": a([WEAR, WEAR_PLACE, COLOURS], GIFTS, N_WEAR),
  "hoodies-jackets-and-uniforms": a([WEAR, WEAR_PLACE, COLOURS], GIFTS, N_WEAR),
  "custom-caps-and-hats": a([q("Cap size", ["Adult, adjustable", "Kids, adjustable"]), q("Where should your design go?", ["Front", "Front and side", "Front and back"]), COLOURS], GIFTS, "Cap colour, your deadline and anything else we should know."),
  "custom-scarves-and-mufflers": a([size("60 × 60 cm", "90 × 90 cm", "30 × 180 cm", "70 × 180 cm"), SIDES, PACK], GIFTS, N_DESIGN),
  "custom-printed-shoes": a([q("Shoe sizes", ["Mixed sizes (list them below)", "All one size (tell us below)"]), COLOURS], GIFTS, "How many pairs of each UK/India size, and the shoe colour."),
  "backpacks-duffels-and-laptop-bags": a([q("Size", ["Standard", "Fits a 14 in laptop", "Fits a 15.6 in laptop", OTHER]), BRAND, COLOURS], GIFTS, "Bag colour, where the logo goes and your deadline."),
  // Cards and stationery
  "special-business-cards": a([CARD, SIDES, q("Number of names", ["1 name", "2 names", "3 names", "4 or more (tell us below)"])], PRINTS, N_DESIGN),
  "notebooks-diaries-and-planners": a([size("A5", "A4", "A6", "B5"), PAGES, RULING, BRAND], GIFTS, "Cover colour, names to print and your deadline."),
  "custom-calendars": a([size("A5", "A4", "A3", "12 × 18 in", "6 × 8 in"), q("Pages", ["12 months + cover", "6 sheets", "1 sheet, full year"]), q("Which year?", ["2027", "2028", "Starts from another month"])], GIFTS, "Start month, dates to highlight and your deadline."),
  "rubber-stamps-and-seals": a([size("38 × 14 mm", "47 × 18 mm", "58 × 22 mm", "Round, 40 mm"), q("Ink colour", ["Blue", "Black", "Red", "Violet", "Green"]), q("What goes on it?", ["Text only", "Logo and text", "Signature"])], [1, 2, 5, 10, 25, 50], "The exact text for each stamp."),
  "invitation-and-wedding-cards": a([INVITE, SIDES, ENVELOPE, q("Language", ["English", "Hindi", "Marathi", "Other (tell us below)"])], PRINTS, "Event date, names and the wording you want."),
  "letter-sheets-and-note-cards": a([PAPER, SIDES, ENVELOPE], PRINTS, N_DESIGN),
  "letter-pads-and-special-letterheads": a([size("A4", "A5"), q("Paper weight", ["100 GSM", "90 GSM", "120 GSM", "Not sure, suggest one"]), q("How do you want them?", ["Loose sheets", "Pads of 50", "Pads of 100"])], PRINTS, N_DESIGN),
  "printed-envelopes": a([size("DL (110 × 220 mm)", "A5 (162 × 229 mm)", "A4 (229 × 324 mm)", "5 × 7 in card"), q("Paper weight", ["100 GSM", "90 GSM", "120 GSM", "Not sure, suggest one"]), COLOURS, q("How should it close?", ["Self-seal strip", "Gum flap", "No preference"])], PRINTS, N_DESIGN),
  "notepads-and-memo-pads": a([size("A5", "A6", "A4", "3 × 3 in"), q("Sheets in each pad", ["50 sheets", "100 sheets", "25 sheets"]), COLOURS], PRINTS, N_DESIGN),
  postcards: a([size("A6 (4 × 6 in)", "5 × 7 in", "A5"), SIDES, q("Paper weight", ["300 GSM", "350 GSM", "250 GSM", "Not sure, suggest one"])], PRINTS, N_DESIGN),
  "greeting-cards": a([size("5 × 7 in", "A5", "A6", "6 × 6 in"), q("Message inside", ["Printed message", "Blank inside"]), ENVELOPE], PRINTS, "Occasion, the message and your deadline."),
  "special-bookmarks": a([size("2 × 6 in", "2 × 7 in", "1.5 × 6 in"), SIDES, q("Tassel", ["No tassel", "With tassel"])], PRINTS, N_DESIGN),
  "special-certificates": a([size("A4", "A3", "A5"), PERSONAL, q("Paper weight", ["300 GSM", "250 GSM", "Not sure, suggest one"])], PRINTS, "Event name, date and whether you have a list of names."),
  "loyalty-gift-and-discount-cards": a([CARD, SIDES, q("Numbering", ["No numbering", "Serial numbers", "Barcode or QR on each"])], PRINTS, N_DESIGN),
  "presentation-folders-and-files": a([size("A4", "Legal", "A5"), q("Inside pockets", ["1 pocket", "2 pockets", "No pockets"]), q("Business card slot", ["No", "Yes"]), COLOURS], PRINTS, N_DESIGN),
  "bill-books-and-receipt-books": a([size("A5", "A4", "A6", "1/3 of A4"), q("Copies of each bill", ["2 copies (original + duplicate)", "3 copies (original + 2)", "1 copy"]), q("Bills in each book", ["50 bills", "100 bills"]), q("Bill numbering", ["Yes, start from 1", "Yes, start from another number", "No numbering"])], [5, 10, 25, 50, 100, 250], "GSTIN, starting number and the columns you need."),
  "event-tickets-and-wristbands": a([size("Ticket, 2 × 5.5 in", "Ticket, 3 × 7 in", "Wristband, 25 × 250 mm"), q("Numbering", ["Serial numbers", "QR code on each", "No numbering"]), SIDES], PRINTS, "Event date and the first ticket number."),
  "folded-and-special-flyers": a([PAPER, SIDES, q("Paper weight", ["130 GSM", "170 GSM", "100 GSM", "Not sure, suggest one"])], PRINTS, N_DESIGN),
  "booklets-and-catalogues": a([size("A4", "A5", "Square, 8 × 8 in"), q("Number of pages", ["8 pages", "12 pages", "16 pages", "24 pages", "32 pages", "48 pages", "Other (tell us below)"]), q("Inside printing", ["Full colour", "Black and white", "Some colour pages"]), q("Inside paper weight", ["130 GSM", "100 GSM", "170 GSM", "Not sure, suggest one"])], PRINTS, N_DESIGN),
  "folded-and-waterproof-menus": a([size("A4", "A3", "A5", "DL (99 × 210 mm)"), SIDES, q("Number of pages", ["2 pages", "4 pages", "6 pages", "8 or more (tell us below)"])], [10, 25, 50, 100, 250, 500], N_DESIGN),
  // Gifts
  "bottles-flasks-and-tumblers": a([q("Capacity", ["500 ml", "350 ml", "750 ml", "1 litre", "Not sure, suggest one"]), BRAND, PERSONAL, PACK], GIFTS, "Bottle colour, budget per piece and your deadline."),
  "custom-printed-mugs": a([q("Capacity", ["325 ml (11 oz)", "440 ml (15 oz)", "Not sure, suggest one"]), q("Where should your design go?", ["One side", "Both sides", "All around"]), PERSONAL, PACK], GIFTS, "Mug colour, message and your deadline."),
  "metal-acrylic-and-photo-keychains": a([size("Small (up to 1.5 in)", "Medium (2 in)", "Large (2.5 in)"), SIDES, PERSONAL], GIFTS, N_DESIGN),
  "gift-sets-and-welcome-kits": a([q("Items in each set", ["2 items", "3 items", "4 items", "5 items", "6 or more"]), q("Budget per set", ["Up to ₹500", "₹500 to ₹1,000", "₹1,000 to ₹2,000", "Above ₹2,000"]), q("Who is it for?", ["New joiners", "Clients", "Festival gifting", "Event guests"]), PERSONAL], GIFTS, N_KIT),
  "awards-trophies-and-mementos": a([q("Height", ["6 in", "8 in", "10 in", "12 in", "Not sure, suggest one"]), PERSONAL, PACK], [1, 5, 10, 25, 50, 100], "Award titles, names and the event date."),
  "medals-and-round-pins": a([size("2 in", "2.5 in", "3 in", "1.25 in", "1.75 in"), q("Medal ribbon", ["Plain ribbon", "Printed ribbon", "No ribbon"]), SIDES], GIFTS, "Event name, date and ribbon colour."),
  "custom-puzzles-and-games": a([size("A4", "A3", "A5"), q("Number of pieces", ["Up to 50", "100 to 150", "250 to 300", "500", "Not a puzzle"]), PERSONAL], [1, 5, 10, 25, 50, 100], N_DESIGN),
  "premium-gift-boxes": a([size("Small (up to 6 in)", "Medium (6 to 10 in)", "Large (10 to 16 in)"), COLOURS_OR_PLAIN, q("Inside fitting", ["Empty box", "Paper filler", "Cut foam or divider"])], [25, 50, 100, 250, 500, 1000], N_BOX),
  "umbrellas-and-outdoor-gifts": a([q("Umbrella size", ["21 in, folding", "23 in, straight", "30 in, golf", "Not an umbrella (tell us below)"]), q("Where should your design go?", ["1 panel", "2 panels", "4 panels", "All panels"]), COLOURS], GIFTS, "Umbrella colour and your deadline."),
  "caricatures-and-bobbleheads": a([q("Height", ["6 in", "8 in", "10 in", "Not sure, suggest one"]), q("People in each piece", ["1 person", "2 people", "3 or more (tell us below)"])], [1, 2, 5, 10, 25, 50], "Outfit, pose and the name to add. Attach a clear front-facing photo."),
  "pet-tags-and-accessories": a([size("25 mm", "30 mm", "38 mm"), SIDES, q("Pet", ["Dog", "Cat", "Other pet"])], [1, 2, 5, 10, 25, 50], "Pet's name and the phone number to print."),
  "home-and-living-gifts": a([size("Small", "Medium", "Large"), BRAND, PERSONAL, PACK], GIFTS, "Colour, budget per piece and your deadline."),
  "acrylic-and-wooden-coasters": a([q("Coaster shape", ["Round, 4 in", "Square, 4 in", "Other (tell us below)"]), q("Coasters in each set", ["Single", "Set of 4", "Set of 6"]), BRAND], GIFTS, N_DESIGN),
  "printed-cushions-and-pillows": a([size("12 × 12 in", "16 × 16 in", "18 × 18 in"), SIDES, q("Filling", ["Cover with filling", "Cover only"]), PERSONAL], [1, 5, 10, 25, 50, 100], N_DESIGN),
  "custom-printed-pens": a([q("Ink colour", ["Blue", "Black", "Mixed"]), BRAND, COLOURS, PACK], [50, 100, 250, 500, 1000, 2000], "Pen body colour and the text to print."),
  "mouse-pads-and-desk-accessories": a([size("9 × 7 in", "10 × 8 in", "12 × 30 in desk mat"), PERSONAL, PACK], GIFTS, N_DESIGN),
  "id-cards-lanyards-and-holders": a([q("What do you need?", ["ID cards only", "Lanyards only", "Cards + lanyards", "Cards + lanyards + holders"]), q("Lanyard width", ["16 mm", "20 mm", "12 mm", "No lanyard"]), PERSONAL, SIDES], GIFTS, "Lanyard colour and whether you have a list of names and photos."),
  "visiting-card-holders": a([q("Holds how many cards?", ["10 to 15 cards", "20 or more cards", "Not sure, suggest one"]), BRAND, PERSONAL, PACK], GIFTS, N_DESIGN),
  "phone-cases-and-tech-accessories": a([q("Phone or device", ["Not for one model", "iPhone (model below)", "Samsung (model below)", "OnePlus (model below)", "Other (model below)"]), BRAND, PERSONAL, PACK], GIFTS, "Exact device model, colour and your deadline."),
  // Photos, posters and signs
  "special-posters": a([size("A3", "A2", "A1", "12 × 18 in", "24 × 36 in"), PLACE, q("Edges", ["Trimmed", "Mounted on board", "Framed"])], SIGNS, N_SIZE),
  "canvas-and-wall-art-prints": a([PHOTO, q("Finish at the edges", ["Stretched on a frame", "Print only, rolled", "Framed"]), q("Direction", ["Landscape", "Portrait", "Square"])], SIGNS, "Exact size and where it will hang. Attach your photo if it's ready."),
  "photo-prints": a([size("4 × 6 in", "5 × 7 in", "6 × 8 in", "8 × 10 in", "A4"), q("Borders", ["No border", "White border"]), q("Photos", ["Same photo on all", "Different photo on each"])], GIFTS, N_DESIGN),
  "acrylic-metal-and-led-signs": a([size("12 × 6 in", "12 × 12 in", "18 × 12 in", "24 × 18 in", "36 × 24 in"), PLACE, q("How will it be fixed?", ["Wall mounted", "Table top", "Hanging", "On a post or stand"]), FIT], SIGNS, N_SIZE),
  "l-banners-x-banners-and-backdrops": a([size("2 × 5 ft", "2.5 × 6 ft", "3 × 6 ft", "8 × 8 ft backdrop", "10 × 8 ft backdrop"), PLACE, q("Stand", ["Print with stand", "Print only"])], SIGNS, N_SIZE),
  "mesh-event-and-special-banners": a([size("3 × 2 ft", "4 × 3 ft", "6 × 3 ft", "8 × 4 ft", "10 × 5 ft"), q("Edges", ["Eyelets", "Pole pockets", "Rope", "Plain cut"]), PLACE], SIGNS, N_SIZE),
  "custom-flags": a([size("4 × 6 in table flag", "2 × 3 ft", "3 × 5 ft", "8 ft feather flag", "10 ft feather flag"), SIDES, q("Pole and base", ["With pole and base", "Flag only"])], SIGNS, N_SIZE),
  "event-tents-and-displays": a([q("Tent or display size", ["6 × 6 ft", "10 × 10 ft", "10 × 15 ft", "10 × 20 ft", "6 ft table cover", OTHER]), q("Printed area", ["Roof only", "Roof and back wall", "Roof and all walls", "Not a tent"]), q("Frame", ["With frame", "Fabric only"])], SIGNS, "Event date, city and how long you need it for."),
  "wall-and-floor-graphics": a([size("2 × 2 ft", "4 × 3 ft", "6 × 4 ft", "8 × 10 ft"), q("Surface", ["Painted wall", "Tiles", "Glass", "Concrete floor", "Other (tell us below)"]), FIT], SIGNS, "Exact width × height and the city."),
  "roll-floor-and-special-stickers": a([size("1 × 1 in", "2 × 2 in", "3 × 3 in", "2 × 4 in", "A4"), q("Supplied as", ["Sheets", "Single cut pieces", "Rolls"]), q("What will you stick it on?", ["Paper or box", "Plastic or glass", "Floor or wall", "Fabric", "Other (tell us below)"])], PRINTS, N_DESIGN),
  "barcode-and-school-labels": a([size("50 × 25 mm", "38 × 25 mm", "75 × 50 mm", "100 × 50 mm", "100 × 150 mm"), q("Supplied as", ["Rolls", "Sheets"]), q("Numbers or names", ["Same on all", "Different on each (I'll send a list)"])], PRINTS, N_DESIGN),
  // Boxes and bags
  "food-handle-and-slim-product-boxes": a([BOX, COLOURS_OR_PLAIN, q("Board weight", ["300 GSM", "350 GSM", "400 GSM", "Not sure, suggest one"])], PRINTS, N_BOX),
  "kraft-and-handle-paper-bags": a([size("Small (7 × 4 × 9 in)", "Medium (10 × 4 × 12 in)", "Large (13 × 5 × 15 in)"), COLOURS_OR_PLAIN, q("Weight it must carry", ["Up to 1 kg", "1 to 3 kg", "3 to 5 kg", "More than 5 kg"])], PRINTS, N_SIZE),
  "corrugated-shipping-boxes": a([size("6 × 4 × 3 in", "8 × 6 × 4 in", "10 × 8 × 5 in", "12 × 10 × 6 in", "16 × 12 × 10 in", "18 × 14 × 12 in"), COLOURS_OR_PLAIN, q("Weight it must carry", ["Up to 2 kg", "2 to 5 kg", "5 to 10 kg", "10 to 20 kg", "More than 20 kg"])], PRINTS, N_BOX),
  "compostable-food-containers": a([size("Small (250 ml or 6 in)", "Medium (500 ml or 8 in)", "Large (750 ml or 10 in)"), q("Lid", ["With lid", "Without lid"]), q("Your logo on it", ["No logo", "Printed logo", "Logo sticker"])], PRINTS, "Food you serve in it and your monthly need."),
  "gift-and-hamper-boxes": a([size("Small (up to 6 in)", "Medium (6 to 10 in)", "Large (10 to 16 in)"), COLOURS_OR_PLAIN, q("Inside fitting", ["Empty box", "Paper filler", "Cut foam or divider"])], [25, 50, 100, 250, 500, 1000], N_BOX),
  "tuck-top-and-5-ply-mailer-boxes": a([size("6 × 4 × 2 in", "8 × 6 × 2 in", "9 × 6 × 3 in", "10 × 8 × 3 in", "12 × 9 × 4 in"), q("Print area", ["Outside only", "Outside and inside", "No printing"]), COLOURS_OR_PLAIN], PRINTS, N_BOX),
  "kraft-and-zip-courier-bags": a([COURIER, COLOURS_OR_PLAIN, q("Pocket for the invoice", ["No", "Yes"])], PRINTS, N_SIZE),
  "ripple-clear-and-special-cups": a([q("Capacity", ["250 ml (8 oz)", "100 ml (4 oz)", "150 ml (5 oz)", "350 ml (12 oz)", "450 ml (16 oz)"]), q("Used for", ["Hot drinks", "Cold drinks", "Ice cream or dessert"]), q("Lids", ["With lids", "Without lids"]), COLOURS_OR_PLAIN], PRINTS, N_DESIGN),
  "jute-cotton-and-canvas-bags": a([size("10 × 12 in", "12 × 14 in", "14 × 16 in", "5 × 7 in pouch"), SIDES, COLOURS_OR_PLAIN, q("Fabric weight", ["140 GSM", "200 GSM", "280 GSM", "Not sure, suggest one"])], PRINTS, N_SIZE),
  "slim-takeaway-boxes": a([FOODBOX, COLOURS_OR_PLAIN, q("Food type", ["Dry food", "Oily food", "Food with gravy"])], PRINTS, N_BOX),
  "special-ribbons-and-sleeves": a([q("What do you need?", ["Ribbon", "Box sleeve", "Bottle or jar band"]), q("Ribbon width", ["12 mm", "20 mm", "25 mm", "38 mm", "Not a ribbon"]), COLOURS], PRINTS, "Ribbon length, or the size of the box or bottle it wraps around."),
  "foil-velvet-and-barcode-tags": a([TAG, SIDES, q("String", ["With string", "Hole only", "No hole"]), q("Paper weight", ["350 GSM", "300 GSM", "600 GSM, extra thick", "Not sure, suggest one"])], PRINTS, N_DESIGN),
  "food-and-kraft-stand-up-pouches": a([POUCH, COLOURS_OR_PLAIN, q("Clear window", ["No window", "With window"]), q("What goes inside?", ["Dry food or snacks", "Tea, coffee or spices", "Powder", "Something else (tell us below)"])], PRINTS, N_DESIGN),
  "cake-and-cupcake-boxes": a([size("½ kg cake (8 × 8 × 5 in)", "1 kg cake (10 × 10 × 5 in)", "2 kg cake (12 × 12 × 6 in)", "4 cupcakes", "6 cupcakes", "12 cupcakes"), COLOURS_OR_PLAIN, q("Cake board", ["No board", "With board"])], PRINTS, N_BOX),
  "rope-handle-gift-bags": a([BAG, COLOURS_OR_PLAIN, q("Handle colour", ["Match the bag", "Black", "White", "Gold", "Other (tell us below)"])], PRINTS, N_SIZE),
  "pizza-boxes": a([size("7 in", "8 in", "10 in", "12 in", "14 in"), COLOURS_OR_PLAIN, q("Box depth", ["1.5 in", "1.75 in", "2 in"])], PRINTS, N_DESIGN),
  "jewellery-sweet-and-dry-fruit-boxes": a([size("250 g", "500 g", "1 kg", "Ring or earring box", "Necklace box"), COLOURS_OR_PLAIN, q("Compartments", ["1", "2", "4", "6", "Not needed"])], PRINTS, N_BOX),
  "paper-tube-boxes": a([size("50 mm wide × 100 mm tall", "60 mm wide × 120 mm tall", "75 mm wide × 150 mm tall", "Poster tube, 24 in long"), COLOURS_OR_PLAIN, q("Lid", ["Paper lid", "Metal lid", "Plastic cap"])], PRINTS, N_BOX),
  "magnetic-rigid-boxes": a([size("6 × 6 × 2 in", "8 × 6 × 3 in", "10 × 8 × 3 in", "12 × 10 × 4 in"), COLOURS_OR_PLAIN, q("Inside fitting", ["Empty box", "Cut foam", "Satin or paper lining"])], [25, 50, 100, 250, 500, 1000], N_BOX),
  "grocery-and-takeaway-paper-bags": a([size("Small (5 × 3 × 9 in)", "Medium (7 × 4 × 12 in)", "Large (10 × 6 × 14 in)"), COLOURS_OR_PLAIN, q("Weight it must carry", ["Up to 1 kg", "1 to 3 kg", "3 to 5 kg"])], PRINTS, N_SIZE),
  "special-medicine-and-bottle-boxes": a([size("30 ml bottle", "60 ml bottle", "100 ml bottle", "Tablet strip box"), COLOURS, q("Leaflet inside", ["No leaflet", "With printed leaflet"])], PRINTS, N_BOX),
  "special-paper-courier-bags": a([COURIER, COLOURS_OR_PLAIN, q("Sealing strip", ["One strip", "Two strips (for returns)"])], PRINTS, N_SIZE),
  "hexagon-pillow-and-window-boxes": a([size("Small (up to 4 in)", "Medium (4 to 6 in)", "Large (6 to 9 in)"), COLOURS_OR_PLAIN, q("Board weight", ["300 GSM", "350 GSM", "Not sure, suggest one"])], PRINTS, N_BOX),
  "special-zip-lock-bags": a([size("4 × 6 in", "6 × 8 in", "8 × 10 in", "10 × 14 in"), COLOURS_OR_PLAIN, q("Thickness", ["50 micron", "75 micron", "100 micron", "Not sure, suggest one"])], PRINTS, N_SIZE),
  "bakery-and-sandwich-paper-bags": a([size("4 × 8 in", "5 × 9 in", "6 × 12 in", "4 × 14 in for baguettes"), COLOURS_OR_PLAIN, q("Food type", ["Dry baked food", "Oily food"])], PRINTS, N_SIZE),
  "counter-display-boxes": a([size("Small (6 × 4 × 6 in)", "Medium (10 × 6 × 8 in)", "Large (14 × 10 × 12 in)"), COLOURS, q("Units it must hold", ["Up to 12", "12 to 24", "More than 24"])], [10, 25, 50, 100, 250, 500], N_BOX),
  "non-woven-carry-bags": a([size("9 × 12 in", "12 × 15 in", "14 × 18 in", "16 × 20 in"), SIDES, COLOURS_OR_PLAIN, q("Fabric weight", ["60 GSM", "80 GSM", "100 GSM", "Not sure, suggest one"])], PRINTS, "Bag colour, delivery city and your deadline."),
  "flat-pouches-and-sachets": a([size("5 g sachet", "10 g sachet", "50 g", "100 g", "250 g"), COLOURS_OR_PLAIN, q("What goes inside?", ["Dry food or snacks", "Tea, coffee or spices", "Powder", "Liquid or gel", "Something else (tell us below)"])], PRINTS, N_DESIGN),
  "foil-barrier-pouches": a([POUCH, COLOURS_OR_PLAIN, q("Zip", ["With zip", "Without zip"])], PRINTS, "What goes inside and how long it must stay fresh."),
  // Wraps, tapes and packing
  "plain-packing-tape": a([ROLL_W, ROLL_L], ROLLS, N_SIZE),
  "kraft-and-pvc-printed-tape": a([ROLL_W, ROLL_L, COLOURS], ROLLS, N_DESIGN),
  "kraft-paper-tape": a([ROLL_W, ROLL_L, q("Glue", ["Self-adhesive", "Water-activated", "Not sure, suggest one"])], ROLLS, N_SIZE),
  "plain-tissue-paper": a([size("20 × 30 in", "15 × 20 in", "10 × 15 in"), q("Paper weight", ["17 GSM", "22 GSM", "Not sure, suggest one"])], PRINTS, "Colour you want and your delivery city."),
  "custom-printed-tissue-paper": a([size("20 × 30 in", "15 × 20 in", "10 × 15 in"), COLOURS, q("Pattern", ["Repeated logo", "One large design", "Not sure, suggest one"])], PRINTS, N_DESIGN),
  "special-gift-wrapping-paper": a([size("20 × 28 in", "18 × 24 in", "Roll"), COLOURS, SIDES], PRINTS, N_DESIGN),
  "printed-food-wrapping-paper": a([WRAP, COLOURS_OR_PLAIN, q("Food type", ["Dry food", "Oily food"])], PRINTS, N_DESIGN),
  "printed-butter-paper": a([WRAP, COLOURS, q("Food type", ["Dry food", "Oily food"])], PRINTS, N_DESIGN),
  "butter-paper": a([WRAP, q("Food type", ["Dry food", "Oily food"])], PRINTS, N_SIZE),
  "deli-and-sandwich-paper": a([WRAP, COLOURS_OR_PLAIN, q("Food type", ["Dry food", "Oily food"])], PRINTS, N_DESIGN),
  "shredded-paper-filler": a([q("Pack size", ["500 g", "1 kg", "5 kg", "10 kg"]), q("Cut", ["Crinkle cut", "Straight cut", "No preference"])], ROLLS, "Colour you want and your delivery city."),
  "foam-sheets-and-corrugated-rolls": a([q("Width", ["1 m", "0.5 m", "1.5 m", "Other width (tell us below)"]), q("Length of each roll", ["50 m", "25 m", "100 m", "Sheets, not a roll"]), q("Thickness", ["1 mm", "2 mm", "3 mm", "5 mm", "Not sure, suggest one"])], ROLLS, N_SIZE),
  "bubble-wrap-rolls": a([q("Width", ["1 m", "0.5 m", "1.5 m", "Other width (tell us below)"]), q("Length of each roll", ["50 m", "100 m", "25 m", "Other length (tell us below)"]), q("Bubble size", ["10 mm, standard", "20 to 25 mm, large"])], ROLLS, N_SIZE),
  "honeycomb-paper-wrap": a([q("Width", ["15 in", "20 in", "Other width (tell us below)"]), q("Length of each roll", ["50 m", "100 m", "Other length (tell us below)"]), q("Dispenser box", ["Roll only", "With dispenser box"])], ROLLS, N_SIZE),
  "padded-paper-mailers": a([size("6 × 9 in", "8 × 11 in", "9 × 12 in", "10 × 14 in"), COLOURS_OR_PLAIN, q("What goes inside?", ["Books or prints", "Clothing", "Small fragile items", "Something else (tell us below)"])], PRINTS, N_SIZE),
  "glassine-and-cellophane-bags": a([size("3 × 5 in", "4 × 6 in", "5 × 7 in", "6 × 9 in"), COLOURS_OR_PLAIN, q("How should it close?", ["Open top", "Self-seal strip"])], PRINTS, N_SIZE),
  "box-inserts-and-dividers": a([q("What do you need?", ["Cut slot for one product", "Divider with sections", "Flat base card"]), q("Material thickness", ["Thin card", "3 ply corrugated", "Foam", "Not sure, suggest one"]), COLOURS_OR_PLAIN], PRINTS, "Inside size of your box, and the size and weight of each product."),
  "shrink-and-stretch-film": a([q("Width", ["18 in", "12 in", "20 in", "Other width (tell us below)"]), q("Thickness", ["23 micron", "19 micron", "30 micron", "Not sure, suggest one"]), q("Used for", ["Wrapping pallets", "Bundling products", "Shrink packing"])], ROLLS, N_SIZE),
  "cling-film-and-foil-rolls": a([q("Width", ["12 in", "18 in", "Other width (tell us below)"]), q("Length of each roll", ["100 m", "300 m", "30 m", "Other length (tell us below)"]), q("What do you need?", ["Cling film", "Aluminium foil"])], ROLLS, N_SIZE),
  "aluminium-containers-and-silver-pouches": a([q("Capacity", ["250 ml", "450 ml", "660 ml", "750 ml", "Other (tell us below)"]), q("Lid", ["Paper lid", "Foil lid", "Without lid"]), q("Your logo on it", ["No logo", "Printed lid", "Logo sticker"])], PRINTS, N_DESIGN),
  "baking-paper": a([WRAP, q("Used for", ["Oven baking", "Lining trays", "Wrapping food"])], PRINTS, N_SIZE),
  "kraft-wrapping-paper-rolls": a([q("Width", ["24 in", "18 in", "36 in", "Other width (tell us below)"]), q("Length of each roll", ["50 m", "100 m", "Other length (tell us below)"]), q("Paper weight", ["80 GSM", "60 GSM", "100 GSM", "Not sure, suggest one"])], ROLLS, N_SIZE),
};
