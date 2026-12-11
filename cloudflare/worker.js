// Cloudflare Workers (static assets) — odpowiednik reguł z Caddyfile.
// Pliki istniejące 1:1 serwuje platforma bez udziału workera (html_handling: none),
// worker dostaje tylko: /index.html i */index.html (run_worker_first) oraz ścieżki
// bez dokładnego pliku: katalogi, stare adresy i prawdziwe 404.

const RETIRED = [
  [/^\/humor(\/.*)?$/, "/"],
  [/^\/zakupy\.html$/, "/sprzet/"],
  [/^\/poradniki\/co-lowic-w-[a-z]+\.html$/, "/narzedzia/kalendarz-bran.html"],
];

function redirect(url, path) {
  return Response.redirect(new URL(path + url.search, url.origin).toString(), 301);
}

async function asset(env, request, path) {
  const url = new URL(request.url);
  url.pathname = path;
  return env.ASSETS.fetch(new Request(url.toString(), request));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (url.hostname === "www.fish-point.pl") {
      return Response.redirect(`https://fish-point.pl${path}${url.search}`, 301);
    }

    // Kanoniczne adresy katalogów: /x/index.html -> /x/
    if (path.endsWith("/index.html")) {
      return redirect(url, path.slice(0, -"index.html".length));
    }

    for (const [re, target] of RETIRED) {
      if (re.test(path)) return redirect(url, target);
    }

    if (path.endsWith("/")) {
      const res = await asset(env, request, path + "index.html");
      if (res.status !== 404) return res;
    } else if (!/\.[a-z0-9]+$/i.test(path)) {
      // /rzeki -> /rzeki/ (jak file_server w Caddy), tylko gdy katalog istnieje
      const probe = await asset(env, request, path + "/index.html");
      if (probe.ok) return redirect(url, path + "/");
    }

    const notFound = await asset(env, request, "/404.html");
    return new Response(notFound.body, { status: 404, headers: notFound.headers });
  },
};
