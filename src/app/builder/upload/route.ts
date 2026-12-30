import { isLoggedIn } from "@/lib/builder-auth";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { slugify } from "@/lib/site-store";

const FOLDER = path.join(process.cwd(), "content", "uploads");
const MAX_BYTES = 50 * 1024 * 1024;
// Sharp counts every frame together, so its default limit refuses long GIFs.
const MAX_PIXELS = 2_000_000_000;

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!(await isLoggedIn())) return fail("Vui lòng đăng nhập lại.", 401);

  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return fail("Chưa chọn ảnh.", 400);
  if (/^GIF8[79]a$/.test(await file.slice(0, 6).text())) {
    if (file.size > 100 * 1024 * 1024) return fail("GIF tối đa 100 MB.", 413);
    const data = Buffer.from(await file.arrayBuffer());
    try {
      await sharp(data, { animated: true, limitInputPixels: MAX_PIXELS }).metadata();
    } catch {
      return fail("Không đọc được GIF.", 415);
    }
    const hash = createHash("sha256").update(data).digest("hex").slice(0, 10);
    const name = `animation-${hash}.gif`;
    await mkdir(FOLDER, { recursive: true });
    await writeFile(path.join(FOLDER, name), data);
    return Response.json({ src: `/uploads/${name}` });
  }
  if (file.size > MAX_BYTES) return fail("Ảnh lớn hơn 50MB.", 413);

  // Re-encoding proves the file is an image and keeps the site light.
  let output: Buffer;
  try {
    const picture = sharp(Buffer.from(await file.arrayBuffer()), {
      animated: true,
      limitInputPixels: MAX_PIXELS,
    });
    // Phone photos store their rotation separately; animations cannot be rotated.
    const moving = ((await picture.metadata()).pages ?? 1) > 1;
    if (!moving) picture.rotate();
    output = await picture
      // WebP stops at 16383px, which long case-study boards can exceed.
      .resize({ width: 2400, height: 16000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84, effort: moving ? 2 : 4 }) // long GIFs take a while
      .toBuffer();
  } catch {
    return fail("Không đọc được ảnh này. Hãy dùng JPG, PNG, WebP, GIF hoặc AVIF.", 415);
  }

  const hash = createHash("sha256").update(output).digest("hex").slice(0, 10);
  const base = slugify(path.parse(file.name).name).slice(0, 48) || "image";
  const name = `${base}-${hash}.webp`;
  const src = `/uploads/${name}`;
  try {
    await mkdir(FOLDER, { recursive: true });
    await writeFile(path.join(FOLDER, name), output);
    return Response.json({ src });
  } catch {
    return fail("Không lưu được ảnh trên máy chủ.", 500);
  }
}
