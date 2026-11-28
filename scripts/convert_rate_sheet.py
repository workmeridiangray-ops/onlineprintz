"""
Converts a rate-sheet workbook (README / Products / Prices sheets, prices ex-GST per size × options × quantity)
into the store's catalog format: src/lib/server/seed/rate-sheet.json.gz

Usage: python3 scripts/convert_rate_sheet.py <workbook.xlsx> [--markup 0]
  --markup  percent added to every price (e.g. -5 to price 5% below the sheet)
"""
import gzip, hashlib, json, re, sys, collections
import openpyxl

src = sys.argv[1]
markup = 0.0
if "--markup" in sys.argv:
    markup = float(sys.argv[sys.argv.index("--markup") + 1])
OUT = "src/lib/server/seed/rate-sheet.json.gz"

def slug(s, sep="-"):
    s = s.lower().replace("&", " and ").replace('"', "in").replace("″", "in")
    s = re.sub(r"[^a-z0-9.]+", sep, s).strip(sep)
    s = s.replace(".", "_" if sep == "_" else "-")
    s = re.sub(re.escape(sep) + "+", sep, s)
    return s[:60] or "opt"

def clean(s):
    return re.sub(r"\s+", " ", str(s)).strip()

FIX = {"Shinny": "Shiny", "Gaurd": "Guard", "NonTear": "Non-Tear", "Thank you": "Thank You", "Labels(": "Labels (", "Rectangle Stickers": "Rectangle Stickers"}
def nice_name(n):
    n = clean(n)
    for a, b in FIX.items(): n = n.replace(a, b)
    n = n.replace("Metal Stickers – Luxury Custom Label", "Luxury Metal Stickers").replace("Round Edge Sq. Rectangle", "Round Edge Square & Rectangle Stickers")
    return n

def group_label(g):
    g = clean(g)
    g = re.sub(r"^Select ", "", g)
    return {"Paper & Print Type": "Paper & print", "Paper & Finish": "Paper & finish"}.get(g, g[0].upper() + g[1:])

# ── type-based store categories ──
CATS = [
    ("stickers", "Stickers", "Die-cut, shaped, vinyl, holographic and specialty stickers"),
    ("labels", "Product Labels", "Labels for food, bottles, jars, cosmetics, candles and more"),
    ("business-cards", "Business Cards & Stationery", "Cards, letterheads, envelopes and certificates"),
    ("cards-tags", "Thank You Cards & Tags", "Thank-you cards, hang tags and header cards"),
    ("boxes", "Boxes & Packaging", "Product boxes, mailers, sleeves, tapes and wrapping"),
    ("bags", "Bags & Courier Packaging", "Paper bags, courier poly bags, mailers and pouches"),
    ("marketing", "Marketing & Signage", "Flyers, brochures, posters, banners and displays"),
    ("promo", "Promotional & Gifts", "Badges, magnets, keychains, coasters and more"),
    ("ready", "Ready to Ship (Unprinted)", "Plain packaging supplies, in stock"),
]
def category(slug_, name, file_cat, sub):
    n = name.lower(); s = slug_.lower()
    if "not printed" in n or sub == "Ready to Buy": return "ready"
    if any(k in n for k in ["business card", "letterhead", "envelope", "certificate", "key card"]) and "mailer" not in n and "bubble" not in n: return "business-cards"
    if any(k in n for k in ["thank you", "hang tag", "tags", "header card", "bag topper", "care card"]): return "cards-tags"
    if any(k in n for k in ["box", "sleeve", "tape", "wrapping", "ribbon", "tray", "cup", "placemat", "tray liner", "dust cover", "corner"]): return "boxes"
    if any(k in n for k in ["bag", "pouch", "mailer envelope", "bubble", "courier"]): return "bags"
    if any(k in n for k in ["flyer", "leaflet", "brochure", "poster", "banner", "standee", "dangler", "tent card", "sign", "menu", "voucher", "promo card", "door hanger"]): return "marketing"
    if any(k in n for k in ["badge", "keychain", "magnet", "bookmark", "coaster", "organiser", "luggage", "seal stamp", "applicator"]):
        return "promo" if "sticker" not in n or "magnet" in n else "stickers"
    if "label" in n: return "labels"
    return "stickers"

