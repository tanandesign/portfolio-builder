"use client";

import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  Alignment,
  Autoformat,
  BlockQuote,
  Bold,
  ClassicEditor,
  type EditorConfig,
  Essentials,
  FontBackgroundColor,
  FontColor,
  FontFamily,
  FontSize,
  Heading,
  HorizontalLine,
  Italic,
  Link,
  List,
  Paragraph,
  PasteFromOffice,
  RemoveFormat,
  Strikethrough,
  Subscript,
  Superscript,
  Underline,
} from "ckeditor5";
import translations from "ckeditor5/translations/vi.js";
import { useState } from "react";
import "ckeditor5/ckeditor5.css";
import "@/app/rich.css";
import type { FontChoice } from "@/lib/fonts";

const COLORS = [
  { color: "#ffffff", label: "Trắng", hasBorder: true },
  { color: "#a3a3a3", label: "Xám" },
  { color: "#111111", label: "Đen", hasBorder: true },
  { color: "#ff2a1a", label: "Đỏ" },
  { color: "#ff7a1a", label: "Cam" },
  { color: "#ffd21f", label: "Vàng" },
  { color: "#1fb563", label: "Xanh lá" },
  { color: "#22a7f0", label: "Xanh dương" },
  { color: "#7a5cff", label: "Tím" },
  { color: "#ff6fb1", label: "Hồng" },
];

/**
 * CKEditor for one text. What it returns is stored and shown as is, so anything
 * added to the toolbar must also be allowed by `rich` in site-store.ts.
 * It owns its text after mounting: give it a new key to load another one.
 */
export default function RichText({
  value,
  fonts,
  onChange,
}: {
  value: string;
  fonts: FontChoice[];
  onChange: (html: string) => void;
}) {
  const [start] = useState(value);
  const [config] = useState<EditorConfig>(() => ({
    licenseKey: "GPL",
    language: "vi",
    translations: [translations],
    plugins: [
      Alignment,
      Autoformat,
      BlockQuote,
      Bold,
      Essentials,
      FontBackgroundColor,
      FontColor,
      FontFamily,
      FontSize,
      Heading,
      HorizontalLine,
      Italic,
      Link,
      List,
      Paragraph,
      PasteFromOffice,
      RemoveFormat,
      Strikethrough,
      Subscript,
      Superscript,
      Underline,
    ],
    toolbar: {
      items: [
        ...["undo", "redo", "|", "heading", "fontFamily", "fontSize", "|"],
        ...["fontColor", "fontBackgroundColor", "|"],
        ...["bold", "italic", "underline", "strikethrough", "subscript", "superscript", "|"],
        ...["link", "bulletedList", "numberedList", "alignment", "blockQuote", "horizontalLine"],
        ...["|", "removeFormat"],
      ],
      shouldNotGroupWhenFull: true,
    },
    heading: {
      options: [
        { model: "paragraph", title: "Đoạn văn", class: "ck-heading_paragraph" },
        { model: "heading2", view: "h2", title: "Tiêu đề lớn", class: "ck-heading_heading2" },
        { model: "heading3", view: "h3", title: "Tiêu đề vừa", class: "ck-heading_heading3" },
        { model: "heading4", view: "h4", title: "Tiêu đề nhỏ", class: "ck-heading_heading4" },
      ],
    },
    fontFamily: {
      options: ["default", ...fonts.map(({ label, family }) => ({
        title: label,
        model: family,
        view: { name: "span", styles: { "font-family": family } },
      }))],
    },
    fontSize: { options: [12, 14, 16, 18, "default", 26, 32, 40, 56, 72], supportAllValues: true },
    fontColor: { colors: COLORS, columns: 5 },
    fontBackgroundColor: { colors: COLORS, columns: 5 },
    link: { addTargetToExternalLinks: true, defaultProtocol: "https://" },
  }));

  return (
    <CKEditor
      editor={ClassicEditor}
      config={config}
      data={start}
      onReady={(editor) => {
        editor.editing.view.change((writer) => {
          const root = editor.editing.view.document.getRoot();
          if (root) writer.addClass("rich", root);
        });
      }}
      onChange={(_event, editor) => onChange(editor.getData())}
    />
  );
}
