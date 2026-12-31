import { cleanLabels, type LabelOptions } from "@/lib/hero-labels";
import type { Content } from "@/lib/site";

export function HeroLabelPanel({ hero, device, setDevice, update, linked }: {
  linked: boolean;
  hero: Content["hero"];
  device: "desktop" | "mobile";
  setDevice: (device: "desktop" | "mobile") => void;
  update: (labels: ReturnType<typeof cleanLabels>) => void;
}) {
  const labels = cleanLabels(hero.labels);
  return <section className="card-layout hero-settings">
    <h3>Vị trí chữ & Light Sweep</h3>
    <div className="card-tools">
      <label>Thiết bị
        <select value={device} onChange={e => setDevice(e.target.value === "mobile" ? "mobile" : "desktop")}>
          <option value="desktop">Desktop</option>
          <option value="mobile">Mobile</option>
        </select>
      </label>
    </div>
    {(["kicker","scroll"] as const).map(key => {
      const v = labels[device][key];
      const edit = (change: Partial<LabelOptions>) => update({
        ...labels, [device]: { ...labels[device], [key]: { ...v, ...change } },
      });
      return <fieldset key={key}>
        <legend>{hero[key] || (key === "kicker" ? "Dòng giới thiệu" : "Gợi ý cuộn")}</legend>
        <label><input type="checkbox" disabled={linked} checked={v.custom}
          onChange={e => edit({custom:e.target.checked})}/> Tùy chỉnh vị trí</label>
        {v.custom && (["x","y"] as const).map(axis =>
          <label className="bd-grid-setting" key={axis}>
            {axis === "x" ? "Ngang · trái → phải" : "Dọc · trên → dưới"}
            <input type="range" min={0} max={100} disabled={linked} value={v[axis]} onChange={e=>edit({[axis]:+e.target.value})}/>
            <output>{v[axis]}%</output>
          </label>)}
        <div className="card-tools">
          <label>Light Sweep
            <select value={v.sweep} onChange={e=>edit({sweep:e.target.value as LabelOptions["sweep"]})}>
              <option value="off">Tắt</option>
              <option value="right">Trái → phải</option>
              <option value="left">Phải → trái</option>
            </select>
          </label>
          <button type="button" onClick={()=>edit(linked ? {sweep:"off", duration:3} : cleanLabels()[device][key])}>Đặt lại</button>
        </div>
        {v.sweep !== "off" && <label className="bd-grid-setting">Thời gian mỗi lượt
          <input type="range" min={1} max={10} step={0.5} value={v.duration}
            onChange={e=>edit({duration:+e.target.value})}/>
          <output>{v.duration}s</output>
        </label>}
      </fieldset>;
    })}
    <p>Đặt cùng giá trị Dọc để hai dòng ngang hàng. Hiệu ứng dừng khi tắt chuyển động.</p>
  </section>;
}
