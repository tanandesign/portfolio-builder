import type { FontChoice } from "@/lib/fonts";
import { useState } from "react";
import type { Content } from "@/lib/site";
import { LANGUAGES, type Language } from "@/lib/languages";
import { groupKeys, groupLabel, metrics, metricKeys, type Device, type Group, type Settings, type Typography } from "@/lib/typography";

function samples(content: Content, language: Language, group: Group): string[] {
  const { hero, about, work, notes, craft, experience, contact } = content;
  const ui = LANGUAGES[language].ui;
  const workTitle = [work.title, work.muted].filter(Boolean).join(" ");
  const notesTitle = [notes.title, notes.muted].filter(Boolean).join(" ");
  switch (group) {
    case "status": return [content.role];
    case "clock": return [content.city];
    case "tag": return work.projects.flatMap(p=>[p.category,p.client]);
    case "cardMeta": return work.projects.map(p=>[p.client,p.category].filter(Boolean).join(", "));
    case "action": return [ui.getInTouch];
    case "caseMeta": return work.projects.flatMap(p=>[p.category,p.scope.join(", "),p.title]);
    case "hero": return [hero.title];
    case "mark":
    case "footer": return [content.wordmark];
    case "logo": return [content.name];
    case "menu": return [ui.work, ui.about, ui.experience, ui.contact];
    case "headings": return [about.title, workTitle, notesTitle, craft.title, experience.title, contact.title];
    case "aboutTitle": return [about.title];
    case "workTitle": return [workTitle];
    case "notesTitle": return [notesTitle];
    case "craftTitle": return [craft.title];
    case "experienceTitle": return [experience.title];
    case "contactTitle": return [contact.title];
    case "body": return [
      ...about.paragraphs.map(p => p.text), work.text, ...notes.items.map(n => n.text),
      ...craft.items.map(c => c.text), ...experience.items.flatMap(job => [job.company, ...job.items]),
      ...contact.links.map(link => link.label),
    ];
    case "subheads": return [
      ...notes.items.map(n => n.name), ...craft.items.map(c => c.title), ...experience.items.map(job => job.role),
    ];
    case "labels": return [
      hero.kicker, hero.scroll, ...experience.items.map(job => job.period), ui.info,
      contact.kicker, [contact.copyright, content.name].filter(Boolean).join(" "),
      ...work.projects.flatMap(project => project.gallery.map(shot => shot.text)),
    ];
    case "skills": return content.skills.map(skill => skill.text);
    case "cards":
    case "project": return work.projects.map(project => project.title);
    case "description": return work.projects.map(project => {
      // Decode entities without inserting project HTML into the Builder.
      const text = project.overview.replace(/<br\s*\/?|<\/(?:p|h[1-6]|li|blockquote)/gi, "\n$&")
        .replace(/<[^>]*>/g, "");
      const doc = new DOMParser().parseFromString(text, "text/html");
      return doc.body.textContent ?? "";
    });
  }
}

type Props = {
  pickedText?: string;
  clearPick: () => void;
  field?: { value:string; set:(value:string)=>void };
  content: Content;
  language: Language;
  group: Group;
  setGroup: (group: Group) => void;
  value?: Typography;
  onChange: (value: Typography) => void;
  device: Device;
  onDevice: (device: Device) => void;
  fonts: FontChoice[];
  defaultFont: string;
};

