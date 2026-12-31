"use client";

import type { Pick as TextPick } from "./picker";
import { TypePanel } from "./TypePanel";
import { typeCSS, type Device, type Group } from "@/lib/typography";
import dynamic from "next/dynamic";
import { type CSSProperties, type ReactNode, useEffect, useEffectEvent, useState } from "react";
import { type SaveResult, saveSite, logout } from "@/app/builder/actions";
import {
  Field,
  ImageDrop,
  ImageField,
  LinesField,
  List,
  newId,
  type Patch,
} from "@/components/builder/parts";
import { gridFields, cleanGrid, gridPreview } from "@/lib/grid";
import { CarouselEditor } from "./CarouselEditor";
import { BannerPanel } from "./BannerPanel";
import { HeroLabelPanel } from "./HeroLabels";
import { bannerCSS } from "@/lib/banner";
import { labelCSS, positionedLabels } from "@/lib/hero-labels";
import { CardLayout } from "./CardLayout";
import { Preview } from "@/components/builder/Preview";
import type { FontChoice } from "@/lib/fonts";
import { type Language, LANGUAGE_CODES, LANGUAGES } from "@/lib/languages";
import { type Content, rootOf, type Site, type Theme, toHref } from "@/lib/site";

// CKEditor needs a browser and is large, so it loads when a project is opened.
const RichText = dynamic(() => import("@/components/builder/RichText"), {
  ssr: false,
  loading: () => <small>Đang mở trình soạn thảo…</small>,
});

import {SectionManager} from "./SectionManager";
const TABS = [
  { id: "general", label: "Chung", hash: "top" },
  { id:"sections",label:"Section Manager",hash:"top" },
  { id: "hero", label: "Mở đầu", hash: "top" },
  { id: "about", label: "Giới thiệu", hash: "about" },
  { id: "work", label: "Dự án", hash: "work" },
  { id: "notes", label: "Điểm nổi bật", hash: "highlights" },
  { id: "skills", label: "Dải kỹ năng", hash: "skills" },
  { id: "craft", label: "Chuyên môn", hash: "craft" },
  { id: "experience", label: "Kinh nghiệm", hash: "experience" },
  { id: "contact", label: "Liên hệ", hash: "contact" },
] as const;

type TabId = (typeof TABS)[number]["id"];

/** What "copy this section again" replaces on each tab. */
const PARTS: Record<TabId, (keyof Content)[]> = {
  sections:["layout"],
  general: ["name", "wordmark", "role", "city"],
  hero: ["hero", "wordmark"],
  about: ["about"],
  work: ["work"],
  notes: ["notes"],
  skills: ["skills"],
  craft: ["craft"],
  experience: ["experience"],
  contact: ["contact"],
};

const THEMES: { id: Theme; label: string; hint: string }[] = [
  { id: "dark", label: "Tối", hint: "Nền đen, chữ trắng" },
  { id: "light", label: "Sáng", hint: "Nền xám nhạt, chữ đen" },
];

const ZONES = [
  "Asia/Ho_Chi_Minh",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Asia/Seoul",
  "Australia/Sydney",
  "Asia/Dubai",
  "Europe/London",
  "Europe/Paris",
  "America/New_York",
  "America/Los_Angeles",
];

