/** Cloudflare Worker entry point for the vinext-starter template. */
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import handler from "vinext/server/app-router-entry";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.hostname === "www.superbuyvip.pro" || (url.hostname === "superbuyvip.pro" && url.protocol !== "https:")) {
      url.protocol = "https:";
      url.hostname = "superbuyvip.pro";
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === "/_vinext/image") {
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      return handleImageOptimization(request, {
        fetchAsset: (path) => env.ASSETS.fetch(new Request(new URL(path, request.url))),
        transformImage: async (body, { width, format, quality }) => {
          const result = await env.IMAGES.input(body).transform(width > 0 ? { width } : {}).output({ format, quality });
          return result.response();
        },
      }, allowedWidths);
    }

    // The only application route is the homepage. Guides and other public
    // documents are generated assets; unknown URLs must retain a 404 response.
    if ((request.method === "GET" || request.method === "HEAD") &&
        url.pathname !== "/" && !url.pathname.startsWith("/_") &&
        !url.pathname.startsWith("/api/")) {
      const asset = await env.ASSETS.fetch(request);
      if (asset.status !== 404) return asset;
      const headers = new Headers(asset.headers);
      headers.set("X-Robots-Tag", "noindex, follow");
      return new Response(asset.body, { status: 404, headers });
    }

    return handler.fetch(request, env, ctx);
  },
};

export default worker;
