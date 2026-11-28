import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore("ssf");

  if (req.method === "GET") {
    const data = await store.get("roster", { type: "json" });
    return Response.json(data ?? null, { headers: { "Cache-Control": "no-store" } });
  }

  if (req.method === "POST") {
    let body;
    try { body = await req.json(); } catch { return new Response("bad request", { status: 400 }); }

    const pass = process.env.ADMIN_PASSWORD;
    if (!pass || body.password !== pass) return new Response("unauthorized", { status: 401 });

    if (body.verify) return Response.json({ ok: true });

    const d = body.data;
    if (!Array.isArray(d) || d.length > 500) return new Response("bad data", { status: 400 });
    const clean = d.map((r) => ({
      code: String(r.code ?? "").slice(0, 20),
      rank: String(r.rank ?? "").slice(0, 100),
      stars: String(r.stars ?? "").slice(0, 20),
      game: String(r.game ?? "").slice(0, 100),
      discord: String(r.discord ?? "").slice(0, 100),
      role: String(r.role ?? "").slice(0, 100),
    }));
    await store.setJSON("roster", clean);
    return Response.json({ ok: true });
  }

  return new Response("method not allowed", { status: 405 });
};

export const config = { path: "/api/roster" };
