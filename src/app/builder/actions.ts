import type { Site } from "@/lib/site";
export type SaveResult = { site: Site; error?: undefined } | { site?: undefined; error: string };
export async function saveSite(input: Site): Promise<SaveResult> {
  const response = await fetch("/api/site", {
    method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(input)
  });
  return response.json();
}