export function TypePanel({pickedText, clearPick, field, content, language, group, setGroup, value = {}, onChange, device, onDevice, fonts, defaultFont}: Props) {
  const [indices, setIndices] = useState<Partial<Record<Group, number>>>({});
  const projectGroup = group === "cards" || group === "description" || group === "project";
  const indexKey = projectGroup ? "project" : group;
  const texts = samples(content, language, group);
  const options = projectGroup ? texts : texts.filter(text => text.trim());
  const normalize = (s:string) => s.replace(/\s+/g," ").trim().toLowerCase();
  const pickedIndex = pickedText ? options.findIndex(t => normalize(t) === normalize(pickedText)) : -1;
  const index = pickedIndex >= 0 ? pickedIndex : Math.max(0, Math.min(indices[indexKey] ?? 0, options.length - 1));
  const sample = field?.value ?? pickedText ?? options[index]?.trim();
  const current = value[device]?.[group] ?? {};
  const inherited = group.endsWith("Title") ? value[device]?.headings?.font : undefined;
  const fallback = fonts.find(f => f.id === (inherited || defaultFont)) ?? fonts[0];
  const selected = fonts.find(f => f.id === current.font);
  const font = (selected ?? fallback).family;
  function replace(next: Settings) {
    onChange({...value, [device]: {...value[device], [group]: next}});
  }
  return (
    <section className="bd-type" aria-label="Kiểu chữ">
      <div className="bd-type-head">
        <strong>Kiểu chữ</strong>
        <button type="button" className="bd-link" onClick={() => replace({})}>Đặt lại nhóm này</button>
      </div>
      <div className="bd-two">
        <label className="bd-field"><span>Thiết bị</span>
          <select value={device} onChange={e => onDevice(e.target.value as Device)}>
            <option value="desktop">Desktop</option><option value="mobile">Mobile</option>
          </select>
        </label>
        <label className="bd-field"><span>Nhóm chữ</span>
          <select value={group} onChange={e => setGroup(e.target.value as Group)}>
            {groupKeys.map(key => <option key={key} value={key}>{groupLabel(key)}</option>)}
          </select>
        </label>
      </div>
      <label className="bd-field">
        <span>Font riêng cho nhóm chữ</span>
        <select value={selected?.id ?? ""} onChange={e => replace({...current, font:e.target.value || undefined})}>
          <option value="">{inherited ? "Theo tiêu đề các phần" : "Theo font chung"} · {fallback.label}</option>
          {fonts.map(f => <option key={f.id} value={f.id} style={{fontFamily:f.family}}>{f.label}</option>)}
        </select>
      </label>
      {options.length > 1 && (
        <label className="bd-field">
          <span>{projectGroup ? "Dự án xem trước" : "Nội dung xem trước"} · {index + 1}/{options.length}</span>
          <select value={index} onChange={e => { clearPick(); setIndices({...indices, [indexKey]: Number(e.target.value)}); }}>
            {options.map((text, i) => {
              const label = projectGroup ? content.work.projects[i].title : text;
              return <option key={i} value={i}>{i + 1}. {label.length > 56 ? label.slice(0, 56) + "…" : label}</option>;
            })}
          </select>
        </label>
      )}
      {pickedText && <div className="bd-field">
        {field && <label>Nội dung đã chọn
          <textarea rows={2} value={field.value} onChange={e => field.set(e.target.value)} />
        </label>}
        <small>Kiểu chữ áp dụng cho cả nhóm trên thiết bị đang chọn.</small>
      </div>}
      <div key={language + group + index} className="bd-specimen" aria-live="polite" style={{fontFamily:font,fontSize:current.size ?? 30,
        lineHeight:current.leading ?? 1.2, letterSpacing:(current.tracking ?? 0)+"em",fontKerning:current.kerning}}>
        {sample || <small>Chưa có nội dung cho nhóm này.</small>}
      </div>
      <div className="bd-two" key={device+group}>
        {metricKeys.map(key => {
          const {label,min,max,step} = metrics[key];
          return <label className="bd-field" key={key}><span>{label}</span>
            <input type="number" min={min} max={max} step={step} placeholder="Mặc định"
              value={current[key] ?? ""} onChange={e => replace({...current,[key]:e.target.value === "" ? undefined : e.target.valueAsNumber})}
              onBlur={() => {
                const n=current[key];
                if(n!==undefined && (n<min || n>max)) replace({...current,[key]:Math.min(max,Math.max(min,n))});
              }}/>
          </label>;
        })}
        <label className="bd-field"><span>Kerning · khoảng cách cặp chữ</span>
          <select value={current.kerning ?? "auto"} onChange={e => replace({...current,kerning:e.target.value as Settings["kerning"]})}>
            <option value="auto">Tự động</option><option value="normal">Bật theo font</option><option value="none">Tắt</option>
          </select>
        </label>
      </div>
      <small>Để trống để dùng bố cục gốc. Leading 1.5 tương ứng 150% cỡ chữ. Tracking âm giúp chữ sát hơn.</small>
    </section>
  );
}
