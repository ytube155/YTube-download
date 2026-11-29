
export async function onRequestGet({ request }) {
  const input = new URL(request.url).searchParams.get("url");

  if (!input) {
    return Response.json({ error: "Missing Facebook URL" }, { status: 400 });
  }

  let target;

  try {
    target = new URL(input);
  } catch {
    return Response.json({ error: "Invalid URL" }, { status: 400 });
  }

  if (
    !["facebook.com", "www.facebook.com", "m.facebook.com", "fb.watch"].includes(target.hostname)
  ) {
    return Response.json({ error: "Facebook URLs only" }, { status: 400 });
  }

  try {
    const response = await fetch(target.href, {
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0"
      }
    });

    const html = await response.text();
    const canonical = html.match(
      /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)/i
    );
    const ogUrl = html.match(
      /<meta[^>]+property=["']og:url["'][^>]+content=["']([^"']+)/i
    );

    const resolvedUrl = canonical?.[1] || ogUrl?.[1] || response.url;

    return Response.json({ resolvedUrl });
  } catch {
    return Response.json(
      { error: "Facebook link could not be resolved" },
      { status: 502 }
    );
  }
}
