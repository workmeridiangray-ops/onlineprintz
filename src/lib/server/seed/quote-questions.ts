import type { OptionGroup } from "@/lib/types";

/**
 * What customers are asked for each made-to-order product, on top of the type questions that set the price.
 * Sizes, paper weights and the questions themselves follow what Indian print and packaging sites ask on their own
 * order pages (competitor order-flow study, Dec 2026). Edit per product in Admin → Products.
 */
type Ask = { options: OptionGroup[]; qty: number[]; note: string };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const q = (label: string, choices: string[]): OptionGroup => ({ id: `ask-${slug(label)}`, label, choices: choices.map((c) => ({ id: slug(c), label: c })), display: choices.length > 6 ? "dropdown" : "tiles" });
const OTHER = "Other size (tell us below)";
const size = (...l: string[]) => q("Size", [...l, OTHER]);

// Asked last on every printed product: 3 in 4 competitor pages ask about the design, about half about delivery speed.
const DESIGN = q("Your design", ["I'll upload my design", "I need help with the design", "I'll send it later"]);
const WHEN = q("When do you need it?", ["Standard delivery", "Urgent, as early as possible", "By a fixed date (tell us below)"]);

const SIDES = q("Printed sides", ["One side", "Both sides"]);
const LAM = q("Lamination", ["Matte", "Glossy", "Velvet (soft touch)", "No lamination"]);
const CORNERS = q("Corners", ["Square corners", "Rounded corners"]);
const TURN = q("Orientation", ["Portrait", "Landscape"]);
const INK = q("Print colours", ["Full colour", "1 colour", "2 colours", "No printing"]);
const INK_ON = q("Print colours", ["Full colour", "1 colour", "2 colours"]);
const MARK = q("How should your logo go on?", ["UV print", "Laser engraving", "Screen print", "Not sure, suggest one"]);
const WEAR_MARK = q("Printing method", ["DTF print", "Embroidery", "Screen print", "Puff print", "Not sure, suggest one"]);
const WEAR = q("Garment sizes", ["Mixed sizes (list them below)", "All S", "All M", "All L", "All XL", "All 2XL", "All 3XL"]);
const WEAR_PLACE = q("Where should your design go?", ["Front", "Back", "Front and back", "Left chest", "Sleeve"]);
const BODY = q("Product colour", ["Black", "White", "Navy blue", "Red", "Grey", "Royal blue", "Maroon", "Other (tell us below)"]);
const GIFT_COLOUR = q("Product colour", ["Black", "White", "Blue", "Red", "Silver", "Other (tell us below)"]);
const NAMES = q("Names on each piece", ["Same design on all", "Different name on each"]);
const WRAP_GIFT = q("Gift wrapping", ["No", "Yes, add gift wrapping"]);
const ENVELOPE = q("Envelopes", ["No envelopes", "Plain envelopes", "Printed envelopes"]);
const RULING = q("Inside pages", ["Ruled", "Plain", "Printed with my design"]);
const PAGES = q("Number of pages", ["80 pages", "100 pages", "160 pages", "200 pages", "Other (tell us below)"]);
const FRAME = q("Frame", ["No frame", "Black frame", "White frame", "Brown frame"]);
const PLACE = q("Where will it be used?", ["Indoors", "Outdoors"]);
const FIT = q("Do you need fitting?", ["No, just the product", "Yes, please quote for fitting"]);
const EDGES = q("Edges and hanging", ["Eyelets in the corners", "Eyelets every 2 feet", "Pole pocket, top and bottom", "Pole pocket, top only", "Trimmed, no eyelets"]);
const BAG_PRINT = q("Printing on the bag", ["Front only", "Same design front and back", "Different design on each side", "No printing"]);
const FOOD_TYPE = q("Food type", ["Dry food", "Oily food", "Food with gravy"]);
const INSIDE = q("What goes inside?", ["Dry food or snacks", "Tea, coffee or spices", "Powder", "Something else (tell us below)"]);
const TAPE_W = q("Tape width", ["48 mm (2 in)", "24 mm (1 in)", "36 mm (1.5 in)", "72 mm (3 in)"]);
const TAPE_L = q("Length of each roll", ["65 m", "50 m", "100 m", "Other length (tell us below)"]);
const WRAPS = size("6 × 6 in", "10 × 10 in", "12 × 12 in", "15 × 20 in", "Roll");
const POUCH = size("4 × 7 in (100 g)", "5 × 8 in (200 g)", "6 × 9 in (250 g)", "7 × 10 in (500 g)", "9.4 × 12.5 in (1 kg)");
const COURIER = size("6 × 8 in", "8 × 10 in", "10 × 12 in", "10 × 14 in", "12 × 16 in", "14 × 18 in", "20 × 23 in");
const PAPER_BAG = size("8 × 3.5 × 10 in", "10 × 4 × 12 in", "12 × 5 × 16 in", "16 × 4 × 12 in");
const RIGID = size("4 × 4 × 1 in", "5 × 7 × 1.5 in", "6 × 6 × 1.5 in", "8 × 8 × 2 in", "10 × 8 × 4 in");
const CARD = size("89 × 51 mm (standard)", "91 × 55 mm", "85 × 55 mm", "64 × 64 mm (square)", "85 × 35 mm (mini)");
const LOAD = q("Weight it must carry", ["Up to 1 kg", "1 to 3 kg", "3 to 5 kg", "More than 5 kg"]);

