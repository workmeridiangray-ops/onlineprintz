import type { OptionGroup, Product } from "@/lib/types";
import pages from "./quote-pages.json";

/**
 * The first import grouped several products on one page ("Backpacks, Duffels & Laptop Bags") with the real choice
 * hidden in a dropdown. This gives each product its own page: which types it takes, its words and its questions.
 */
type Ask = { drop?: string[]; only?: Record<string, string[]>; set?: [string, string[]][]; add?: [string, string[]][] };
export type QuotePage = { from: string; slug: string; name: string; description: string; art: Product["art"]; types: string[]; ask: Ask };
export const QUOTE_PAGES = pages as unknown as QuotePage[];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const group = (label: string, choices: string[]): OptionGroup => ({ id: `ask-${slug(label)}`, label, choices: choices.map((c) => ({ id: slug(c), label: c })), display: choices.length > 6 ? "dropdown" : "tiles" });

/** Fits the group's questions to one product: drops what doesn't apply, narrows or replaces answers, adds its own first. */
export function pageQuestions(options: OptionGroup[], ask: Ask): OptionGroup[] {
  const set = new Map(ask.set ?? []);
  const kept = options
    .filter((g) => !ask.drop?.includes(g.label) || set.has(g.label))
    .map((g) => {
      if (set.has(g.label)) return group(g.label, set.get(g.label)!);
      const only = ask.only?.[g.label];
      if (!only) return g;
      const choices = only.flatMap((l) => g.choices.find((c) => c.label === l) ?? []);
      return choices.length ? { ...g, choices } : g;
    });
  const have = new Set(kept.map((g) => g.label));
  const added = [...(ask.add ?? []), ...[...set].filter(([l]) => !have.has(l))].filter(([l]) => !have.has(l)).map(([l, c]) => group(l, c));
  return [...added, ...kept];
}
