"use server";

import { revalidatePath } from "next/cache";
import { LANGUAGES } from "@/lib/languages";
import { languagesOf, type Site } from "@/lib/site";
import { cleanSite, readSite, writeSite } from "@/lib/site-store";


export type SaveResult = { site: Site; error?: undefined } | { site?: undefined; error: string };

export async function saveSite(input: Site): Promise<SaveResult> {
  const site = cleanSite(input);
  if (!site.languages[site.defaultLanguage]) {
    return { error: "Builder vừa được cập nhật. Tải lại trang rồi sửa tiếp." };
  }
  for (const code of languagesOf(site)) {
    const content = site.languages[code];
    if (!content) continue;
    const where = `Bản ${LANGUAGES[code].label}:`;
    if (!content.name) return { error: `${where} tên không được để trống.` };
    if (!content.wordmark) return { error: `${where} chữ lớn không được để trống.` };
    const untitled = content.work.projects.findIndex((project) => !project.title);
    if (untitled >= 0) return { error: `${where} dự án số ${untitled + 1} chưa có tên.` };
  }
  if (site.updatedAt !== readSite().updatedAt) {
    return {
      error: "Nội dung vừa được lưu từ một tab hoặc máy khác. Tải lại trang để lấy bản mới nhất.",
    };
  }

  site.updatedAt = new Date().toISOString();
  try {
    await writeSite(site);
    revalidatePath("/", "layout");
  } catch {
    return { error: "Không lưu được nội dung trên máy chủ." };
  }
  return { site };
}
