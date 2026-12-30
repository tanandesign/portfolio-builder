import { readFile } from "node:fs/promises";
import path from "node:path";

// Serve images saved after the production build.
export async function GET(_request: Request, context: RouteContext<"/uploads/[name]">) {
  const { name } = await context.params;
  if (!/^[a-z0-9-]{1,48}-[a-f0-9]{10}\.(webp|gif)$/.test(name)) {
    return new Response(null, { status: 404 });
  }
  try {
    const image = await readFile(path.join(process.cwd(), "content", "uploads", name));
    return new Response(new Uint8Array(image), {
      headers: { "Content-Type": name.endsWith(".gif") ? "image/gif" : "image/webp", "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
