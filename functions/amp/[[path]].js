// Cloudflare Pages inserts its optional web analytics beacon in static HTML.
// AMP permits only its own runtime and extension scripts. Scope this to /amp/*.
export async function onRequestGet({ next }) {
  const page = await next();
  if (page.status !== 200 || !page.headers.get("content-type")?.includes("text/html")) return page;
  return new HTMLRewriter()
    .on('script[src^="https://static.cloudflareinsights.com/beacon.min.js"]', {
      element(tag) { tag.remove(); }
    })
    .transform(page);
}
