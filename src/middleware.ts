import { NextResponse, type NextRequest } from "next/server";

/** The temporary Hostinger address must never compete with the real domain in search results.
 * Any host listed in NOINDEX_HOSTS (default: Hostinger's temporary *.hostingersite.com addresses) gets noindex. */
const NOINDEX = (process.env.NOINDEX_HOSTS || "hostingersite.com").split(",").map((s) => s.trim()).filter(Boolean);

export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const host = (req.headers.get("x-forwarded-host") || req.headers.get("host") || "").toLowerCase();
  if (NOINDEX.some((h) => host === h || host.endsWith(`.${h}`))) res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon|icon|apple-icon).*)"] };
