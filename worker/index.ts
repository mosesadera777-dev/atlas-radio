import { film } from "./film";
import { nowPlaying } from "./now-playing";

interface Env {
  ASSETS: Fetcher;
}

/*
 * The site itself is static and is served without running this code. Only
 * /api/* and /film/* arrive here (see run_worker_first in wrangler.jsonc),
 * plus requests for files that do not exist.
 */
export default {
  async fetch(request, env, ctx): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/now-playing") return nowPlaying(request, ctx);
    if (pathname.startsWith("/api/")) return Response.json({ error: "not_found" }, { status: 404 });
    if (pathname.startsWith("/film/")) return film(request, env.ASSETS);
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
