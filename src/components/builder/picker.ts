import { groupKeys, groupSelector, type Group } from "@/lib/typography";
import type { Content } from "@/lib/site";

export type Pick = {
  group: Group;
  text: string;
  field?: (content: Content) => { value: string; set: (value: string) => void } | undefined;
};

// Capture identifiers, not DOM nodes, so selection survives a preview reload.
function fieldFor(el: HTMLElement, muted: boolean): Pick["field"] {
  function bind<K extends string>(obj: Record<K, string> | undefined, key: K) {
    if (obj) return { value: obj[key], set: (value: string) => { obj[key] = value; } };
  }
  if (el.matches(".v2-logo")) return c => bind(c,"name");
  if (el.matches(".v2-status")) return c => bind(c,"role");
  if (el.matches(".v2-mark,.v2-giant")) return c => bind(c,"wordmark");
  if (el.matches(".v2-hero h1")) return c => bind(c.hero,"title");
  if (el.matches(".v2-hero .v2-kicker")) return c => bind(c.hero,"kicker");
  if (el.matches(".v2-scroll")) return c => bind(c.hero,"scroll");
  if (el.matches(".v2-work-head p")) return c => bind(c.work,"text");
  if (el.matches(".v2-contact .v2-kicker")) return c => bind(c.contact,"kicker");
  if (el.matches(".v2-work-head h2")) return c => bind(c.work,muted ? "muted" : "title");
  if (el.matches(".v2-notes h2")) return c => bind(c.notes,muted ? "muted" : "title");
  for (const key of ["about","craft","experience","contact"] as const) {
    if (el.matches(".v2-"+key+" h2")) return c => bind(c[key],"title");
  }
  const id = el.closest<HTMLElement>("[data-copy-id]")?.dataset.copyId;
  if (id) {
    if (el.matches(".v2-about-grid p")) return c => bind(c.about.paragraphs.find(p=>p.id===id),"text");
    if (el.matches(".v2-marquee span")) return c => bind(c.skills.find(p=>p.id===id),"text");
    if (el.matches(".v2-craft-card h3")) return c => bind(c.craft.items.find(p=>p.id===id),"title");
    if (el.matches(".v2-craft-card p:last-child")) return c => bind(c.craft.items.find(p=>p.id===id),"text");
    if (el.matches(".v2-exp h3")) return c => bind(c.experience.items.find(p=>p.id===id),"role");
    if (el.matches(".v2-company")) return c => bind(c.experience.items.find(p=>p.id===id),"company");
    if (el.matches(".v2-pill")) return c => bind(c.experience.items.find(p=>p.id===id),"period");
    if (el.matches(".v2-contact-grid a")) return c => bind(c.contact.links.find(p=>p.id===id),"label");
  }
  if (el.matches(".v2-card h3,.rel-card h3,.v2-case h1,.v2-more a")) {
    const slug = (el.closest("a")?.pathname || el.ownerDocument.location.pathname).split("/").filter(Boolean).pop();
    const noteId = el.closest<HTMLElement>("[data-highlight-id]")?.dataset.highlightId;
    return c => {
      const design = c.notes.items.find(n=>n.id===noteId)?.design;
      return bind(design || c.work.projects.find(p=>p.slug===slug),"title");
    };
  }
}

const selectors = [...groupKeys].reverse().map(group => ({group, selector:groupSelector(group)}));
export function enablePicker(doc: Document, choose: (pick: Pick) => void) {
  const style = doc.createElement("style");
  style.textContent = `
    .v2 .v2-clock,.v2 .v2-mark,.v2 .v2-hero-copy > * {pointer-events:auto}
    .v2 .v2-hero-copy {pointer-events:none}
    .v2 [data-type-hover] {outline:2px dashed #ff7057;outline-offset:3px}
    .v2 [data-type-selected] {outline:2px solid #ff7057;outline-offset:3px}
  `;
  doc.head.append(style);
  function locate(event: MouseEvent) {
    const target = event.target as Element;
    if (!target.closest || target.closest("input,textarea,select,.v2-note-stage button,.v2-langs")) return;
    for (let node: Element | null = target; node && !node.matches(".v2"); node=node.parentElement) {
      const match = selectors.find(s => node?.matches(s.selector));
      if (!match) continue;
      const el = (node.matches(".v2-about-grid,.v2-contact-grid,.v2-marquee,.v2-case-copy")
        ? target.closest("p,li,a,label,button,.v2-marquee span,h2,h3") : node) as HTMLElement | null;
      if (!el || !node.contains(el) || !el.innerText.trim()) return;
      return { el, group:match.group };
    }
  }
  let hover: HTMLElement | undefined;
  let selected: HTMLElement | undefined;
  function over(event: MouseEvent) {
    hover?.removeAttribute("data-type-hover");
    hover = locate(event)?.el;
    hover?.setAttribute("data-type-hover","");
  }
  function click(event: MouseEvent) {
    const found = locate(event);
    if (!found || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const {el,group} = found;
    selected?.removeAttribute("data-type-selected");
    selected=el;
    el.setAttribute("data-type-selected","");
    choose({group,text:el.innerText.trim(),field:fieldFor(el,!!(event.target as Element).closest(".muted"))});
  }
  doc.addEventListener("pointerover",over,true);
  doc.addEventListener("click",click,true);
  return () => {
    doc.removeEventListener("pointerover",over,true);
    doc.removeEventListener("click",click,true);
    hover?.removeAttribute("data-type-hover");
    selected?.removeAttribute("data-type-selected");
    style.remove();
  };
}
