import { NextResponse, type NextRequest } from "next/server";
import { projects } from "@/data/projects";

/**
 * True HTTP 404 for unknown /works/* slugs.
 *
 * `dynamicParams = false` isn't available with Cache Components, and a
 * `notFound()` inside the page runs after the prerendered shell has already
 * been sent with a 200. Checking here runs before rendering starts, so the
 * status can still be set. The page keeps its own notFound() as a fallback.
 */
const SLUGS = new Set(projects.map((p) => p.slug));

export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  if (slug && !SLUGS.has(decodeURIComponent(slug))) {
    return NextResponse.rewrite(new URL("/_not-found", request.url), { status: 404 });
  }
}

export const config = {
  matcher: "/works/:slug",
};
