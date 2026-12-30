import "./v2.css";
import "../rich.css";

/** Every page is built from content/site.json, and unknown addresses get a real 404. */
export const ensureStatic = "navigation";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
