import { ImageResponse } from "next/og";

/** Social share card (1200x630) for posts, hubs and products: /og?title=...&kicker=... */
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const title = (sp.get("title") || "Online Printz").slice(0, 120);
  const kicker = (sp.get("kicker") || "Online Printz guides").slice(0, 60);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(135deg, #0b1b3f 0%, #10306e 60%, #1d5bff 100%)", color: "white" }}>
        <div style={{ display: "flex", fontSize: 30, fontWeight: 700, letterSpacing: 1, color: "#9fc0ff", textTransform: "uppercase" }}>{kicker}</div>
        <div style={{ display: "flex", fontSize: title.length > 70 ? 54 : 66, fontWeight: 800, lineHeight: 1.12 }}>{title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 30 }}>
          <span style={{ fontWeight: 800 }}>Online Printz</span>
          <span style={{ color: "#c9d8ff" }}>Printing and packaging, India and worldwide</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, immutable" } },
  );
}
