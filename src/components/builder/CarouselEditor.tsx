import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Content, Note, SiteProject } from "@/lib/site";
import { defaults, framing, linked, settings, type Highlight, type Tag } from "@/lib/highlights";
import { HighlightBody } from "../v2/HighlightBody";
import { ImageField, newId } from "./parts";
import "./carousel.css";

type Notes = Content["notes"];
type Props = {
  request: string; clearRequest: () => void;
  notes: Notes; projects: SiteProject[]; language: string;
  save: (value: Notes) => Promise<boolean>; saving: boolean; error: string;
};
function move<T>(items: T[], from: number, to: number) {
  const copy = [...items];
  if (from >= 0 && to >= 0 && to < items.length) copy.splice(to, 0, copy.splice(from,1)[0]);
  return copy;
}

export function CarouselEditor({ request, clearRequest, notes, projects, language, save, saving, error }: Props) {
  const modal = useRef<HTMLDialogElement>(null);
  const history = useRef<{ value: Notes; id: string }[]>([]);
  const [draft, setDraft] = useState(notes);
  const current = useRef(notes);
  const [id, select] = useState("");
  const [device, setDevice] = useState<"desktop"|"mobile">("desktop");
  const [message, warn] = useState("");
  const [newTag, nameTag] = useState("");
  const drag = useRef(-1);
  const session = useRef(0);
  const selected = useRef(id);
  const choose = (key: string) => { selected.current = key; select(key); };
  const version = session.current;
  const tags = draft.tags ?? defaults;
  const active = draft.items.find(n => n.id === id);
  const project = active && linked(active,projects);
  const data = active && settings(active,project);

  function show(value: Notes, key: string) {
    current.current = value;
    setDraft(value);
    choose(key);
    warn("");
  }
  function change(value: Notes, key = id) {
    history.current = [...history.current.slice(-99), {value:current.current,id}];
    show(value,key);
  }
  function undo() {
    const last = history.current.pop();
    if (last) show(last.value,last.id);
  }
  function patch(fields: Partial<Note>) {
    change({...draft,items:draft.items.map(n => n.id === id ? {...n,...fields} : n)});
  }
  function design(fields: Partial<Highlight>) {
    if (!active || version !== session.current) return;
    const latest = current.current;
    const items = latest.items.map(n => {
      if (n.id !== active.id) return n;
      const p = linked(n,projects);
      const next = {...settings(n,p),...fields};
      return {...n, projectId:p?.id || "text", name:next.title, design:next};
    });
    change({...latest,items},selected.current);
  }
  function add(value: Notes) {
    const n: Note = {id:newId(),name:language === "vi" ? "Dự án mới" : "New project",text:"",role:"",projectId:"text"};
    n.design = settings(n);
    change({...value,items:[...value.items,n]},n.id);
  }
  function open(key?: string) {
    history.current = [];
    nameTag("");
    setDevice("desktop");
    const value = {...notes,items:notes.items.map(n => ({...n,projectId:linked(n,projects)?.id || "text"}))};
    show(value,key || "");
    if (!key) add(value);
    modal.current?.showModal();
  }
  const openFromPreview = useEffectEvent((key: string) => {
    open(key);
    clearRequest();
  });
  useEffect(() => {
    if (request) openFromPreview(request);
  }, [request]);

  function close() {
    if (saving) return;
    session.current++;
    modal.current?.close();
    select("");
    history.current = [];
  }
  async function commit() {
    if (saving) return;
    if (modal.current?.querySelector('input[type=file]:disabled')) return warn("Vui lòng đợi tải ảnh xong.");
    if (tags.some(t => !t.label.trim())) return warn("Hãy nhập tên tag hoặc xóa tag trống.");
    if (draft.items.some(n => n.design && !n.design.title.trim())) return warn("Mỗi thẻ dự án cần có tiêu đề.");
    if (await save(draft)) close();
  }
  function editTag(tag: Tag, fields: Partial<Tag>) {
    change({...draft,tags:tags.map(t => t.id === tag.id ? {...t,...fields} : t)});
  }
  function reorder(from: number,to: number) {
    change({...draft,items:move(draft.items,from,to)});
  }
  function list(value: Notes, editing: boolean) {
    return <div className="ce-list">{value.items.map((n,i) => {
      const d = settings(n,linked(n,projects));
      return <div key={n.id} className="ce-row" data-active={editing && id === n.id}
        draggable={editing} onDragStart={e => {drag.current=i; e.dataTransfer.setData("text/plain",n.id)}}
        onDragOver={e => {if (editing && drag.current >= 0) e.preventDefault()}}
        onDragEnd={() => {drag.current=-1}}
        onDrop={e => {
          if (!editing || drag.current < 0) return;
          e.preventDefault(); reorder(drag.current,i); drag.current=-1;
        }}>
        <button className="ce-pick" onClick={() => editing ? choose(n.id) : open(n.id)}>
          {editing && <span>⠿</span>}
          {(d.cover || d.mobile) &&
            // eslint-disable-next-line @next/next/no-img-element
            <img draggable={false} src={d.cover || d.mobile} alt=""/>}
          <span>{i+1}. {d.title || "Thẻ mới"} {n.hidden && " · Ẩn"}</span>
          <b>Edit</b>
        </button>
        {editing && <>
          <button aria-label="Lên" disabled={!i} onClick={() => reorder(i,i-1)}>↑</button>
          <button aria-label="Xuống" disabled={i === value.items.length-1} onClick={() => reorder(i,i+1)}>↓</button>
        </>}
      </div>;
    })}</div>;
  }
  return <section className="ce">
    <h3>Carousel · {notes.items.length} thẻ</h3>
    {list(notes,false)}
    <button className="ce-action" disabled={saving} onClick={() => open()}>＋ Thêm thẻ</button>
    <dialog ref={modal} className="carousel-edit" onCancel={e => {e.preventDefault(); close()}}
      onKeyDown={e => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {e.preventDefault(); void commit()}
      }}>
      <div className="ce-bar">
        <strong>Carousel · {language.toUpperCase()}</strong>
        <button disabled={!history.current.length || saving} onClick={undo}>Undo</button>
        <button disabled={saving} onClick={close}>Cancel</button>
        <button disabled={saving} className="ce-action" onClick={commit}>{saving ? "…" : "Save"}</button>
      </div>
      {(message || error) && <p role="alert" className="bd-error">{message || error}</p>}
      <fieldset className="ce-screen" disabled={saving}>
        <div className="ce-left">
          <div className="ce-line"><strong>Live Preview</strong>
            {(["desktop","mobile"] as const).map(k => <button key={k} aria-pressed={device===k} onClick={() => setDevice(k)}>{k}</button>)}
          </div>
          {data && <article className="hl-sample" data-device={device}>
            <HighlightBody data={data} device={device} library={tags}/>
          </article>}
          <div className="ce-line"><strong>Kéo để xếp thứ tự</strong><button onClick={() => add(draft)}>＋ Thêm thẻ</button></div>
          {list(draft,true)}
        </div>
        <aside className="ce-panel">
          <h2>Card Settings</h2>
          <small>Save lưu công khai mọi thay đổi trong Builder.</small>
          {active && data ? <>
            <div className="ce-line">
              <button onClick={() => patch({hidden:!active.hidden})}>{active.hidden ? "Hiện thẻ" : "Ẩn thẻ"}</button>
              <button onClick={() => {
                const copy = {...active,id:newId()};
                const items = [...draft.items];
                items.splice(items.indexOf(active)+1,0,copy);
                change({...draft,items},copy.id);
              }}>Nhân bản</button>
              <button onClick={() => {
                const items=draft.items.filter(n => n.id!==id);
                change({...draft,items},items[0]?.id || "");
              }}>Xóa thẻ</button>
            </div>
            <label>Trang dự án
              <select value={project?.id || "text"} onChange={e => {
                const p=projects.find(t => t.id===e.target.value);
                const fresh = !project && !data.cover && !data.mobile && !data.description &&
                  ["New project", "Dự án mới"].includes(data.title);
                patch({projectId:p?.id || "text",design:p && fresh ? settings({...active,design:undefined},p) : data});
              }}>
                <option value="text">Không gắn liên kết</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </label>
            {project && <button onClick={() => patch({design:undefined,name:project.title})}>Dùng lại ảnh và nội dung dự án</button>}
            {(["title","campaign","brand"] as const).map((key,i) =>
              <label key={key}>{["Project Title","Campaign Name","Brand / Company"][i]}
                <input value={data[key]} onChange={e => design({[key]:e.target.value})}/>
              </label>)}
            <label>Description<textarea rows={3} value={data.description} onChange={e => design({description:e.target.value})}/></label>
            <details open>
              <summary>Ảnh & khung hình</summary>
              <ImageField key={id} label="JPG · PNG · WebP · GIF" value={data.cover} mobile={data.mobile}
                onChange={cover => design({cover})} onMobile={mobile => design({mobile})}/>
              <label>Image Fit<select value={data.fit} onChange={e => design({fit:e.target.value as Highlight["fit"]})}>
                <option value="cover">Cover</option><option value="contain">Contain</option>
              </select></label>
              <div className="ce-line">{["1:1","4:5","4:3","16:9"].map(r => {
                const [w,h]=r.split(":").map(Number);
                return <button key={r} aria-pressed={data.ratio===w/h} onClick={() => design({ratio:w/h})}>{r}</button>;
              })}</div>
              {(["ratio","zoom","x","y","cropX","cropY"] as const).map((k,i) =>
                <label key={k}>{["Tỷ lệ","Zoom","Vị trí X","Vị trí Y","Crop ngang","Crop dọc"][i]} · {i<2 ? data[k].toFixed(2) : data[k]+"%"}
                  <input type="range" min={i === 0 ? 0.5 : i === 1 ? 1 : 0} max={[2.5,4,100,100,35,35][i]}
                    step={i < 2 ? 0.01 : 1} value={data[k]} onChange={e => design({[k]:+e.target.value})}/>
                </label>)}
              <button onClick={() => design(framing)}>Đặt lại khung hình</button>
            </details>
            <details open>
              <summary>Tags · {data.tags.length} đã chọn</summary>
              <small>Màu, tên và thứ tự áp dụng cho mọi thẻ trong ngôn ngữ này.</small>
              <div className="ce-line">
                <input placeholder="Tên tag mới" value={newTag} onChange={e=>nameTag(e.target.value)}/>
                <button disabled={!newTag.trim()} onClick={() => {
                  change({...draft,tags:[...tags,{id:newId(),label:newTag.trim(),color:"#343434"}]}); nameTag("");
                }}>＋ Tag</button>
              </div>
              {tags.map((t,i) => <div className="ce-tag" key={t.id}>
                <input type="checkbox" aria-label={t.label} checked={data.tags.includes(t.id)}
                  onChange={e=>design({tags:e.target.checked?[...data.tags,t.id]:data.tags.filter(k=>k!==t.id)})}/>
                <input type="color" aria-label="Màu tag" value={t.color} onChange={e=>editTag(t,{color:e.target.value})}/>
                <input aria-label="Tên tag" maxLength={80} value={t.label} onChange={e=>editTag(t,{label:e.target.value})}/>
                <button aria-label="Tag lên" disabled={!i} onClick={()=>change({...draft,tags:move(tags,i,i-1)})}>↑</button>
                <button aria-label="Tag xuống" disabled={i===tags.length-1} onClick={()=>change({...draft,tags:move(tags,i,i+1)})}>↓</button>
                <button aria-label="Xóa tag" onClick={()=>change({...draft,tags:tags.filter(x=>x.id!==t.id),
                  items:draft.items.map(n=>n.design?{...n,design:{...n.design,tags:n.design.tags.filter(k=>k!==t.id)}}:n)})}>×</button>
              </div>)}
            </details>
          </> : <p>Thêm thẻ để bắt đầu.</p>}
        </aside>
      </fieldset>
    </dialog>
  </section>;
}