HSN = {  # (hsn, gst%) — CONFIRM WITH CA
    "stickers": ("4821", 18), "labels": ("4821", 18), "business-cards": ("4911", 18), "cards-tags": ("4911", 18),
    "boxes": ("4819", 18), "bags": ("4819", 18), "marketing": ("4911", 18), "promo": ("4911", 18), "ready": ("4819", 18),
}
WEIGHT = {"stickers": 1, "labels": 1, "business-cards": 3, "cards-tags": 4, "boxes": 40, "bags": 20, "marketing": 15, "promo": 15, "ready": 25}
ART = {"stickers": "sticker", "labels": "sticker", "business-cards": "card", "cards-tags": "card", "boxes": "box", "bags": "box", "marketing": "flyer", "promo": "sticker", "ready": "box"}
DISPATCH = {"boxes": "6–8 working days", "bags": "6–8 working days", "ready": "1–2 working days", "marketing": "2–4 working days"}
BLURB = {
    "stickers": "Printed on high-quality stock with crisp, vibrant colour and cut precisely to size. Ideal for branding, packaging, giveaways and events.",
    "labels": "Product labels that stick firmly and print sharply — made for packaging that has to look good on the shelf and survive handling.",
    "business-cards": "Professional stationery printed on premium stock with accurate colour, so every card and sheet reflects your brand well.",
    "cards-tags": "Finishing touches for your packaging — printed on thick card with a clean, premium finish.",
    "boxes": "Custom packaging printed with your brand, made to protect your products and make unboxing memorable.",
    "bags": "Branded bags and courier packaging that carry your brand to every doorstep.",
    "marketing": "Marketing prints with sharp detail and rich colour — built to get your message noticed.",
    "promo": "Branded merchandise and promotional pieces your customers will keep.",
    "ready": "Plain packaging supplies, ready to ship — no artwork needed.",
}

wb = openpyxl.load_workbook(src, read_only=True, data_only=True)
prod_rows = list(wb["Products"].iter_rows(values_only=True))
hdr = prod_rows[0]
col = {h: i for i, h in enumerate(hdr)}
meta = {}
for r in prod_rows[1:]:
    if not r[col["Slug"]]: continue
    meta[r[col["Slug"]]] = {
        "name": r[col.get("Product", 1)] if "Product" in col else r[col["Slug"]],
        "file_cat": r[col["Category (your files)"]] if "Category (your files)" in col else None,
        "sub": r[col["Site sub-category"]] if "Site sub-category" in col else None,
        "mode": r[col["Mode"]],
        "note": r[col["Coverage note"]] if "Coverage note" in col else None,
    }

rows = collections.defaultdict(list)
for r in wb["Prices"].iter_rows(min_row=2, values_only=True):
    if r[0] and r[5] is not None:
        rows[r[0]].append((clean(r[1]), clean(r[2]), int(r[3]), float(r[5])))

def size_key(label):
    nums = [float(x) for x in re.findall(r"\d+(?:\.\d+)?", label)]
    if not nums: return (1, 0, label)
    area = nums[0] * (nums[1] if len(nums) > 1 else nums[0])
    if "mm" in label.lower(): area /= 645.16
    if "ft" in label.lower(): area *= 144
    if re.match(r"^A\d", label): area = 10_000 - int(label[1]) * 1000  # A-sizes: A6 < A0
    return (0, area, label)