export function Builder({
  initial,
  fonts,
}: {
  initial: Site;
  fonts: FontChoice[];
}) {
  const [all, setAll] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [picked, setPicked] = useState(initial.defaultLanguage);
  // Raised when a section is replaced, so editors that own their text reload it.
  const [copied, setCopied] = useState(0);
  const [pickedText, setPickedText] = useState<TextPick>();
  const [typeGroup, setTypeGroup] = useState<Group>("hero");
  const [device, setDevice] = useState<Device>("desktop");
  const [editCard, setEditCard] = useState("");
  const [tab, setTab] = useState<TabId>("general");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState("#top");
  const dirty = all !== saved;
  const original = all.languages[all.defaultLanguage] as Content;
  const language = all.languages[picked] ? picked : all.defaultLanguage;
  const site = all.languages[language] ?? original;

  /** Settings shared by every language. */
  const editAll: Patch<Site> = (change) =>
    setAll((latest) => ({
      ...latest,
      ...(typeof change === "function" ? change(latest) : change),
    }));

  /** The copy being edited. */
  const edit: Patch<Content> = (change) =>
    editAll((latest) => {
      const current = latest.languages[language] as Content;
      // Bind legacy highlights before a project title changes.
      const content = { ...current, notes: { ...current.notes,
        items: current.notes.items.map(note => note.projectId ? note : {
          ...note, projectId: current.work.projects.find(p => p.title === note.name)?.id,
        }),
      } };
      return {
        languages: {
          ...latest.languages,
          [language]: { ...content, ...(typeof change === "function" ? change(content) : change) },
        },
      };
    });

  const pick = (code: Language) => {
    setPickedText(undefined);
    setPicked(code);
    if (all.languages[code]) return;
    editAll((latest) => ({
      languages: { ...latest.languages, [code]: latest.languages[latest.defaultLanguage] },
    }));
  };

  const copyAgain = () => {
    if (!window.confirm(`Thay mục này bằng nội dung bản ${LANGUAGES[all.defaultLanguage].label}?`)) {
      return;
    }
    edit(Object.fromEntries(PARTS[tab].map((key) => [key, original[key]])));
    setCopied((count) => count + 1);
  };

  const removeLanguage = () => {
    if (!window.confirm(`Xoá toàn bộ bản ${LANGUAGES[language].label}?`)) return;
    setPicked(all.defaultLanguage);
    editAll((latest) => {
      const languages = { ...latest.languages };
      delete languages[language];
      return { languages };
    });
  };

  const section =
    <K extends "hero" | "about" | "work" | "notes" | "craft" | "experience" | "contact">(
      key: K,
    ): Patch<Content[K]> =>
    (change) =>
      edit((latest) => ({
        [key]: {
          ...latest[key],
          ...(typeof change === "function" ? change(latest[key]) : change),
        },
      }));

  const save = async (carousel?: Content["notes"]) => {
    if (saving || (!dirty && !carousel)) return false;
    const sent = carousel ? { ...all, languages: { ...all.languages,
      [language]: { ...site, notes: carousel } } } : all;
    setSaving(true);
    setError("");
    const result: SaveResult = await saveSite(sent).catch(() => ({
      error: "Không lưu được. Kiểm tra server còn chạy không rồi thử lại.",
    }));
    setSaving(false);
    if (!result.site) {
      setError(result.error);
      return false;
    }
    const { site: stored } = result;
    // Keep anything typed while the save was on its way.
    setAll((latest) =>
      latest === all ? stored : { ...latest, updatedAt: stored.updatedAt },
    );
    setSaved(stored);
    return true;
  };

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (document.querySelector("dialog.carousel-edit[open]")) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      void save();
    }
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => onKey(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const { hero, about, work, notes, craft, experience, contact } = site;
  const [setHero, setAbout, setWork, setNotes, setCraft, setExperience, setContact] = [
    section("hero"),
    section("about"),
    section("work"),
    section("notes"),
    section("craft"),
    section("experience"),
    section("contact"),
  ];
  const zones = ZONES.includes(all.timeZone) ? ZONES : [all.timeZone, ...ZONES];
  // The preview shows the saved site, where a new language does not exist yet.
  const selectedField = pickedText?.field?.(site);
  const field = selectedField && {
    value: selectedField.value,
    set: (value: string) => edit(latest => {
      const copy = structuredClone(latest);
      pickedText?.field?.(copy)?.set(value);
      return copy;
    }),
  };
  useEffect(() => {
    if (pickedText) document.querySelector(".bd-type")?.scrollIntoView({block:"center"});
  }, [pickedText]);
  const englishHero = language === "vi" ? all.languages.en?.hero : undefined;
  const linkedPosition = !!englishHero && hero.followEnglish !== false;
  const previewLabels = positionedLabels(hero, englishHero);
  const previewRoot = saved.languages[language] ? rootOf(saved, language) : "";

  const panels: Record<TabId, ReactNode> = {
    sections:<SectionManager site={site} page={page} setPage={setPage} edit={edit} save={()=>void save()} disabled={saving||!dirty}/>,
    general: (
      <>
        <Field
          label="Tên"
          value={site.name}
          onChange={(name) => edit({ name })}
          hint="Hiện ở góc trên bên trái (tự viết hoa), cuối trang và tiêu đề tab trình duyệt."
        />
        <Field
          label="Chữ lớn"
          value={site.wordmark}
          maxLength={12}
          onChange={(wordmark) => edit({ wordmark })}
          hint="Dùng chung cho chữ lớn ở đầu trang và cuối trang. Tối đa 12 ký tự, chữ dài tự thu nhỏ."
        />
        <Field
          label="Nghề nghiệp"
          value={site.role}
          onChange={(role) => edit({ role })}
          hint="Hiện cạnh nút Menu."
        />
        <div className="bd-two">
          <Field
            label="Thành phố cạnh đồng hồ"
            value={site.city}
            onChange={(city) => edit({ city })}
          />
          <label className="bd-field">
            <span>Múi giờ</span>
            <select
              value={all.timeZone}
              onChange={(event) => editAll({ timeZone: event.target.value })}
            >
              {zones.map((zone) => (
                <option key={zone} value={zone}>
                  {zone.replace("_", " ").replace("_", " ")}
                </option>
              ))}
            </select>
          </label>
        </div>
        <h3>Dùng chung cho mọi ngôn ngữ</h3>
        <fieldset className="bd-fonts">
          <legend>Giao diện mặc định, người xem tự đổi được bằng nút trên website</legend>
          {THEMES.map((theme) => (
            <label key={theme.id}>
              <input
                type="radio"
                name="theme"
                checked={all.theme === theme.id}
                onChange={() => editAll({ theme: theme.id })}
              />
              <strong>{theme.label}</strong>
              <span>{theme.hint}</span>
            </label>
          ))}
        </fieldset>
        <TypePanel content={site} language={language} group={typeGroup} setGroup={g => {setPickedText(undefined); setTypeGroup(g)}}
          pickedText={pickedText?.text} clearPick={() => setPickedText(undefined)} field={field}
          value={all.typography} onChange={(typography) => editAll({ typography })}
          device={device} onDevice={setDevice} fonts={fonts} defaultFont={all.font} />
        <fieldset className="bd-fonts">
          <legend>Font chữ cho cả website</legend>
          {fonts.map((font) => (
            <label key={font.id} style={{ fontFamily: font.family }}>
              <input
                type="radio"
                name="font"
                checked={all.font === font.id}
                onChange={() => editAll({ font: font.id })}
              />
              <strong>Thiết kế Ấn tượng</strong>
              <span>{font.label}</span>
            </label>
          ))}
        </fieldset>
      </>
    ),
    hero: (
      <>
        <Field
          label="Dòng nhỏ phía trên"
          value={hero.kicker}
          onChange={(kicker) => setHero({ kicker })}
        />
        <Field
          label="Câu giới thiệu chính"
          rows={3}
          value={hero.title}
          onChange={(title) => setHero({ title })}
        />
        <Field
          label="Chữ lớn"
          value={site.wordmark}
          maxLength={12}
          onChange={(wordmark) => edit({ wordmark })}
          hint="Đổi ở đây thì chữ lớn cuối trang đổi theo."
        />
        <Field
          label="Dòng gợi ý cuộn trang"
          value={hero.scroll}
          onChange={(scroll) => setHero({ scroll })}
        />
        {englishHero && <label className="bd-field">
          <span><input type="checkbox" checked={linkedPosition}
            onChange={e => setHero({followEnglish:e.target.checked, labels:previewLabels})}/> Đồng bộ vị trí chữ theo bản EN</span>
          <small>Chỉnh vị trí ở EN. Bỏ chọn để đặt vị trí riêng cho VI.</small>
        </label>}
        {language === "en" && all.languages.vi && all.languages.vi.hero.followEnglish !== false &&
          <small>Vị trí hai dòng chữ ở bản VI tự động theo bản EN.</small>}
        <HeroLabelPanel linked={linkedPosition} hero={{...hero, labels:previewLabels}} device={device} setDevice={setDevice}
          update={labels => setHero({ labels })} />
        <ImageField
          label="Banner nền"
          value={hero.image}
          mobile={hero.mobileImage}
          onMobile={(mobileImage) => setHero({ mobileImage })}
          onChange={(image) => setHero({ image })}
          hint="GIF động tối đa 100 MB, ảnh khác tối đa 50 MB. Chỉ tải một ảnh để dùng chung cho cả hai màn hình."
        />
        <BannerPanel value={hero.background} update={background => setHero({background})}
          device={device} setDevice={setDevice} light={all.theme === "light"} />
        {hero.image || hero.mobileImage ? (
          <label className="bd-field">
            <span>
              Độ phủ màu nền lên banner: {hero.dim}%
            </span>
            <input
              type="range"
              min={0}
              max={90}
              step={5}
              value={hero.dim}
              onChange={(event) => setHero({ dim: Number(event.target.value) })}
            />
            <small>Tăng lên nếu chữ khó đọc trên ảnh.</small>
          </label>
        ) : null}
      </>
    ),
    about: (
      <>
        <Field
          label="Tiêu đề"
          rows={3}
          value={about.title}
          onChange={(title) => setAbout({ title })}
        />
        <h3>Các đoạn mô tả</h3>
        <List
          items={about.paragraphs}
          onChange={(change) =>
            setAbout((latest) => ({ paragraphs: change(latest.paragraphs) }))
          }
          make={() => ({ id: newId(), text: "" })}
          addLabel="Thêm đoạn"
        >
          {(item, patch) => (
            <Field
              label="Nội dung"
              rows={4}
              value={item.text}
              onChange={(text) => patch({ text })}
            />
          )}
        </List>
        <ImageField
          label="Ảnh lớn bên dưới"
          value={about.image}
          mobile={about.mobileImage}
          onMobile={(mobileImage) => setAbout({ mobileImage })}
          onChange={(image) => setAbout({ image })}
        />
        <Field
          label="Mô tả ảnh"
          value={about.imageAlt}
          onChange={(imageAlt) => setAbout({ imageAlt })}
          hint="Không hiện trên trang. Dành cho Google và người dùng trình đọc màn hình."
        />
      </>
    ),
    work: (
      <>
        <div className="bd-two">
          <Field
            label="Tiêu đề (chữ trắng)"
            value={work.title}
            onChange={(title) => setWork({ title })}
          />
          <Field
            label="Tiêu đề (chữ mờ)"
            value={work.muted}
            onChange={(muted) => setWork({ muted })}
          />
        </div>
        <Field label="Mô tả" rows={2} value={work.text} onChange={(text) => setWork({ text })} />
        <details className="card-layout">
          <summary>Khung và khoảng cách lưới</summary>
          <p>Đơn vị px. Lề ngoài là khoảng trống tối thiểu mỗi bên. Trên màn hình nhỏ, lề và đệm tự thu gọn.</p>
          {gridFields.map(([key, label, min, max]) => {
            const value = cleanGrid(work.grid)[key];
            return <label className="bd-grid-setting" key={key}>
              {label}
              <input type="range" min={min} max={max} value={value}
                onChange={e => setWork({ grid: { ...cleanGrid(work.grid), [key]: +e.target.value } })}/>
              <output>{value}px</output>
            </label>;
          })}
          <button type="button" onClick={() => setWork({ grid: cleanGrid() })}>Đặt lại thông số lưới</button>
        </details>
        <CardLayout key={language} projects={work.projects} update={(id, card) =>
          setWork(latest => ({ projects: latest.projects.map(p => p.id === id ? { ...p, card } : p) }))
        } />
        <h3>Danh sách dự án ({work.projects.length})</h3>
        <List
          items={work.projects}
          onChange={(change) => setWork((latest) => ({ projects: change(latest.projects) }))}
          make={() => ({
            id: newId(),
            slug: "",
            title: "",
            category: "",
            client: "",
            year: "",
            cover: "",
            overview: "",
            scope: [],
            gallery: [],
          })}
          addLabel="Thêm dự án"
          title={(project, index) => (
            <>
              {project.cover || project.mobileImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={project.cover || project.mobileImage} alt="" />
              ) : null}
              <span>
                {String(index + 1).padStart(2, "0")}. {project.title || "Dự án mới"}
              </span>
            </>
          )}
        >
          {(project, patch) => (
            <>
              <Field
                label="Tên dự án"
                value={project.title}
                onChange={(title) => patch({ title })}
              />
              <div className="bd-three">
                <Field
                  label="Hạng mục"
                  value={project.category}
                  onChange={(category) => patch({ category })}
                />
                <Field
                  label="Khách hàng"
                  value={project.client}
                  onChange={(client) => patch({ client })}
                />
                <Field label="Năm" value={project.year} onChange={(year) => patch({ year })} />
              </div>
              <ImageField
                label="Ảnh bìa"
                value={project.cover}
                mobile={project.mobileImage}
                onMobile={(mobileImage) => patch({ mobileImage })}
                onChange={(cover) => patch({ cover })}
              />
              <h4>Bên trong trang dự án</h4>
              <div className="bd-field">
                <span>Mô tả chi tiết</span>
                <div
                  className="bd-rich"
                  data-theme={all.theme}
                  style={
                    {
                      "--site-font": fonts.find(({ id }) => id === all.font)?.family,
                    } as CSSProperties
                  }
                >
                  <RichText
                    value={project.overview}
                    fonts={fonts}
                    onChange={(overview) => patch({ overview })}
                  />
                </div>
              </div>
              <LinesField
                label="Phạm vi công việc, mỗi dòng một mục"
                rows={3}
                value={project.scope}
                onChange={(scope) => patch({ scope })}
              />
              <h4>Ảnh trong dự án ({project.gallery.length})</h4>
              <List
                items={project.gallery}
                onChange={(change) => patch((latest) => ({ gallery: change(latest.gallery) }))}
              >
                {(shot, patchShot) => (
                  <>
                    <ImageField
                      label="Ảnh"
                      value={shot.src}
                      mobile={shot.mobileImage}
                      onMobile={(mobileImage) => patchShot({ mobileImage })}
                      onChange={(src) => patchShot({ src })}
                    />
                    <Field
                      label="Chú thích dưới ảnh"
                      rows={2}
                      value={shot.text}
                      onChange={(text) => patchShot({ text })}
                    />
                  </>
                )}
              </List>
              <small>Ảnh tải hàng loạt được ghép vào các ô còn trống theo thứ tự từ trên xuống.</small>
              <div className="bd-variants">
                {(["src", "mobileImage"] as const).map((field) => (
                  <ImageDrop
                    key={field}
                    label={field === "src" ? "+ Thêm ảnh Desktop" : "+ Thêm ảnh Mobile"}
                    multiple
                    onUpload={(src) => {
                      const id = newId();
                      patch((latest) => {
                        const gallery = [...latest.gallery];
                        const index = gallery.findIndex((shot) => !shot[field]);
                        if (index < 0) gallery.push({ id, src: "", text: "", [field]: src });
                        else gallery[index] = { ...gallery[index], [field]: src };
                        return { gallery };
                      });
                    }}
                  />
                ))}
              </div>
              <Field
                label="Đường dẫn"
                value={project.slug}
                onChange={(slug) => patch({ slug })}
                hint={`${rootOf(all, language)}/work/${project.slug || "tự tạo từ tên dự án khi lưu"}`}
              />
              {saved.languages[language]?.work.projects.some(
                (other) => other.id === project.id && other.slug === project.slug,
              ) ? (
                <button
                  type="button"
                  className="bd-button"
                  onClick={() => setPage(`/work/${project.slug}`)}
                >
                  Xem trước trang dự án này
                </button>
              ) : null}
            </>
          )}
        </List>
      </>
    ),
    notes: (
      <>
        <div className="bd-two">
          <Field
            label="Tiêu đề (chữ trắng)"
            value={notes.title}
            onChange={(title) => setNotes({ title })}
          />
          <Field
            label="Tiêu đề (chữ mờ)"
            value={notes.muted}
            onChange={(muted) => setNotes({ muted })}
          />
        </div>
        <CarouselEditor request={editCard} clearRequest={() => setEditCard("")} notes={notes} projects={work.projects} language={language}
          save={save} saving={saving} error={error} />
      </>
    ),
    skills: (
      <List
        items={site.skills}
        onChange={(change) => edit((latest) => ({ skills: change(latest.skills) }))}
        make={() => ({ id: newId(), text: "" })}
        addLabel="Thêm kỹ năng"
      >
        {(skill, patch) => (
          <input
            aria-label="Kỹ năng"
            value={skill.text}
            onChange={(event) => patch({ text: event.target.value })}
          />
        )}
      </List>
    ),
    craft: (
      <>
        <Field
          label="Tiêu đề"
          rows={3}
          value={craft.title}
          onChange={(title) => setCraft({ title })}
        />
        <h3>Các kỹ năng ({craft.items.length})</h3>
        <List
          items={craft.items}
          onChange={(change) => setCraft((latest) => ({ items: change(latest.items) }))}
          make={() => ({ id: newId(), title: "", text: "" })}
          addLabel="Thêm kỹ năng"
          title={(item) => <span>{item.title || "Kỹ năng mới"}</span>}
        >
          {(item, patch) => (
            <>
              <Field label="Tên" value={item.title} onChange={(title) => patch({ title })} />
              <Field
                label="Mô tả"
                rows={3}
                value={item.text}
                onChange={(text) => patch({ text })}
              />
            </>
          )}
        </List>
      </>
    ),
    experience: (
      <>
        <Field
          label="Tiêu đề"
          value={experience.title}
          onChange={(title) => setExperience({ title })}
        />
        <h3>Các công việc ({experience.items.length})</h3>
        <List
          items={experience.items}
          onChange={(change) => setExperience((latest) => ({ items: change(latest.items) }))}
          make={() => ({ id: newId(), period: "", role: "", company: "", items: [] })}
          addLabel="Thêm công việc mới nhất"
          addFirst
          title={(job) => (
            <span>
              {[job.period, job.role, job.company].filter(Boolean).join(" · ") || "Công việc mới"}
            </span>
          )}
        >
          {(job, patch) => (
            <>
              <Field
                label="Thời gian"
                placeholder="7/2024 – 1/2027"
                value={job.period}
                onChange={(period) => patch({ period })}
              />
              <div className="bd-two">
                <Field label="Vị trí" value={job.role} onChange={(role) => patch({ role })} />
                <Field
                  label="Công ty"
                  value={job.company}
                  onChange={(company) => patch({ company })}
                />
              </div>
              <LinesField
                label="Công việc đã làm, mỗi dòng một mục"
                value={job.items}
                onChange={(items) => patch({ items })}
              />
            </>
          )}
        </List>
      </>
    ),
    contact: (
      <>
        <Field
          label="Dòng nhỏ phía trên"
          value={contact.kicker}
          onChange={(kicker) => setContact({ kicker })}
        />
        <Field
          label="Tiêu đề"
          rows={2}
          value={contact.title}
          onChange={(title) => setContact({ title })}
        />
        <h3>Liên kết</h3>
        <List
          items={contact.links}
          onChange={(change) => setContact((latest) => ({ links: change(latest.links) }))}
          make={() => ({ id: newId(), label: "", url: "" })}
          addLabel="Thêm liên kết"
        >
          {(link, patch) => (
            <div className="bd-two">
              <Field
                label="Tên hiển thị"
                placeholder="Behance"
                value={link.label}
                onChange={(label) => patch({ label })}
              />
              <Field
                label="Địa chỉ"
                placeholder="behance.net/ten-ban"
                value={link.url}
                onChange={(url) => patch({ url })}
                hint={
                  link.url && !toHref(link.url)
                    ? "Địa chỉ này chưa đúng nên sẽ không hiện trên trang."
                    : undefined
                }
              />
            </div>
          )}
        </List>
        <small>Địa chỉ có thể là website, email hoặc số điện thoại.</small>
        <Field
          label="Email nhận liên hệ"
          value={contact.email}
          onChange={(email) => setContact({ email })}
          hint="Nút và form Get in touch mở ứng dụng email và gửi tới địa chỉ này."
        />
        <Field
          label="Dòng bản quyền"
          value={contact.copyright}
          onChange={(copyright) => setContact({ copyright })}
          hint="Tên ở mục Chung được thêm vào phía sau."
        />
      </>
    ),
  };

  const current = TABS.find((item) => item.id === tab) ?? TABS[0];

  return (
    <div className="bd-app">
      <header className="bd-top">
        <strong>Builder</strong>
        <button className="bd-link" type="button" onClick={() => void logout()}>Đăng xuất</button>
        <p className="bd-status" role="status" data-error={Boolean(error)}>
          {error ||
            (saving
              ? "Đang lưu…"
              : dirty
                ? "Có thay đổi chưa lưu"
                : "Đã lưu")}
        </p>
        <a className="bd-button" href={previewRoot || "/"} target="_blank">
          Mở website
        </a>
        <button
          type="button"
          className="bd-primary"
          title="Ctrl + S"
          disabled={saving || !dirty}
          onClick={() => void save()}
        >
          Lưu
        </button>
      </header>
      <nav className="bd-tabs" aria-label="Các phần của website">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={item.id === tab}
            onClick={() => {
              setPickedText(undefined);
              setTab(item.id);
              setPage(`#${item.hash}`);
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <main className="bd-form" key={`${tab}-${language}-${copied}`}>
        <section className="bd-langs" aria-label="Ngôn ngữ">
          <div>
            {LANGUAGE_CODES.map((code) => (
              <button
                key={code}
                type="button"
                aria-current={code === language}
                data-new={!all.languages[code] || undefined}
                title={
                  all.languages[code]
                    ? undefined
                    : `Tạo bản ${LANGUAGES[code].label} từ bản ${LANGUAGES[all.defaultLanguage].label}`
                }
                onClick={() => pick(code)}
              >
                {all.languages[code] ? "" : "+ "}
                {LANGUAGES[code].label}
                {code === all.defaultLanguage ? <small>mặc định</small> : null}
              </button>
            ))}
          </div>
          {language === all.defaultLanguage ? (
            <small>Bấm ngôn ngữ có dấu + để tạo một bản sao từ bản này.</small>
          ) : (
            <p>
              <button
                type="button"
                className="bd-link"
                onClick={() => editAll({ defaultLanguage: language })}
              >
                Đặt làm mặc định
              </button>
              <button type="button" className="bd-link" onClick={copyAgain}>
                Chép lại mục này từ {LANGUAGES[all.defaultLanguage].label}
              </button>
              <button type="button" className="bd-link" onClick={removeLanguage}>
                Xoá bản {LANGUAGES[language].label}
              </button>
            </p>
          )}
        </section>
        <h2>{current.label}</h2>
        {panels[tab]}
      </main>
      <Preview draft={tab==="sections"?site:undefined} language={language}
        onPick={pick => {
          setTypeGroup(pick.group);
          setPickedText(pick);
          setTab("general");
        }}
        onEditCard={id => {
          if (!saving && notes.items.some(n => n.id === id)) {
            setTab("notes");
            setEditCard(id);
          }
        }}
        device={device}
        setDevice={setDevice}
        labelStyle={labelCSS(previewLabels) + bannerCSS(hero)}
        css={typeCSS(all.typography, fonts) + gridPreview(work.grid)}
        version={saved.updatedAt}
        src={page.startsWith("#") ? `${previewRoot || "/"}${page}` : previewRoot + page}
      />
    </div>
  );
}
