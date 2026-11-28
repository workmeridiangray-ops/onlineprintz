import { NextResponse } from "next/server";
import { approvedReviews, submitReview } from "@/lib/server/reviews";

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("slug");
  if (!slug) return NextResponse.json({ error: "Missing product" }, { status: 400 });
  const data = await approvedReviews(slug);
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body?.slug) return NextResponse.json({ error: "Missing product" }, { status: 400 });
  try {
    await submitReview({
      slug: String(body.slug),
      name: String(body.name ?? ""),
      rating: Number(body.rating ?? 0),
      comment: String(body.comment ?? ""),
      orderNumber: body.orderNumber ? String(body.orderNumber) : undefined,
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Could not submit review" }, { status: 400 });
  }
}
