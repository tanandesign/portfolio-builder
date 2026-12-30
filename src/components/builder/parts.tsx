"use client";

import { type DragEvent, type ReactNode, useRef, useState } from "react";

/** Merges a change into the latest value, so slow uploads never undo newer typing. */
export type Patch<T> = (change: Partial<T> | ((latest: T) => Partial<T>)) => void;
export type Update<T> = (change: (latest: T) => T) => void;

// crypto.randomUUID needs HTTPS, and Builder is also opened over plain LAN HTTP.
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  hint?: string;
  placeholder?: string;
  maxLength?: number;
};

export function Field({ label, value, onChange, rows, hint, ...rest }: FieldProps) {
  return (
    <label className="bd-field">
      <span>{label}</span>
      {rows ? (
        <textarea
          rows={rows}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          {...rest}
        />
      ) : (
        <input value={value} onChange={(event) => onChange(event.target.value)} {...rest} />
      )}
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

/** One entry per line. Blank lines are dropped when saving. */
export function LinesField({
  value,
  onChange,
  ...rest
}: Omit<FieldProps, "value" | "onChange"> & {
  value: string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <Field
      rows={5}
      {...rest}
      value={value.join("\n")}
      onChange={(text) => onChange(text ? text.split("\n") : [])}
    />
  );
}

async function upload(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/builder/upload", { method: "POST", body }).catch(() => null);
  const result = await response?.json().catch(() => null);
  if (!response?.ok || !result?.src) {
    throw new Error(result?.error ?? "Tải ảnh lên không thành công. Kiểm tra server rồi thử lại.");
  }
  return result.src;
}

type DropProps = {
  label: string;
  multiple?: boolean;
  onUpload: (src: string) => void;
  children?: ReactNode;
};

/** A file button that also accepts dropped images. */
export function ImageDrop({ label, multiple, onUpload, children }: DropProps) {
  const [pending, setPending] = useState(0);
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");

  const send = async (files: File[]) => {
    const chosen = multiple ? files : files.slice(0, 1);
    setError("");
    setPending(chosen.length);
    // One at a time, so pictures land in the order they were picked.
    for (const file of chosen) {
      try {
        onUpload(await upload(file));
      } catch (problem) {
        setError(`${file.name}: ${(problem as Error).message}`);
      }
      setPending((count) => count - 1);
    }
  };

  const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes("Files");

  return (
    <div
      className="bd-drop"
      data-over={over}
      onDragOver={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setOver(false);
        void send(Array.from(event.dataTransfer.files));
      }}
    >
      {children}
      <label className="bd-button">
        {pending ? `Đang tải ${pending} ảnh…` : label}
        <input
          type="file"
          aria-label={label}
          accept="image/*"
          multiple={multiple}
          disabled={pending > 0}
          onChange={(event) => {
            void send(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
      </label>
      {error ? (
        <p className="bd-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ImageField({ label, value, mobile, onChange, onMobile, hint }: {
  label: string;
  value: string;
  mobile?: string;
  onChange: (src: string) => void;
  onMobile: (src: string) => void;
  hint?: string;
}) {
  return (
    <section className="bd-pair" aria-label={label}>
      <strong>{label}</strong>
      {hint && <small>{hint}</small>}
      <div className="bd-variants">
        <ImageSlot label="Desktop" value={value} onChange={onChange}
          hint={mobile ? "Đang dùng ảnh Mobile." : "Chọn ảnh cho màn hình lớn."} />
        <ImageSlot label="Mobile" value={mobile ?? ""} onChange={onMobile}
          hint={value ? "Đang dùng ảnh Desktop." : "Chọn ảnh cho điện thoại."} />
      </div>
    </section>
  );
}

function ImageSlot({
  label,
  value,
  onChange,
  hint = "Kéo ảnh vào đây hoặc bấm nút để chọn.",
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (src: string) => void;
}) {
  return (
    <div className="bd-field">
      <span>{label}</span>
      <ImageDrop label={value ? `Đổi ảnh ${label}` : `Tải ảnh ${label}`} onUpload={onChange}>
        {value ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="" />
            <button type="button" className="bd-link" onClick={() => onChange("")}>
              Bỏ ảnh
            </button>
          </>
        ) : (
          <small>{hint}</small>
        )}
      </ImageDrop>
    </div>
  );
}

type ListProps<T> = {
  items: T[];
  onChange: Update<T[]>;
  /** Left out when rows are created another way, such as by uploading. */
  make?: () => T;
  addLabel?: string;
  addFirst?: boolean;
  /** Foldable rows show this; rows without a title are always open. */
  title?: (item: T, index: number) => ReactNode;
  children: (item: T, patch: Patch<T>) => ReactNode;
};

/** Add, remove and reorder rows, by dragging the handle or with the arrows. */
export function List<T extends { id: string }>({
  items,
  onChange,
  make,
  addLabel,
  addFirst,
  title,
  children,
}: ListProps<T>) {
  const [open, setOpen] = useState<string | null>(null);
  const [dragged, setDragged] = useState<string | null>(null);
  const rows = useRef<HTMLUListElement>(null);

  const move = (id: string, to: number) =>
    onChange((latest) => {
      const from = latest.findIndex((item) => item.id === id);
      if (from < 0 || to < 0 || to >= latest.length || from === to) return latest;
      const next = [...latest];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });

  const onDragOver = (event: DragEvent<HTMLLIElement>, index: number) => {
    if (!dragged) return;
    event.preventDefault();
    const from = items.findIndex((item) => item.id === dragged);
    const box = event.currentTarget.getBoundingClientRect();
    const middle = box.top + box.height / 2;
    // Swap only past the midpoint, or rows of different heights flicker.
    if (from < index ? event.clientY > middle : event.clientY < middle) move(dragged, index);
  };

  const add = () => {
    if (!make) return;
    const item = make();
    onChange((latest) => (addFirst ? [item, ...latest] : [...latest, item]));
    setOpen(item.id);
    requestAnimationFrame(() => {
      const row = addFirst ? rows.current?.firstElementChild : rows.current?.lastElementChild;
      row?.querySelector<HTMLElement>(".bd-row-body :is(input, textarea)")?.focus();
    });
  };

  const button = make ? (
    <button type="button" className="bd-button" onClick={add}>
      + {addLabel}
    </button>
  ) : null;

  return (
    <div className="bd-list">
      {addFirst ? button : null}
      <ul ref={rows}>
        {items.map((item, index) => {
          const expanded = !title || open === item.id;
          return (
            <li
              key={item.id}
              data-dragged={dragged === item.id}
              onDragOver={(event) => onDragOver(event, index)}
              onDrop={(event) => {
                if (dragged) event.preventDefault();
              }}
            >
              <div className="bd-row-head">
                <span
                  className="bd-handle"
                  draggable
                  title="Kéo để sắp xếp"
                  aria-hidden="true"
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", "");
                    const row = event.currentTarget.closest("li");
                    if (row) event.dataTransfer.setDragImage(row, 16, 16);
                    setDragged(item.id);
                  }}
                  onDragEnd={() => setDragged(null)}
                >
                  ⠿
                </span>
                {title ? (
                  <button
                    type="button"
                    className="bd-row-title"
                    aria-expanded={expanded}
                    onClick={() => setOpen(expanded ? null : item.id)}
                  >
                    {title(item, index)}
                  </button>
                ) : (
                  <span className="bd-row-title">{index + 1}</span>
                )}
                <button
                  type="button"
                  className="bd-icon"
                  aria-label="Đưa lên"
                  disabled={index === 0}
                  onClick={() => move(item.id, index - 1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="bd-icon"
                  aria-label="Đưa xuống"
                  disabled={index === items.length - 1}
                  onClick={() => move(item.id, index + 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="bd-icon"
                  aria-label="Xoá"
                  onClick={() => {
                    if (!title || window.confirm("Xoá mục này?")) {
                      onChange((latest) => latest.filter((other) => other.id !== item.id));
                    }
                  }}
                >
                  ✕
                </button>
              </div>
              {expanded ? (
                <div className="bd-row-body">
                  {children(item, (change) =>
                    onChange((latest) =>
                      latest.map((other) =>
                        other.id === item.id
                          ? { ...other, ...(typeof change === "function" ? change(other) : change) }
                          : other,
                      ),
                    ),
                  )}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      {addFirst ? null : button}
    </div>
  );
}
