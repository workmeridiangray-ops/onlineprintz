import Link from "next/link";
import type { ReactNode } from "react";
import { headingId } from "@/lib/blog";

/** Inline: **bold** and [text](/internal-path). Only internal links are turned into links. */
function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\((\/[^)\s]*)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={`${key}-b${i++}`} className="font-semibold text-navy">{m[1]}</strong>);
    else out.push(<Link key={`${key}-l${i++}`} href={m[3]} className="font-semibold text-electric hover:underline">{m[2]}</Link>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function BlogBody({ body }: { body: string }) {
  const blocks = body.trim().split(/\n\s*\n/);
  return (
    <div className="space-y-5 text-[17px] leading-relaxed text-navy/80">
      {blocks.map((block, bi) => {
        const b = block.trim();
        const k = `b${bi}`;
        if (b.startsWith("### ")) return <h3 key={k} id={headingId(b.slice(4))} className="scroll-mt-28 pt-2 text-xl font-bold text-navy">{inline(b.slice(4), k)}</h3>;
        if (b.startsWith("## ")) return <h2 key={k} id={headingId(b.slice(3))} className="scroll-mt-28 pt-4 text-2xl font-extrabold tracking-tight text-navy">{inline(b.slice(3), k)}</h2>;
        const lines = b.split("\n");
        if (lines.length > 1 && lines.every((l) => l.trim().startsWith("|"))) {
          const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
          const rows = lines.filter((l) => !/^\s*\|[\s:|-]+\|\s*$/.test(l)).map(cells);
          const [head, ...rest] = rows;
          return (
            <div key={k} className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full min-w-[480px] text-left text-[15px]">
                <thead className="bg-ice/70 text-navy"><tr>{head.map((h, i) => <th key={i} className="px-4 py-3 font-semibold">{inline(h, `${k}-h${i}`)}</th>)}</tr></thead>
                <tbody className="divide-y divide-line/70">
                  {rest.map((r, ri) => <tr key={ri}>{r.map((c, ci) => <td key={ci} className="px-4 py-3 align-top">{inline(c, `${k}-${ri}-${ci}`)}</td>)}</tr>)}
                </tbody>
              </table>
            </div>
          );
        }
        if (lines.every((l) => l.trim().startsWith("- ")))
          return (
            <ul key={k} className="list-disc space-y-2 pl-6 marker:text-electric">
              {lines.map((l, li) => <li key={li}>{inline(l.trim().slice(2), `${k}-${li}`)}</li>)}
            </ul>
          );
        return <p key={k}>{inline(lines.join(" "), k)}</p>;
      })}
    </div>
  );
}
