import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";

export const metadata: Metadata = pageMeta({
  title: "Artwork guidelines: file formats, bleed and DPI",
  description: "How to prepare print-ready files: accepted formats, 300 DPI resolution, 3 mm bleed, safe zone, CMYK colour, fonts and packaging dielines.",
  path: "/artwork-guidelines",
});

const rules: [string, string][] = [
  ["File format", "A print-ready PDF is best. We also accept AI, CDR, PSD, EPS, TIFF, PNG and JPG. Files up to 200 MB can be uploaded on the product page or after ordering."],
  ["Resolution", "Use images at 300 DPI at the final printed size. A small web image stretched to A4 or a box panel will look blurry in print."],
  ["Bleed", "Extend backgrounds and images 3 mm past the trim line on every side. This stops thin white edges appearing after cutting."],
  ["Safe zone", "Keep text, logos and anything important at least 3 mm inside the trim line, and further inside on folded or die-cut items."],
  ["Colour", "Design in CMYK. Bright RGB screen colours (neon greens, electric blues) print slightly duller. For exact brand colours, mention the Pantone reference in your order notes."],
  ["Fonts", "Convert text to outlines or embed fonts in the PDF so nothing is replaced when we open the file."],
  ["Black text", "Set small black text in 100% K (black only), not a mix of all four colours, so it prints crisp."],
  ["Packaging and boxes", "Not sure how to lay out a box or bag? Order with your logo and brand colours, and we&apos;ll share the dieline and a digital proof before printing."],
];

export default function ArtworkGuidelinesPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-16">
      <p className="eyebrow">Artwork guidelines</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">How to prepare a print-ready file</h1>
      <p className="mt-4 text-lg text-muted">Follow these and your order goes straight to print. If anything needs fixing, our file check catches it and we tell you exactly what to change.</p>
      <dl className="card mt-10 divide-y divide-line/70">
        {rules.map(([t, d]) => (
          <div key={t} className="grid gap-2 p-6 sm:grid-cols-[180px_1fr]">
            <dt className="font-bold">{t}</dt>
            <dd className="text-sm leading-relaxed text-muted" dangerouslySetInnerHTML={{ __html: d }} />
          </div>
        ))}
      </dl>
      <div className="card mt-10 flex flex-wrap items-center justify-between gap-4 p-7">
        <div>
          <div className="font-bold">Need help with your design?</div>
          <div className="text-sm text-muted">Send your logo and brief with a quote request and we&apos;ll advise.</div>
        </div>
        <Link href="/quote" className="btn-primary">Ask our team</Link>
      </div>
    </div>
  );
}