products, dedupe, notes_report = [], {}, []
used_slugs = set()
for src_slug, m in meta.items():
    data = rows.get(src_slug)
    if not data: continue
    name = nice_name(m["name"] or src_slug)
    groups = collections.OrderedDict()  # label -> [choices]
    any_groups = []
    parsed = []
    for size, opt, q, total in data:
        combo = []
        if opt and opt != "Standard (single option)" and ":" in opt:
            for part in opt.split(" | "):
                g, _, c = part.partition(":")
                g, c = group_label(g), clean(c)
                if g.lower().startswith("enhance design"): continue
                if c.startswith("any ("):
                    if g not in any_groups: any_groups.append(g)
                    continue
                groups.setdefault(g, [])
                if c not in groups[g]: groups[g].append(c)
                combo.append((g, c))
        parsed.append((size, combo, q, total))
    sizes_seen = []
    for size, *_ in parsed:
        if size not in sizes_seen: sizes_seen.append(size)
    default_size = sizes_seen[0]
    sizes_sorted = sorted(sizes_seen, key=size_key)
    size_ids, used = {}, set()
    for s in sizes_sorted:
        sid = slug(s, "_"); 
        while sid in used: sid += "_b"
        used.add(sid); size_ids[s] = sid
    group_ids, choice_ids = {}, {}
    for g, chs in groups.items():
        gid = slug(g, "_")
        if gid == "size": gid = "size_opt"
        while gid in group_ids.values(): gid += "_b"
        group_ids[g] = gid
        u = set()
        for c in chs:
            cid = slug(c, "_")
            while cid in u: cid += "_b"
            u.add(cid); choice_ids[(g, c)] = cid
    breaks = sorted({q for _, _, q, _ in parsed})
    bidx = {b: i for i, b in enumerate(breaks)}
    totals = {}
    f = 1 + markup / 100
    for size, combo, q, total in parsed:
        key = "|".join(choice_ids[(g, c)] for g, c in sorted(combo, key=lambda x: list(groups).index(x[0]))) or "_"
        arr = totals.setdefault(size_ids[size], {}).setdefault(key, [None] * len(breaks))
        arr[bidx[q]] = round(total * f, 2)
    options = [{"id": "size", "label": "Size", "choices": [{"id": size_ids[s], "label": s} for s in sizes_sorted]}]
    for g, chs in groups.items():
        options.append({"id": group_ids[g], "label": g, "choices": [{"id": choice_ids[(g, c)], "label": c} for c in chs]})
    # Defaults = the sheet's own default (first row) — usually the most popular configuration
    first_combo = parsed[0][1]
    defaults = {"size": size_ids[default_size], **{group_ids[g]: choice_ids[(g, c)] for g, c in first_combo}}
    sampled = m["mode"] in ("sampled-qty",) or (m["note"] and "SAMPLED" in m["note"])
    note_prompt = None
    if any_groups:
        note_prompt = " · ".join(f"{g} (all choices same price)" for g in any_groups) + " — tell us your choice"
    if "t-shirt" in name.lower():
        note_prompt = "Colour sizes split, e.g. S×10, M×20, L×20 (price is on the total quantity)"
    cat = category(src_slug, name, m["file_cat"], m["sub"])
    hsn, gst = HSN[cat]
    if "t-shirt" in name.lower(): hsn = "6109"
    if "poly" in name.lower() or "pouch" in name.lower() or "zipper" in name.lower(): hsn = "3923"
    if "tape" in name.lower(): hsn = "3919"
    sig = hashlib.sha1(json.dumps([options, breaks, totals], sort_keys=True).encode()).hexdigest()
    if sig in dedupe:
        notes_report.append(f"merged duplicate: {name} → {dedupe[sig]}")
        continue
    my_slug = slug(name)
    while my_slug in used_slugs: my_slug += "-2"
    used_slugs.add(my_slug)
    dedupe[sig] = name
    n_breaks = len(breaks)
    presets = breaks if n_breaks <= 6 else sorted({breaks[0], breaks[min(2, n_breaks-1)], breaks[n_breaks // 3], breaks[n_breaks // 2], breaks[(2 * n_breaks) // 3], breaks[-1]})
    products.append({
        "slug": my_slug, "name": name, "category": cat,
        "tagline": f"{len(sizes_sorted)} size{'s' if len(sizes_sorted) > 1 else ''}" + (f" · {', '.join(o['label'].lower() for o in options[1:3])} options" if len(options) > 1 else "") + f" · from {breaks[0]:,} pcs",
        "description": BLURB[cat],
        "hsn": hsn, "gstRate": gst, "moq": breaks[0], "qtyPresets": presets,
        "dispatchDays": DISPATCH.get(cat, "3–5 working days"), "weightPerUnitG": WEIGHT[cat], "art": ART[cat],
        "options": options, "defaults": defaults, "active": True, "images": [],
        **({"notePrompt": note_prompt} if note_prompt else {}),
        "pricing": {"model": "grid", "breaks": breaks, "totals": totals, **({"fixedQty": True} if sampled else {})},
        "source": src_slug,
    })

out = {"categories": [{"id": c, "name": n, "blurb": b} for c, n, b in CATS], "products": products, "markup": markup}
import os; os.makedirs(os.path.dirname(OUT), exist_ok=True)
with gzip.open(OUT, "wt", encoding="utf-8") as fh: json.dump(out, fh, separators=(",", ":"))
cnt = collections.Counter(p["category"] for p in products)
print(f"products: {len(products)} (from {len(meta)}), merged duplicates: {len(notes_report)}")
print("by category:", dict(cnt))
print("fixed-qty (sampled):", [p["name"] for p in products if p["pricing"].get("fixedQty")])
print("with note prompts:", len([p for p in products if p.get("notePrompt")]))
for l in notes_report: print(" ", l)
print("written", OUT, os.path.getsize(OUT), "bytes")
