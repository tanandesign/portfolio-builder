import { recommendations, type RelatedOptions } from "@/lib/related";
import type { Content, SiteProject } from "@/lib/site";
export function RelatedSettings({
  site,
  project,
  options = {},
  change,
}: {
  site: Content;
  project: SiteProject;
  options?: RelatedOptions;
  change: (r: RelatedOptions) => void;
}) {
  const all = recommendations(site, project);
  const ids = options.ids;
  const selected = recommendations(site, project, ids).map((x) => x.p.id);
  function set(ids?: string[]) {
    change({ ...options, ids });
  }
  function move(i: number, delta: number) {
    const order = selected.slice();
    order.splice(i + delta, 0, ...order.splice(i, 1));
    set(order);
  }
  return (
    <>
      <label className="bd-field">
        Gợi ý dự án
        <select
          value={ids ? "manual" : "auto"}
          onChange={(e) =>
            set(e.target.value === "auto" ? undefined : all.map((x) => x.p.id))
          }
        >
          <option value="auto">
            Tự động · Campaign, danh mục, thương hiệu
          </option>
          <option value="manual">Thủ công</option>
        </select>
      </label>
      {ids && (
        <div>
          {[
            ...selected,
            ...all.map((x) => x.p.id).filter((id) => !selected.includes(id)),
          ].map((id, i) => {
            const active = selected.includes(id);
            return (
              <div className="sm-row" key={id}>
                <label style={{ flex: 1 }}>
                  <input
                    type="checkbox"
                    style={{ width: "auto" }}
                    checked={active}
                    onChange={() =>
                      set(
                        active
                          ? selected.filter((x) => x !== id)
                          : [...selected, id],
                      )
                    }
                  />{" "}
                  {all.find((x) => x.p.id === id)?.p.title}
                </label>
                {active && (
                  <>
                    <button
                      aria-label="Đưa lên"
                      disabled={!i}
                      onClick={() => move(i, -1)}
                    >
                      ↑
                    </button>
                    <button
                      aria-label="Đưa xuống"
                      disabled={i === selected.length - 1}
                      onClick={() => move(i, 1)}
                    >
                      ↓
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
      {!selected.length && (
        <small>Không có dự án phù hợp. Carousel sẽ được ẩn.</small>
      )}
      <label className="bd-field">
        Chiều rộng thẻ · {options.size ?? 100}% kích thước mặc định
        <input
          type="range"
          min="60"
          max="140"
          value={options.size ?? 100}
          onChange={(e) => change({ ...options, size: +e.target.value })}
        />
      </label>
      <label className="bd-field">
        Tỷ lệ ảnh
        <select
          value={options.ratio ?? 4 / 3}
          onChange={(e) => change({ ...options, ratio: +e.target.value })}
        >
          {[
            [1, "1:1"],
            [0.8, "4:5"],
            [4 / 3, "4:3"],
            [16 / 9, "16:9"],
            [1.5, "3:2"],
          ].map(([n, label]) => (
            <option key={label} value={n}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="bd-field">
        Khoảng cách giữa thẻ · {options.space ?? 20}px
        <input
          type="range"
          min="0"
          max="96"
          value={options.space ?? 20}
          onChange={(e) => change({ ...options, space: +e.target.value })}
        />
      </label>
    </>
  );
}
