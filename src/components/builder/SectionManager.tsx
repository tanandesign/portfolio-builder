import { useState } from "react";
import type { Content } from "@/lib/site";
import {
  type Block,
  type Kind,
  type Metric,
  homeBlocks,
  caseBlocks,
  extraBlocks,
  blockNames,
  blockFields,
  snapshot,
  screens,
  controls,
  initialLayout,
} from "@/lib/sections";
import { Field, ImageField, newId } from "./parts";
import "./manager.css";

export function SectionManager({
  site,
  page,
  setPage,
  edit,
  save,
  disabled,
}: {
  site: Content;
  page: string;
  setPage: (s: string) => void;
  edit: (c: Partial<Content>) => void;
  save: () => void;
  disabled: boolean;
}) {
  const projects = site.work.projects;
  const p = projects.find((a) => page === "/work/" + a.slug);
  const blocks = (p ?? site).layout ?? initialLayout(!!p);
  const [history, setHistory] = useState<
    Record<string, { past: Block[][]; future: Block[][] }>
  >({});
  const key = p?.id ?? "home";
  const { past, future } = history[key] ?? { past: [], future: [] };
  const [selected, select] = useState("");
  const [kind, setKind] = useState<Kind>("text");
  const b = blocks.find((x) => x.id === selected) ?? blocks[0];
  const i = blocks.indexOf(b);
  function update(
    layout: Block[],
    before = [...past.slice(-99), blocks],
    after: Block[][] = [],
  ) {
    setHistory({ ...history, [key]: { past: before, future: after } });
    edit(
      p
        ? {
            work: {
              ...site.work,
              projects: projects.map((a) => (a === p ? { ...a, layout } : a)),
            },
          }
        : { layout },
    );
  }
  function change(row: Block, patch: Partial<Block>) {
    update(blocks.map((a) => (a === row ? { ...a, ...patch } : a)));
  }
  function focus(id: string) {
    select(id);
    setTimeout(
      () =>
        document
          .querySelector<HTMLIFrameElement>(".bd-preview iframe")
          ?.contentDocument?.getElementById(id)
          ?.scrollIntoView({ block: "center" }),
      90,
    );
  }
  function move(from: number, to: number) {
    if (from < 0 || to < 0 || to >= blocks.length || from === to) return;
    const next = blocks.slice();
    next.splice(to, 0, ...next.splice(from, 1));
    update(next);
    focus(next[to].id);
  }
  function add(source?: Block) {
    const k = source?.kind ?? kind;
    const id =
      blocks.some((a) => a.id === k) || k in extraBlocks
        ? "section-" + newId()
        : k;
    const values = source
      ? { ...(k === "overview" ? {} : snapshot(k, site, p)), ...source.values }
      : k === "text" || k === "split"
        ? { title: "Tiêu đề mới", text: "Nội dung" }
        : undefined;
    const row = {
      ...source,
      id,
      kind: k,
      values,
      name: source ? source.name + " · bản sao" : blockNames[k],
    };
    const next = blocks.slice();
    next.splice(i + 1, 0, row);
    update(next);
    focus(id);
  }
  const value = (k: string, s: string) =>
    change(b, { values: { ...b.values, [k]: s } });
  return (
    <div className="sm-manager">
      <label className="bd-field">
        Trang đang chỉnh sửa
        <select
          value={p?.slug ?? ""}
          onChange={(e) => {
            setPage(e.target.value ? "/work/" + e.target.value : "#top");
            setKind("text");
            select("");
          }}
        >
          <option value="">Trang chủ</option>
          {projects.map((a) => (
            <option key={a.id} value={a.slug}>
              {a.title}
            </option>
          ))}
        </select>
      </label>
      <div className="sm-tools">
        <button
          disabled={!past.length}
          onClick={() =>
            update(past[past.length - 1], past.slice(0, -1), [
              blocks,
              ...future,
            ])
          }
        >
          ↶ Undo
        </button>
        <button
          disabled={!future.length}
          onClick={() => update(future[0], [...past, blocks], future.slice(1))}
        >
          ↷ Redo
        </button>
        <button
          onClick={() => {
            if (
              confirm(
                "Khôi phục bố cục gốc của trang này và bỏ các khối cùng nội dung tùy chỉnh? Bạn có thể Undo trước khi rời bảng.",
              )
            )
              update(initialLayout(!!p));
          }}
        >
          Reset Layout
        </button>
        <button disabled={disabled} onClick={save}>
          Lưu công khai
        </button>
      </div>
      <small>
        Kéo để sắp xếp. Chọn tên để sửa và xem vị trí trên trang. Biểu tượng mắt
        bật hoặc tắt toàn bộ khối.
      </small>
      <div>
        {blocks.map((a, j) => (
          <div
            className="sm-row"
            key={a.id}
            draggable
            data-current={a === b}
            onDragStart={(e) => e.dataTransfer.setData("text/plain", a.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              move(
                blocks.findIndex(
                  (x) => x.id === e.dataTransfer.getData("text/plain"),
                ),
                j,
              );
            }}
          >
            <span>⠿</span>
            <button
              onClick={() => focus(a.id)}
              style={{
                flex: 1,
                textAlign: "left",
                opacity: a.hidden ? 0.5 : 1,
              }}
            >
              {a.name || blockNames[a.kind]}
            </button>
            <button
              disabled={!j}
              aria-label="Lên"
              onClick={() => move(j, j - 1)}
            >
              ↑
            </button>
            <button
              disabled={j === blocks.length - 1}
              aria-label="Xuống"
              onClick={() => move(j, j + 1)}
            >
              ↓
            </button>
            <button
              aria-label={(a.hidden ? "Hiện " : "Ẩn ") + a.name}
              onClick={() => change(a, { hidden: !a.hidden })}
            >
              <svg
                width="19"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
                <circle cx="12" cy="12" r="3" />
                {a.hidden && <path d="M2 2L22 22" />}
              </svg>
            </button>
          </div>
        ))}
      </div>
      <div className="sm-tools">
        <select
          aria-label="Mẫu section"
          value={kind}
          onChange={(e) => setKind(e.target.value as Kind)}
        >
          {Object.entries({
            ...extraBlocks,
            ...(p ? caseBlocks : homeBlocks),
          }).map(([k, name]) => (
            <option value={k} key={k}>
              {name}
            </option>
          ))}
        </select>
        <button onClick={() => add()}>+ Thêm sau</button>
        {b && (
          <>
            <button onClick={() => add(b)}>Nhân bản</button>
            <button onClick={() => update(blocks.filter((a) => a !== b))}>
              Xóa
            </button>
          </>
        )}
      </div>
      {b && (
        <section key={b.id} className="sm-settings">
          <Field
            label="Tên trong danh sách"
            value={b.name}
            maxLength={100}
            onChange={(name) => change(b, { name })}
          />
          <div className="sm-tools">
            Hiển thị{" "}
            {screens.map((s) => (
              <label key={s}>
                <input
                  type="checkbox"
                  checked={!b[s]}
                  disabled={b.hidden}
                  onChange={() => change(b, { [s]: !b[s] })}
                />{" "}
                {s}
              </label>
            ))}
          </div>
          {p && b.kind==="more" && <RelatedSettings site={site} project={p} options={b.related} change={related=>change(b,{related})}/>}
          <div className="sm-metrics">
            {(Object.keys(controls) as Metric[]).map((k) => {
              const [label, min, max] = controls[k];
              return (
                <label className="bd-field" key={k}>
                  {label}
                  <input
                    type="number"
                    min={min}
                    max={max}
                    placeholder="Tự động"
                    value={b[k] ?? ""}
                    onChange={(e) =>
                      change(b, {
                        [k]:
                          e.target.value === ""
                            ? undefined
                            : Math.min(max, Math.round(Number(e.target.value))),
                      })
                    }
                    onBlur={() => {
                      if ((b[k] ?? min) < min) change(b, { [k]: min });
                    }}
                  />
                </label>
              );
            })}
            <label className="bd-field">
              Căn chữ
              <select
                value={b.align ?? ""}
                onChange={(e) =>
                  change(b, {
                    align: (e.target.value as Block["align"]) || undefined,
                  })
                }
              >
                <option value="">Gốc</option>
                <option value="left">Trái</option>
                <option value="center">Giữa</option>
                <option value="right">Phải</option>
              </select>
            </label>
          </div>
          <div className="sm-tools">
            <label>
              Nền{" "}
              <input
                type="color"
                value={b.background ?? "#000000"}
                onChange={(e) => change(b, { background: e.target.value })}
              />
            </label>
            {b.background}
            <button onClick={() => change(b, { background: undefined })}>
              Nền gốc
            </button>
          </div>
          <strong>Nội dung riêng · {blockNames[b.kind]}</strong>
          {!(b.kind in extraBlocks) && (
            <small>
              Các trường chưa sửa dùng dữ liệu từ mục gốc.{" "}
              {b.values && (
                <button onClick={() => change(b, { values: undefined })}>
                  Dùng lại nội dung gốc
                </button>
              )}
            </small>
          )}
          {blockFields(b.kind, site, p).map((f) =>
            f.mobile === undefined ? (
              <Field
                key={f.key}
                label={f.label}
                value={b.values?.[f.key] ?? f.value}
                rows={
                  f.key === "text" ||
                  f.value.length > 65 ||
                  f.key.startsWith("d")
                    ? 3
                    : undefined
                }
                onChange={(s) => value(f.key, s)}
              />
            ) : (
              <ImageField
                key={f.key}
                label={f.label}
                value={b.values?.[f.key] ?? f.value}
                mobile={b.values?.[f.key + "-mobile"] ?? f.mobile}
                onChange={(s) => value(f.key, s)}
                onMobile={(s) => value(f.key + "-mobile", s)}
              />
            ),
          )}
        </section>
      )}
    </div>
  );
}

import {RelatedSettings} from "./RelatedSettings";
