import { cleanBackground, type Background } from "@/lib/banner";

export function BannerPanel({ value, update, device, setDevice, light }: {
  value?: Background;
  update: (next: Background) => void;
  device: keyof Background;
  setDevice: (key: keyof Background) => void;
  light: boolean;
}) {
  const config = cleanBackground(value);
  const b = config[device];
  const change = (patch: Partial<typeof b>) =>
    update({ ...config, [device]: { ...b, ...patch } });
  return <section className="card-layout banner-settings">
    <h3>Kích thước ảnh & màu nền</h3>
    <div className="card-tools">
      <label>Thiết bị
        <select value={device} onChange={e => setDevice(e.target.value === "mobile" ? "mobile" : "desktop")}>
          <option value="desktop">Desktop</option>
          <option value="mobile">Mobile</option>
        </select>
      </label>
      <label>Hiển thị
        <select value={b.contain ? "contain" : "cover"} onChange={e => change({contain:e.target.value === "contain"})}>
          <option value="cover">Phủ kín</option>
          <option value="contain">Vừa ảnh</option>
        </select>
      </label>
    </div>
    <label className="bd-grid-setting">Kích thước ảnh nền
      <input type="range" min={10} max={250} value={b.scale} onChange={e => change({scale:+e.target.value})}/>
      <output>{b.scale}%</output>
    </label>
    <div className="card-tools">
      <label>Màu nền
        <input type="color" value={b.color || (light ? "#ececec" : "#000000")}
          onChange={e => change({color:e.target.value})}/>
      </label>
      <output>{b.color || "Theo giao diện"}</output>
      <button type="button" onClick={() => change({color:""})}>Theo giao diện</button>
    </div>
    <label><input type="checkbox" checked={b.screen} onChange={e => change({screen:e.target.checked})}/> Hòa nền đen (Screen)</label>
    <p>Bật để màu nền hiện qua vùng đen của ảnh hoặc GIF. Các vùng tối khác cũng sẽ sáng hơn.</p>
    <button type="button" className="bd-link" onClick={() => change(cleanBackground()[device])}>Đặt lại nền trên thiết bị này</button>
  </section>;
}