const PRINTS = [100, 200, 300, 500, 1000, 2000, 5000];
const GIFTS = [10, 25, 50, 100, 250, 500];
const SINGLES = [1, 2, 5, 10, 25, 50];
const BOXES = [100, 250, 500, 1000, 2000, 5000];
const ROLLS = [1, 6, 12, 24, 48, 100];

const N_DESIGN = "Text to print, colours, your deadline or anything else we should know.";
const N_SIZE = "Exact size if it isn't listed, delivery city and your deadline.";
const N_WEAR = "How many of each size (for example S 10, M 20, L 15), the colour and your deadline.";
const N_BOX = "Inside length × width × height, what goes in it and its weight.";

/** A printed product: its own questions, then the design and delivery questions. */
const a = (options: OptionGroup[], qty: number[], note: string): Ask => ({ options: [...options, DESIGN, WHEN], qty, note });
/** A plain, unprinted product: no design to ask about. */
const plain = (options: OptionGroup[], qty: number[], note: string): Ask => ({ options: [...options, WHEN], qty, note });

export const QUOTE_QUESTIONS: Record<string, Ask> = {
  // Clothing and bags
  "polo-and-custom-t-shirts": a([WEAR, BODY, q("Fabric weight", ["180 GSM cotton", "200 GSM", "240 GSM cotton", "140 GSM dry-fit", "Not sure, suggest one"]), WEAR_MARK, WEAR_PLACE], GIFTS, N_WEAR),
  "hoodies-jackets-and-uniforms": a([WEAR, BODY, q("Fabric weight", ["300 GSM", "320 GSM", "240 GSM", "Not sure, suggest one"]), WEAR_MARK, WEAR_PLACE], GIFTS, N_WEAR),
  "custom-caps-and-hats": a([q("Cap size", ["Adult, adjustable", "Kids, adjustable"]), BODY, WEAR_MARK, q("Where should your design go?", ["Front", "Front and side", "Front and back"])], GIFTS, N_DESIGN),
  "custom-scarves-and-mufflers": a([size("60 × 60 cm", "90 × 90 cm", "30 × 180 cm", "70 × 180 cm"), SIDES], GIFTS, N_DESIGN),
  "custom-printed-shoes": a([q("Shoe sizes", ["Mixed sizes (list them below)", "All one size (tell us below)"]), BODY], GIFTS, "How many pairs of each UK/India size, and your deadline."),
  "backpacks-duffels-and-laptop-bags": a([q("Size", ["Standard", "Fits a 14 in laptop", "Fits a 15.6 in laptop", OTHER]), BODY, q("Printing method", ["Screen print", "DTF print", "Embroidery", "Not sure, suggest one"]), q("Printed sides", ["One side", "Both sides", "All over"])], GIFTS, N_DESIGN),
  // Cards and stationery
  "special-business-cards": a([CARD, SIDES, LAM, CORNERS], PRINTS, N_DESIGN),
  "notebooks-diaries-and-planners": a([size("A5", "A4", "B5", "A6"), PAGES, RULING, GIFT_COLOUR, q("How should your logo go on?", ["UV print", "Embossed", "Foil stamped", "Full printed cover", "Not sure, suggest one"])], GIFTS, "Text or names to print, where the logo goes and your deadline."),
  "custom-calendars": a([size("6 × 9 in", "A5", "A4", "9 × 12 in", "12 × 18 in", "A3"), q("Sheets", ["6 sheets + cover, both sides printed", "12 sheets + cover, one side printed", "Single sheet, full year"]), q("Which year?", ["2027", "2028", "Starts from another month"]), q("Lamination", ["Matte", "Glossy", "No lamination"])], GIFTS, "Start month, dates to highlight and your deadline."),
  "rubber-stamps-and-seals": a([size("18 × 43 mm", "18 × 55 mm", "20 × 50 mm", "22 × 55 mm", "22 × 67 mm", "Round, 40 mm"), q("Ink colour", ["Blue", "Black", "Red", "Green", "Violet"]), q("What goes on it?", ["Text only", "Logo and text", "Signature"]), q("Text alignment", ["Centre", "Left", "Right"])], SINGLES, "Type the exact text for each stamp, line by line."),
  "invitation-and-wedding-cards": a([size("5 × 7 in", "5 × 8 in", "6 × 9 in", "A5", "A6", "DL (99 × 210 mm)"), q("Printed sides", ["Front only", "Front and back", "Front, inside and back"]), LAM, ENVELOPE], PRINTS, "Event date, names and the exact wording."),
  "letter-sheets-and-note-cards": a([size("A5", "A6", "A4", "DL (99 × 210 mm)"), SIDES, CORNERS, ENVELOPE], PRINTS, N_DESIGN),
  "letter-pads-and-special-letterheads": a([size("A4 (210 × 297 mm)", "A5 (148 × 210 mm)"), q("Paper weight", ["100 GSM bond", "120 GSM", "90 GSM", "80 GSM", "Not sure, suggest one"]), SIDES, q("How do you want them?", ["Loose sheets", "Pads of 50", "Pads of 100"])], PRINTS, N_DESIGN),
  "printed-envelopes": a([size("DL (114 × 229 mm)", "9.25 × 4.25 in", "C5 (162 × 229 mm)", "C4 (229 × 324 mm)", "9 × 12 in (fits A4)"), q("Paper weight", ["100 GSM", "120 GSM", "90 GSM", "80 GSM", "Not sure, suggest one"]), q("Print colours", ["Full colour", "2 colours", "1 colour"]), q("Printed sides", ["Front only", "Front and back"])], PRINTS, N_DESIGN),
  "notepads-and-memo-pads": a([size("A5", "A6", "A4", "DL (99 × 210 mm)", "3 × 3 in", "3 × 4 in"), q("Sheets in each pad", ["50 sheets", "100 sheets"]), q("Inside pages", ["Plain with logo", "Ruled with logo", "Ruled only", "Printed with my design"]), q("Binding", ["Glued at the top", "Spiral", "Wiro"])], [10, 25, 50, 100, 250, 500], N_DESIGN),
  postcards: a([size("A6 (148 × 105 mm)", "5 × 7 in", "A5", "8.5 × 5.5 in"), SIDES, q("Paper", ["350 GSM matte", "350 GSM glossy", "300 GSM", "Not sure, suggest one"]), CORNERS], PRINTS, N_DESIGN),
  "greeting-cards": a([size("A5", "A6", "5 × 7 in", "DL (99 × 210 mm)", "A4"), TURN, q("Printed sides", ["Front only", "Front and back", "Front, inside and back"]), q("Lamination", ["Matte", "Glossy", "No lamination"]), ENVELOPE], PRINTS, "Occasion, the message inside and your deadline."),
  "special-bookmarks": a([size("2 × 6 in", "2 × 7 in", "2 × 8 in"), SIDES, q("Lamination", ["Matte", "Glossy", "No lamination"]), q("Tassel", ["No tassel", "With tassel"])], PRINTS, N_DESIGN),
  "special-certificates": a([size("A4", "A3", "A5", "B5"), TURN, q("Paper weight", ["300 GSM", "250 GSM", "Not sure, suggest one"]), q("Names on each certificate", ["Leave blank to fill by hand", "Print a different name on each"]), FRAME], PRINTS, "Event name, date and whether you have a list of names."),
  "loyalty-gift-and-discount-cards": a([CARD, SIDES, LAM, q("Numbering", ["No numbering", "Serial numbers", "Barcode or QR on each"])], PRINTS, N_DESIGN),
  "presentation-folders-and-files": a([size("9 × 12 in (fits A4)", "6 × 9 in", "Legal"), q("Printed sides", ["Outside only", "Outside and inside"]), LAM, q("Inside pockets", ["1 pocket", "2 pockets", "No pockets"])], PRINTS, N_DESIGN),
  "bill-books-and-receipt-books": a([size("A5 (148 × 210 mm)", "A4 (210 × 297 mm)", "A6 (105 × 148 mm)", "DL (210 × 99 mm)"), q("Copies of each bill", ["Duplicate (original + 1)", "Triplicate (original + 2)", "Original only"]), q("Copy paper", ["Carbonless", "Regular, with carbon paper"]), q("Bills in each book", ["50 bills", "100 bills"]), q("Print colours", ["1 colour", "Full colour"]), q("Bill numbering", ["Yes, start from 1", "Yes, start from another number", "No numbering"])], [5, 10, 25, 50, 100, 250], "GSTIN, starting number and the columns you need."),
  "event-tickets-and-wristbands": a([size("Wristband, 25 × 254 mm", "Wristband, 20 × 254 mm", "Ticket, 2 × 5.5 in", "Ticket, 3 × 7 in"), q("Wristband paper", ["Tyvek, waterproof", "Non-tearable", "Fabric", "Not a wristband"]), q("Numbering", ["Serial numbers", "QR code on each", "No numbering"]), q("Print colours", ["Full colour", "1 colour"])], PRINTS, "Event date and the first ticket number."),
  "folded-and-special-flyers": a([size("A5", "A4", "A6", "DL (99 × 210 mm)", "A3"), q("Paper weight", ["130 GSM", "170 GSM", "90 GSM", "300 GSM", "Not sure, suggest one"]), SIDES, TURN], PRINTS, N_DESIGN),
  "booklets-and-catalogues": a([size("A4", "A5", "DL (99 × 210 mm)", "8 × 8 in", "6 × 6 in"), q("Number of pages, cover included", ["8 pages", "12 pages", "16 pages", "24 pages", "32 pages", "64 pages", "Other (tell us below)"]), q("Inside paper", ["130 GSM", "170 GSM", "100 GSM", "Not sure, suggest one"]), q("Cover lamination", ["Matte", "Glossy", "No lamination"]), TURN], [25, 50, 100, 200, 500, 1000], N_DESIGN),
  "folded-and-waterproof-menus": a([size("A4", "A5", "A3", "DL (99 × 210 mm)"), q("Paper", ["300 GSM board", "130 GSM paper", "225 GSM paper", "Not sure, suggest one"]), q("Lamination", ["Matte", "Glossy", "Pouch lamination, wipe-clean", "No lamination"]), SIDES], [10, 25, 50, 100, 250, 500], N_DESIGN),
  // Gifts
  "bottles-flasks-and-tumblers": a([q("Capacity", ["500 ml", "600 ml", "750 ml", "900 ml", "1 litre", "Not sure, suggest one"]), GIFT_COLOUR, MARK, NAMES, WRAP_GIFT], GIFTS, "Budget per piece, where the logo goes and your deadline."),
  "custom-printed-mugs": a([q("Capacity", ["325 ml (11 oz)", "350 ml", "440 ml (15 oz)", "Not sure, suggest one"]), q("Mug colour", ["White", "Black", "White with coloured inside", "Other (tell us below)"]), q("Printed area", ["Wraparound", "Front only", "Front and back"]), NAMES, WRAP_GIFT], GIFTS, N_DESIGN),
  "metal-acrylic-and-photo-keychains": a([size("Small (up to 1.5 in)", "Medium (2 in)", "Large (2.5 in)"), SIDES, NAMES], GIFTS, N_DESIGN),
  "gift-sets-and-welcome-kits": a([q("Items in each set", ["2 items", "3 items", "4 items", "5 items", "6 or more"]), q("Budget per set", ["Up to ₹500", "₹500 to ₹1,000", "₹1,000 to ₹2,000", "Above ₹2,000"]), q("Who is it for?", ["New joiners", "Clients", "Festival gifting", "Event guests"]), q("Box", ["Printed box", "Plain box", "No box"]), NAMES], GIFTS, "What you want inside, T-shirt sizes if any, and your deadline."),
  "awards-trophies-and-mementos": a([q("Height", ["6 in", "4 to 5 in", "7 to 8 in", "9 to 10 in", "12 in", "Not sure, suggest one"]), q("Name plate", ["Same text on all", "Different name on each"]), q("How should the text go on?", ["Laser engraving", "UV print", "Printed sticker plate", "Not sure, suggest one"])], SINGLES, "Award titles, names and the event date."),
  "medals-and-round-pins": a([size("44 mm", "58 mm", "33 mm", "60 mm", "75 mm"), q("Medal ribbon", ["No ribbon", "Plain ribbon", "Printed ribbon"]), q("Pin back", ["Safety pin", "Magnet", "Not a pin"])], GIFTS, N_DESIGN),
  "custom-puzzles-and-games": a([size("A4", "A3", "A5"), q("Number of pieces", ["Up to 50", "100 to 150", "250 to 300", "500", "Not a puzzle"]), NAMES], SINGLES, N_DESIGN),
  "premium-gift-boxes": a([RIGID, q("Lamination", ["Matte", "Glossy", "Velvet (soft touch)", "Not sure, suggest one"]), q("How should it open?", ["Lift-off lid", "Magnetic flap", "Slide-out drawer"]), q("Inside fitting", ["Empty box", "Paper filler", "Cut foam or divider"])], [25, 50, 100, 250, 500, 1000], N_BOX),
  "umbrellas-and-outdoor-gifts": a([q("Umbrella size", ["21 in, folding", "23 in, straight", "30 in, golf", "Not an umbrella (tell us below)"]), BODY, q("Printed panels", ["1 panel", "2 panels", "Alternate panels", "All panels"])], GIFTS, N_DESIGN),
  "caricatures-and-bobbleheads": a([q("Height", ["6 in", "8 in", "10 in", "Not sure, suggest one"]), q("People in each piece", ["1 person", "2 people", "3 or more (tell us below)"])], SINGLES, "Outfit, pose and the name to add. Upload a clear front-facing photo."),
  "pet-tags-and-accessories": a([size("25 mm", "30 mm", "38 mm"), SIDES], SINGLES, "Pet's name and the phone number to print."),
  "home-and-living-gifts": a([size("Small", "Medium", "Large"), GIFT_COLOUR, MARK, NAMES, WRAP_GIFT], GIFTS, "Budget per piece and your deadline."),
  "acrylic-and-wooden-coasters": a([q("Coaster shape", ["Square, 3.5 in", "Circle, 3.5 in", "Square with rounded corners, 3.5 in", "Other (tell us below)"]), q("Coasters in each set", ["Single", "Set of 4", "Set of 6"]), q("Designs in a set", ["Same design on all", "Different designs"])], GIFTS, N_DESIGN),
  "printed-cushions-and-pillows": a([size("12 × 12 in", "16 × 16 in", "18 × 18 in"), SIDES, q("Filling", ["Cover with filling", "Cover only"]), NAMES], SINGLES, N_DESIGN),
  "custom-printed-pens": a([GIFT_COLOUR, q("Ink colour", ["Blue", "Black", "Mixed"]), MARK, NAMES, q("Pen box", ["No box", "Gift box"])], [50, 100, 200, 300, 500, 1000], "The text to print and your deadline."),
  "mouse-pads-and-desk-accessories": a([size("8.8 × 7 in", "10 × 8 in", "12 × 30 in desk mat"), NAMES], GIFTS, N_DESIGN),
  "id-cards-lanyards-and-holders": a([q("What do you need?", ["Cards + lanyards", "Lanyards only", "ID cards only", "Cards + lanyards + holders"]), q("Lanyard width", ["20 mm", "16 mm", "12 mm", "No lanyard"]), q("Lanyard hook", ["Fish hook", "Lever hook", "Oval hook", "Metal swivel hook", "No lanyard"]), q("Lanyard ends", ["Single end", "Double end", "No lanyard"]), SIDES], GIFTS, "Lanyard colour, and whether you have a list of names and photos."),
  "visiting-card-holders": a([GIFT_COLOUR, MARK, NAMES], GIFTS, N_DESIGN),
  "phone-cases-and-tech-accessories": a([q("Phone or device", ["Not for one model", "iPhone (model below)", "Samsung (model below)", "OnePlus (model below)", "Other (model below)"]), GIFT_COLOUR, MARK, NAMES], GIFTS, "Exact device model and your deadline."),
  // Photos, posters and signs
  "special-posters": a([size("A3", "A4", "A2", "A1", "A0", "12 × 18 in", "18 × 24 in", "24 × 36 in"), TURN, q("Lamination", ["Matte", "Glossy", "No lamination"]), FRAME], SINGLES, N_SIZE),
  "canvas-and-wall-art-prints": a([size("12 × 12 in", "12 × 18 in", "18 × 18 in", "18 × 24 in", "24 × 36 in", "A4", "A3"), q("Orientation", ["Landscape", "Portrait", "Square"]), q("Frame", ["Stretched on a frame, ready to hang", "Print only, rolled", "Black frame", "White frame", "Brown frame"])], SINGLES, "Exact size and where it will hang. Upload your photo if it's ready."),
  "photo-prints": a([size("4 × 6 in", "5 × 7 in", "6 × 8 in", "8 × 10 in", "A4", "12 × 18 in"), q("Photo paper", ["Glossy", "Matte"]), q("Photos", ["Same photo on all", "Different photo on each"])], GIFTS, N_DESIGN),
  "acrylic-metal-and-led-signs": a([size("12 × 18 in", "12 × 12 in", "6 × 12 in", "8 × 8 in", "18 × 24 in", "24 × 36 in"), q("Board thickness", ["3 mm", "5 mm", "8 mm", "Not sure, suggest one"]), PLACE, q("How will it be fixed?", ["Wall, with metal studs", "Wall, with double-sided tape", "Table top", "Hanging", "On a post or stand"]), FIT], SINGLES, N_SIZE),
  "l-banners-x-banners-and-backdrops": a([size("2.5 × 6 ft", "3 × 6 ft", "2 × 5 ft", "4 × 6 ft", "8 × 8 ft backdrop", "10 × 8 ft backdrop"), q("Stand", ["Standard stand + print", "Premium stand + print", "Print only"]), PLACE], SINGLES, N_SIZE),
  "mesh-event-and-special-banners": a([size("3 × 4 ft", "3 × 6 ft", "4 × 6 ft", "4 × 8 ft", "6 × 8 ft", "2 × 10 ft"), EDGES, SIDES, PLACE], SINGLES, N_SIZE),
  "custom-flags": a([size("7.5 × 2 ft", "8 × 2 ft", "10 × 2 ft", "13 × 2 ft", "3 × 5 ft", "4 × 6 in table flag"), SIDES, q("Base", ["Flag only", "Spike base, for soft ground", "Cross base, for hard floors", "Cross base with water bag"])], SINGLES, N_SIZE),
  "event-tents-and-displays": a([q("Size", ["10 × 10 ft", "6 × 6 ft", "10 × 15 ft", "10 × 20 ft", "6 ft table cover", OTHER]), q("Walls", ["Roof only", "Roof + back wall", "Roof + back and side walls", "Roof + half walls", "Not a tent"]), q("Frame", ["With frame", "Fabric only"])], SINGLES, "Event date, city and what to print on each side."),
  "wall-and-floor-graphics": a([size("12 × 12 in", "18 × 18 in", "18 × 24 in", "24 × 24 in", "24 × 36 in"), PLACE, q("Surface", ["Painted wall", "Tiles", "Glass", "Concrete floor", "Other (tell us below)"]), FIT], SINGLES, "Exact width × height and the city."),
  "roll-floor-and-special-stickers": a([size("2 × 2 in", "1.5 × 1.5 in", "3 × 3 in", "2 × 3 in", "4 × 4 in", "4 × 6 in"), q("Sticker material", ["Paper", "White PVC, waterproof", "Clear PVC", "Not sure, suggest one"]), q("Lamination", ["Matte", "Glossy", "No lamination"]), q("Supplied as", ["Sheets", "Single cut pieces", "Rolls"])], PRINTS, N_DESIGN),
  "barcode-and-school-labels": a([size("2 × 1 in", "3 × 2 in", "4 × 2 in", "4 × 3 in", "4 × 6 in"), q("Label corners", ["Rounded corners", "Square corners"]), q("Supplied as", ["Rolls", "Sheets"]), q("Text on each label", ["Same on all", "Different on each (I'll send a list)"])], PRINTS, N_DESIGN),
  // Boxes and bags
  "food-handle-and-slim-product-boxes": a([size("5 × 3 × 1.5 in", "5 × 5 × 1.5 in", "7 × 3.25 × 1.5 in", "9 × 3 × 1.5 in", "6 × 4 × 4 in", "7 × 7 × 3 in"), q("Board weight", ["300 GSM", "350 GSM", "400 GSM", "Not sure, suggest one"]), LAM, q("Print area", ["Outside only", "Outside and inside", "No printing"])], BOXES, N_BOX),
  "kraft-and-handle-paper-bags": a([PAPER_BAG, q("Paper weight", ["120 GSM", "140 GSM", "170 GSM", "Not sure, suggest one"]), BAG_PRINT, LOAD], BOXES, N_SIZE),
  "corrugated-shipping-boxes": a([size("4 × 4 × 4 in", "6 × 4 × 3.5 in", "8.5 × 6 × 3 in", "12 × 10 × 8 in", "15 × 12 × 10 in", "18 × 12 × 12 in"), INK, q("Weight it must carry", ["Up to 2 kg", "2 to 5 kg", "5 to 10 kg", "10 to 20 kg", "More than 20 kg"])], BOXES, N_BOX),
  "compostable-food-containers": a([size("250 ml or 6 in", "500 ml or 8 in", "750 ml or 10 in", "1000 ml or 12 in"), q("Lid", ["With lid", "Without lid"]), q("Your logo on it", ["No logo", "Printed logo", "Logo sticker"])], BOXES, "Food you serve in it and how many you need each month."),
  "gift-and-hamper-boxes": a([RIGID, LAM, q("Inside fitting", ["Empty box", "Paper filler", "Cut foam or divider"]), q("Special printing", ["None", "Gold foil", "Silver foil", "Spot UV"])], [25, 50, 100, 250, 500, 1000], N_BOX),
  "tuck-top-and-5-ply-mailer-boxes": a([size("6.25 × 3.5 × 2 in", "4.5 × 4.5 × 2.5 in", "10 × 6 × 6 in", "12 × 8 × 8 in", "13 × 10 × 7 in", "14 × 10 × 10 in"), q("Print area", ["Outside only", "Outside and inside", "No printing"]), INK], BOXES, N_BOX),
  "kraft-and-zip-courier-bags": a([COURIER, INK, q("Pocket for the invoice", ["No", "Yes"])], BOXES, N_SIZE),
  "ripple-clear-and-special-cups": a([q("Capacity", ["250 ml (8 oz)", "100 ml", "150 ml", "200 ml", "350 ml (12 oz)", "450 ml (16 oz)"]), q("Used for", ["Hot drinks", "Cold drinks", "Ice cream or dessert"]), q("Lids", ["With lids", "Without lids"]), INK], BOXES, N_DESIGN),
  "jute-cotton-and-canvas-bags": a([size("14 × 16 in", "11 × 12 in", "14 × 14 in", "15 × 16 in", "9 × 12 in", "4 × 6 in pouch"), q("Fabric weight", ["140 GSM", "220 GSM", "320 GSM canvas", "Not sure, suggest one"]), BAG_PRINT, q("Printing method", ["Screen print", "DTF print", "Embroidery", "No printing"])], GIFTS, N_SIZE),
  "slim-takeaway-boxes": a([size("5 × 4 × 2 in (500 ml)", "6 × 4.5 × 2.5 in (750 ml)", "7 × 5 × 2.5 in (1000 ml)", "8.5 × 6 × 3 in (1500 ml)"), INK, FOOD_TYPE], BOXES, N_BOX),
  "special-ribbons-and-sleeves": a([q("What do you need?", ["Ribbon", "Box sleeve", "Bottle or jar band"]), q("Ribbon width", ["19 mm (0.75 in)", "25 mm (1 in)", "12 mm (0.5 in)", "38 mm (1.5 in)", "Not a ribbon"]), INK_ON], BOXES, "Ribbon length and colour, or the size of the box or bottle it wraps around."),
  "foil-velvet-and-barcode-tags": a([size("2 × 3.5 in", "2 × 2 in", "2.5 × 2.5 in", "2 × 6 in", "2.75 × 4.25 in"), q("Card weight", ["350 GSM", "300 GSM", "400 GSM", "Not sure, suggest one"]), SIDES, q("String", ["Hole with string", "Hole only", "No hole"])], PRINTS, N_DESIGN),
  "food-and-kraft-stand-up-pouches": a([POUCH, q("Printing", ["Full printed pouch", "Plain pouch with my label", "Plain pouch"]), q("Clear window", ["No window", "With window"]), INSIDE], BOXES, N_DESIGN),
  "cake-and-cupcake-boxes": a([size("8 × 8 × 4 in (½ kg cake)", "10 × 10 × 4 in (1 kg cake)", "12 × 12 × 5 in (1.5 kg cake)", "9 × 6 × 3 in (pastries)", "4 × 4 × 3 in (1 pastry)", "6 cupcakes", "12 cupcakes"), INK, q("Lamination", ["Matte", "Glossy", "No lamination"]), q("Cake board", ["No board", "With board"])], BOXES, N_BOX),
  "rope-handle-gift-bags": a([size("8 × 3.5 × 10 in", "5.5 × 3 × 9 in", "10 × 4 × 12 in", "14.5 × 3 × 9 in", "12 × 5 × 16 in"), q("Lamination", ["Matte", "Glossy", "No lamination"]), BAG_PRINT, q("Handle colour", ["Match the bag", "Black", "White", "Gold", "Other (tell us below)"])], BOXES, N_SIZE),
  "pizza-boxes": a([size("8 × 8 × 1.5 in", "10 × 10 × 1.5 in", "12 × 12 × 1.5 in", "7 × 7 × 1.5 in", "14 × 14 × 2 in"), q("Print colours", ["1 colour, top only", "1 colour, all over", "Full colour", "No printing"])], BOXES, N_DESIGN),
  "jewellery-sweet-and-dry-fruit-boxes": a([size("2 × 2 × 1.5 in", "3 × 3 × 1.5 in", "4 × 4 × 1.5 in", "5 × 6 × 1.5 in", "7 × 8 × 1.5 in", "8 × 12 × 1.5 in"), q("How should it open?", ["Lift-off lid", "Magnetic flap", "Slide-out drawer"]), q("Compartments", ["1", "2", "4", "6"]), q("Special printing", ["None", "Gold foil", "Silver foil", "Spot UV"])], [25, 50, 100, 250, 500, 1000], N_BOX),
  "paper-tube-boxes": a([size("2.5 in wide × 6 in tall", "2.5 in wide × 10 in tall", "2.5 in wide × 12 in tall", "2.5 in wide × 18 in tall", "2.5 in wide × 24 in tall"), INK, q("Lid", ["Paper lid", "Metal lid", "Plastic cap"])], BOXES, N_BOX),
  "magnetic-rigid-boxes": a([RIGID, q("Lamination", ["Matte", "Glossy", "Velvet (soft touch)"]), q("Special printing", ["None", "Gold foil", "Silver foil", "Spot UV"]), q("Inside fitting", ["Empty box", "Cut foam", "Satin or paper lining"])], [25, 50, 100, 250, 500, 1000], N_BOX),
  "grocery-and-takeaway-paper-bags": a([size("5 × 9 in", "6.5 × 11 in", "8 × 11 in", "10 × 14 in", "12 × 16 in"), INK, LOAD], BOXES, N_SIZE),
  "special-medicine-and-bottle-boxes": a([size("1.75 × 1.75 × 5 in", "2.5 × 2.5 × 6 in", "2 × 1 × 4 in", "3 × 3 × 4 in", "30 × 20 × 110 mm"), q("Board weight", ["300 GSM", "350 GSM", "Not sure, suggest one"]), LAM, q("Leaflet inside", ["No leaflet", "With printed leaflet"])], BOXES, N_BOX),
  "special-paper-courier-bags": a([COURIER, INK, q("Sealing strip", ["One strip", "Two strips (for returns)"])], BOXES, N_SIZE),
  "hexagon-pillow-and-window-boxes": a([size("Small (up to 4 in)", "Medium (4 to 6 in)", "Large (6 to 9 in)"), q("Board weight", ["300 GSM", "350 GSM", "Not sure, suggest one"]), LAM, INK], BOXES, N_BOX),
  "special-zip-lock-bags": a([size("4 × 6 in", "5 × 7 in", "6 × 8 in", "8 × 10 in", "10 × 12 in", "12 × 16 in"), q("Thickness", ["60 micron", "75 micron", "100 micron", "Not sure, suggest one"]), INK], BOXES, N_SIZE),
  "bakery-and-sandwich-paper-bags": a([size("5 × 9 in", "4 × 8 in", "6.5 × 11 in", "4 × 14 in for baguettes"), INK, q("Food type", ["Dry baked food", "Oily food"])], BOXES, N_SIZE),
  "counter-display-boxes": a([size("Small (6 × 4 × 6 in)", "Medium (10 × 6 × 8 in)", "Large (14 × 10 × 12 in)"), q("Lamination", ["Matte", "Glossy", "No lamination"]), q("Units it must hold", ["Up to 12", "12 to 24", "More than 24"])], [10, 25, 50, 100, 250, 500], N_BOX),
  "non-woven-carry-bags": a([size("12 × 15 in", "9 × 12 in", "14 × 18 in", "16 × 20 in"), BODY, BAG_PRINT, q("Fabric weight", ["80 GSM", "60 GSM", "100 GSM", "Not sure, suggest one"])], BOXES, N_SIZE),
  "flat-pouches-and-sachets": a([size("3 × 4 in", "4 × 6 in", "5 × 7 in", "6 × 9 in"), INK, INSIDE], BOXES, N_DESIGN),
  "foil-barrier-pouches": a([POUCH, INK, q("Closing", ["Zip", "Heat seal only"]), INSIDE], BOXES, "What goes inside and how long it must stay fresh."),
  // Wraps, tapes and packing
  "plain-packing-tape": plain([TAPE_W, TAPE_L], ROLLS, N_SIZE),
  "kraft-and-pvc-printed-tape": a([TAPE_W, TAPE_L, q("Print colours", ["1 colour", "2 colours", "3 colours"]), q("Have we printed this design before?", ["No, new design", "Yes, repeat order"])], ROLLS, N_DESIGN),
  "kraft-paper-tape": plain([TAPE_W, TAPE_L, q("Glue", ["Self-adhesive", "Water-activated", "Not sure, suggest one"])], ROLLS, N_SIZE),
  "plain-tissue-paper": plain([size("20 × 30 in", "15 × 20 in", "10 × 15 in", "18 × 24 in"), q("Paper weight", ["17 GSM", "22 GSM", "Not sure, suggest one"])], BOXES, "Colour you want and your delivery city."),
  "custom-printed-tissue-paper": a([size("20 × 30 in", "17 × 23 in", "15 × 20 in", "10 × 15 in"), INK_ON, q("Pattern", ["Repeated logo", "One large design", "Not sure, suggest one"])], BOXES, N_DESIGN),
  "special-gift-wrapping-paper": a([size("19 × 27 in", "18 × 25 in", "14 × 20 in", "19 × 19 in", "Roll"), q("Paper weight", ["90 GSM", "130 GSM", "Not sure, suggest one"]), SIDES], BOXES, N_DESIGN),
  "printed-food-wrapping-paper": a([WRAPS, INK, FOOD_TYPE], BOXES, N_DESIGN),
  "printed-butter-paper": a([WRAPS, INK_ON, FOOD_TYPE], BOXES, N_DESIGN),
  "butter-paper": plain([WRAPS, FOOD_TYPE], BOXES, N_SIZE),
  "deli-and-sandwich-paper": a([WRAPS, INK, FOOD_TYPE], BOXES, N_DESIGN),
  "shredded-paper-filler": plain([q("Pack size", ["350 g", "1 kg", "5 kg", "10 kg"]), q("Cut", ["Crinkle cut", "Straight cut", "No preference"])], ROLLS, "Colour you want and your delivery city."),
  "foam-sheets-and-corrugated-rolls": plain([q("Width", ["1 m", "28 in", "32 in", "1 × 1 ft sheets", "1 × 2 ft sheets", "Other width (tell us below)"]), q("Length of each roll", ["50 m", "10 m", "20 m", "100 m", "Sheets, not a roll"]), q("Thickness", ["1 mm", "2 mm", "3 mm", "5 mm", "Not sure, suggest one"])], ROLLS, N_SIZE),
  "bubble-wrap-rolls": plain([q("Width", ["15 in", "20 in", "1 m", "Other width (tell us below)"]), q("Length of each roll", ["10 m", "20 m", "30 m", "100 m", "Other length (tell us below)"]), q("Bubble size", ["10 mm, standard", "20 to 25 mm, large"])], ROLLS, N_SIZE),
  "honeycomb-paper-wrap": plain([q("Width", ["15 in", "20 in", "Other width (tell us below)"]), q("Length of each roll", ["10 m", "20 m", "50 m", "100 m", "Other length (tell us below)"]), q("Dispenser box", ["Roll only", "With dispenser box"])], ROLLS, N_SIZE),
  "padded-paper-mailers": a([size("6 × 9 in", "4.5 × 9.5 in", "8 × 10 in", "10 × 12 in", "10 × 14 in"), INK, q("What goes inside?", ["Books or prints", "Clothing", "Small fragile items", "Something else (tell us below)"])], BOXES, N_SIZE),
  "glassine-and-cellophane-bags": a([size("4 × 6 in", "3 × 5 in", "5 × 7 in", "6 × 9 in"), INK, q("How should it close?", ["Open top", "Self-seal strip"])], BOXES, N_SIZE),
  "box-inserts-and-dividers": a([q("What do you need?", ["Cut slot for one product", "Divider with sections", "Flat base card"]), q("Insert made of", ["Thin card", "3 ply corrugated", "Foam", "Not sure, suggest one"]), INK], BOXES, "Inside size of your box, and the size and weight of each product."),
  "shrink-and-stretch-film": plain([q("Width", ["18 in", "3 in", "6 in", "12 in", "24 in", "Other width (tell us below)"]), q("Thickness", ["23 micron", "19 micron", "30 micron", "Not sure, suggest one"]), q("Used for", ["Wrapping pallets", "Bundling products", "Shrink packing"])], ROLLS, N_SIZE),
  "cling-film-and-foil-rolls": plain([q("What do you need?", ["Cling film", "Aluminium foil"]), q("Width", ["12 in", "18 in", "Other width (tell us below)"]), q("Length of each roll", ["100 m", "300 m", "30 m", "Other length (tell us below)"])], ROLLS, N_SIZE),
  "aluminium-containers-and-silver-pouches": a([q("Capacity", ["250 ml", "450 ml", "660 ml", "750 ml", "Other (tell us below)"]), q("Lid", ["Paper lid", "Foil lid", "Without lid"]), q("Your logo on it", ["No logo", "Printed lid", "Logo sticker"])], BOXES, N_DESIGN),
  "baking-paper": plain([WRAPS, q("Used for", ["Oven baking", "Lining trays", "Wrapping food"])], BOXES, N_SIZE),
  "kraft-wrapping-paper-rolls": plain([q("Width", ["24 in", "18 in", "36 in", "Other width (tell us below)"]), q("Length of each roll", ["50 m", "100 m", "Other length (tell us below)"]), q("Paper weight", ["80 GSM", "60 GSM", "120 GSM", "Not sure, suggest one"])], ROLLS, N_SIZE),
};
