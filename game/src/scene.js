// Bengkel Perahu Kayu di Dermaga — procedural scene painter.
// One scene function draws both panels; the right panel applies the
// round's difference set, so every difference is a real scene change.
"use strict";

const PALETTES = [
  { name: "Pagi di Dermaga", skyTop: "#7ec8e3", skyBot: "#fdf3d8", sun: "#ffd94d", sunY: 92,
    sea: "#2e8fb8", seaDeep: "#1b6a94", hill: "#5b9e7a", roof: "#b5522e", wall: "#e8d3ac",
    wood: "#8a5a33", woodDark: "#5f3c20", hull: "#c0392b", sail: "#fff7e6", accent: "#e67e22" },
  { name: "Senja Emas", skyTop: "#5b4a8a", skyBot: "#ffb36b", sun: "#ff8c42", sunY: 210,
    sea: "#3a6ea8", seaDeep: "#274b78", hill: "#4a5d7a", roof: "#8a3b2e", wall: "#e0c39a",
    wood: "#7a4e2c", woodDark: "#52331b", hull: "#2471a3", sail: "#ffe9c9", accent: "#f39c12" },
  { name: "Malam Lampion", skyTop: "#101d3a", skyBot: "#2c4a73", sun: "#f5f0dc", sunY: 78,
    sea: "#1d4e6e", seaDeep: "#123550", hill: "#233d33", roof: "#6e3428", wall: "#c9b18c",
    wood: "#6e4a2a", woodDark: "#472c16", hull: "#1e8449", sail: "#e8e3d0", accent: "#f1c40f" },
  { name: "Fajar Berkabut", skyTop: "#9db8c4", skyBot: "#f7e8c9", sun: "#ffdf8a", sunY: 120,
    sea: "#4a90a8", seaDeep: "#2c6478", hill: "#6a9a86", roof: "#a85a34", wall: "#ecdcba",
    wood: "#8a5a33", woodDark: "#5f3c20", hull: "#7d3c98", sail: "#fdf6e3", accent: "#e67e22" },
  { name: "Badai Sore", skyTop: "#3d4a63", skyBot: "#c97b4a", sun: "#ffb36b", sunY: 190,
    sea: "#2c5a7c", seaDeep: "#1a3c56", hill: "#3a4a52", roof: "#7c3524", wall: "#d9bd94",
    wood: "#6e4a2a", woodDark: "#472c16", hull: "#b03a2e", sail: "#f5e6c8", accent: "#f39c12" },
  { name: "Pasar Malam Dermaga", skyTop: "#1a1440", skyBot: "#5b2a6e", sun: "#f5f0dc", sunY: 66,
    sea: "#1d3a6e", seaDeep: "#12244a", hill: "#1e2e3a", roof: "#8a3b2e", wall: "#e0c39a",
    wood: "#7a4e2c", woodDark: "#52331b", hull: "#148f77", sail: "#ffe9c9", accent: "#ff5a76" },
];

// Difference catalogue: id -> how the right panel differs.
const DIFFS = [
  { id: "flag",     x: 300, y: 154, r: 34, label: "Bendera di tiang perahu" },
  { id: "lantern",  x: 468, y: 196, r: 32, label: "Lampion gantung bengkel" },
  { id: "barrel",   x: 96,  y: 428, r: 36, label: "Tong kayu di dermaga" },
  { id: "cat",      x: 520, y: 412, r: 34, label: "Kucing di atas peti" },
  { id: "window",   x: 168, y: 268, r: 32, label: "Jendela bengkel menyala" },
  { id: "gull",     x: 428, y: 84,  r: 34, label: "Burung camar di langit" },
  { id: "buoy",     x: 540, y: 512, r: 34, label: "Pelampung merah di air" },
  { id: "oar",      x: 238, y: 470, r: 36, label: "Dayung bersandar" },
  { id: "sign",     x: 330, y: 236, r: 34, label: "Papan nama bengkel" },
  { id: "rope",     x: 420, y: 470, r: 34, label: "Gulungan tali tambat" },
  { id: "kite",   x: 196, y: 58,  r: 36, label: "Layang-layang merah" },
  { id: "anchor", x: 96,  y: 292, r: 34, label: "Jangkar di dinding bengkel" },
  { id: "net",    x: 436, y: 306, r: 36, label: "Jaring ikan tergantung" },
  { id: "crab",   x: 150, y: 516, r: 34, label: "Kepiting merah di air" },
  { id: "star",   x: 330, y: 524, r: 32, label: "Bintang laut oranye" },
  { id: "bottle", x: 472, y: 522, r: 32, label: "Botol pesan terapung" },
  { id: "fish",   x: 176, y: 382, r: 36, label: "Ikan melompat" },
  { id: "ring",   x: 356, y: 512, r: 34, label: "Ban pelampung dermaga" },
];
const ROUND_COUNTS = [7, 7, 8, 8, 9, 10]; // 49 perbedaan total

function roundDiffs(round) {
  // Deterministic rotation over 18 kinds; counts escalate 7..10 (49 total).
  const n = ROUND_COUNTS[round];
  const out = [];
  for (let i = 0; i < n; i++) out.push(DIFFS[(round * 5 + i * 2) % DIFFS.length]);
  const uniq = [...new Map(out.map((d) => [d.id, d])).values()];
  for (let k = 0; uniq.length < n; k++) {
    const d = DIFFS[(round + k) % DIFFS.length];
    if (!uniq.find((u) => u.id === d.id)) uniq.push(d);
  }
  // Later rounds: tighter hit rings, still thumbnail-readable.
  if (round >= 4) return uniq.map((d) => ({ ...d, r: Math.round(d.r * 0.85) }));
  return uniq;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawScene(ctx, ox, oy, pal, diffIds, t) {
  const W = 600, H = 560;
  const has = (id) => diffIds.includes(id);
  ctx.save();
  ctx.beginPath(); ctx.rect(ox, oy, W, H); ctx.clip();
  ctx.translate(ox, oy);

  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, pal.skyTop); sky.addColorStop(1, pal.skyBot);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // Sun / moon with glow
  const glow = ctx.createRadialGradient(96, pal.sunY, 6, 96, pal.sunY, 90);
  glow.addColorStop(0, pal.sun); glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, 220, 260);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(96, pal.sunY, 30, 0, Math.PI * 2); ctx.fill();
  // Clouds
  ctx.fillStyle = "rgba(255,255,255,.82)";
  for (const [cx, cy, s] of [[210, 66, 1], [470, 48, .8], [360, 110, .62]]) {
    for (const [dx, dy, r] of [[0, 0, 26], [30, 4, 20], [-30, 6, 18], [8, -12, 20]]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Distant hills + lighthouse silhouette
  ctx.fillStyle = pal.hill;
  ctx.beginPath(); ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(140, 252, 300, 322);
  ctx.quadraticCurveTo(450, 258, 600, 330);
  ctx.lineTo(600, 360); ctx.lineTo(0, 360); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f4f1e6"; ctx.fillRect(548, 252, 20, 66);
  ctx.fillStyle = "#c0392b"; ctx.fillRect(548, 268, 20, 12); ctx.fillRect(548, 292, 20, 12);
  ctx.fillStyle = "#333"; ctx.beginPath();
  ctx.moveTo(544, 252); ctx.lineTo(572, 252); ctx.lineTo(558, 234); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffe98a"; ctx.fillRect(553, 240, 10, 10);

  // Bunting flags across the sky + distant boats (density, both panels)
  ctx.strokeStyle = "rgba(60,40,20,.55)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 26); ctx.quadraticCurveTo(300, 74, 600, 20); ctx.stroke();
  const bunt = ["#e74c3c", "#f39c12", "#27ae60", "#2471a3", "#ff5a76"];
  for (let i = 0; i < 14; i++) {
    const bx = 18 + i * 42, by = 30 + Math.sin(i / 13 * Math.PI) * 26;
    ctx.fillStyle = bunt[i % 5];
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 20, by + 2); ctx.lineTo(bx + 10, by + 24); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "rgba(30,50,70,.55)";
  for (const [bx, by, bs] of [[452, 330, 1], [70, 338, .7]]) {
    ctx.beginPath(); ctx.moveTo(bx - 34 * bs, by); ctx.lineTo(bx + 34 * bs, by);
    ctx.lineTo(bx + 22 * bs, by + 12 * bs); ctx.lineTo(bx - 22 * bs, by + 12 * bs); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx, by - 44 * bs); ctx.lineTo(bx, by); ctx.lineTo(bx + 26 * bs, by); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (const [gx, gy] of [[300, 52], [336, 66], [268, 74]]) {
    ctx.beginPath(); ctx.moveTo(gx - 12, gy); ctx.quadraticCurveTo(gx - 4, gy - 8, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 8, gx + 12, gy); ctx.stroke();
  }
  // Sea
  const sea = ctx.createLinearGradient(0, 336, 0, H);
  sea.addColorStop(0, pal.sea); sea.addColorStop(1, pal.seaDeep);
  ctx.fillStyle = sea; ctx.fillRect(0, 336, W, H - 336);
  ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const wx = (i * 67 + (i % 5) * 23) % 590, wy = 352 + (i * 29) % 190;
    ctx.beginPath(); ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 12, wy - 4, wx + 24, wy); ctx.stroke();
  }
  // Sun reflection
  ctx.fillStyle = "rgba(255,220,120,.35)";
  for (let i = 0; i < 8; i++) ctx.fillRect(72 + (i % 3) * 10, 348 + i * 22, 44 - i * 3, 5);

  // Workshop building (left)
  ctx.fillStyle = pal.wall; ctx.fillRect(56, 208, 224, 150);
  ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 2;
  for (let y = 228; y < 358; y += 22) { ctx.beginPath(); ctx.moveTo(56, y); ctx.lineTo(280, y); ctx.stroke(); }
  ctx.fillStyle = pal.roof;
  ctx.beginPath(); ctx.moveTo(38, 212); ctx.lineTo(168, 140); ctx.lineTo(298, 212); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.25)";
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(58 + i * 36, 212 - Math.abs(i - 3) * -2);
    ctx.lineTo(168 + (i - 3) * 18, 146); ctx.stroke();
  }
  // Door + window (window difference: lit vs dark)
  ctx.fillStyle = pal.woodDark; rr(ctx, 216, 272, 46, 86, 6); ctx.fill();
  ctx.fillStyle = "#f1c40f"; ctx.beginPath(); ctx.arc(252, 318, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = has("window") ? "#3d4a5a" : "#ffe98a";
  rr(ctx, 140, 240, 56, 56, 5); ctx.fill();
  ctx.strokeStyle = pal.woodDark; ctx.lineWidth = 5; rr(ctx, 140, 240, 56, 56, 5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(168, 240); ctx.lineTo(168, 296);
  ctx.moveTo(140, 268); ctx.lineTo(196, 268); ctx.stroke();
  if (!has("window")) { // curtain silhouette
    ctx.fillStyle = "rgba(180,80,40,.75)";
    ctx.beginPath(); ctx.moveTo(143, 243); ctx.lineTo(165, 243); ctx.lineTo(158, 293); ctx.lineTo(143, 293); ctx.closePath(); ctx.fill();
  }
  // Sign board (difference: present vs absent)
  if (!has("sign")) {
    ctx.fillStyle = pal.wood; rr(ctx, 282, 216, 96, 40, 6); ctx.fill();
    ctx.strokeStyle = pal.woodDark; ctx.lineWidth = 3; rr(ctx, 282, 216, 96, 40, 6); ctx.stroke();
    ctx.fillStyle = "#fff7e6"; ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "center"; ctx.fillText("BENGKEL", 330, 234);
    ctx.font = "bold 14px Georgia, serif"; ctx.fillText("PERAHU", 330, 251);
  }
  // Hanging lantern (difference)
  ctx.strokeStyle = "#333"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(468, 150); ctx.lineTo(468, 176); ctx.stroke();
  if (!has("lantern")) {
    const lg = ctx.createRadialGradient(468, 196, 4, 468, 196, 52);
    lg.addColorStop(0, "rgba(255,214,110,.95)"); lg.addColorStop(1, "rgba(255,214,110,0)");
    ctx.fillStyle = lg; ctx.fillRect(410, 140, 116, 116);
    ctx.fillStyle = "#e74c3c"; rr(ctx, 450, 178, 36, 38, 12); ctx.fill();
    ctx.strokeStyle = "#922b21"; ctx.lineWidth = 2;
    for (const dx of [-10, 0, 10]) { ctx.beginPath(); ctx.moveTo(468 + dx, 180); ctx.lineTo(468 + dx, 214); ctx.stroke(); }
    ctx.fillStyle = "#f1c40f"; ctx.fillRect(458, 172, 20, 7); ctx.fillRect(458, 215, 20, 7);
  }

  // Dock planks
  ctx.fillStyle = pal.wood; ctx.fillRect(0, 446, W, 34);
  ctx.fillStyle = pal.woodDark;
  for (let x = 0; x < W; x += 48) ctx.fillRect(x, 446, 3, 34);
  ctx.fillRect(0, 446, W, 5);
  for (const px of [40, 200, 380, 540]) { ctx.fillStyle = pal.woodDark; ctx.fillRect(px, 478, 16, 62); }

  // Boat hull on supports (centre)
  ctx.save(); ctx.translate(330, 392);
  ctx.fillStyle = pal.woodDark;
  ctx.fillRect(-86, 44, 14, 26); ctx.fillRect(66, 44, 14, 26);
  ctx.fillStyle = pal.hull;
  ctx.beginPath();
  ctx.moveTo(-128, -6); ctx.quadraticCurveTo(-96, 52, -30, 56);
  ctx.lineTo(78, 56); ctx.quadraticCurveTo(122, 40, 134, -14);
  ctx.lineTo(104, -2); ctx.lineTo(-96, -2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(-104, 8, 224, 9);
  ctx.fillStyle = pal.wood; ctx.fillRect(-100, -14, 208, 12);
  ctx.strokeStyle = "rgba(0,0,0,.2)"; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-96 + i * 46, 20); ctx.lineTo(-88 + i * 46, 50); ctx.stroke(); }
  // Mast + sail + flag (flag difference)
  ctx.strokeStyle = pal.woodDark; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-30, -12); ctx.lineTo(-30, -238); ctx.stroke();
  ctx.fillStyle = pal.sail;
  ctx.beginPath(); ctx.moveTo(-24, -232); ctx.quadraticCurveTo(52, -160, -24, -34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.15)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = pal.accent;
  ctx.beginPath(); ctx.moveTo(-36, -226); ctx.quadraticCurveTo(-84, -168, -36, -40); ctx.closePath(); ctx.fill();
  if (!has("flag")) {
    ctx.fillStyle = "#e74c3c";
    ctx.beginPath(); ctx.moveTo(-30, -238); ctx.lineTo(14, -228); ctx.lineTo(-30, -216); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-16, -227, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Barrel (difference)
  if (!has("barrel")) {
    ctx.fillStyle = pal.wood; rr(ctx, 72, 396, 48, 58, 10); ctx.fill();
    ctx.strokeStyle = pal.woodDark; ctx.lineWidth = 3;
    for (const yy of [408, 426, 444]) { ctx.beginPath(); ctx.moveTo(72, yy); ctx.lineTo(120, yy); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(88, 398); ctx.lineTo(88, 452); ctx.moveTo(104, 398); ctx.lineTo(104, 452); ctx.stroke();
  }
  // Crates + cat (difference)
  ctx.fillStyle = "#b07a45"; rr(ctx, 492, 420, 56, 34, 4); ctx.fill();
  ctx.strokeStyle = pal.woodDark; ctx.lineWidth = 3; rr(ctx, 492, 420, 56, 34, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(492, 420); ctx.lineTo(548, 454); ctx.moveTo(548, 420); ctx.lineTo(492, 454); ctx.stroke();
  if (!has("cat")) {
    ctx.fillStyle = "#2e2e38";
    ctx.beginPath(); ctx.ellipse(520, 414, 24, 13, 0, 0, Math.PI * 2); ctx.fill(); // body
    ctx.beginPath(); ctx.arc(540, 402, 12, 0, Math.PI * 2); ctx.fill(); // head
    ctx.beginPath(); ctx.moveTo(531, 394); ctx.lineTo(533, 382); ctx.lineTo(540, 392);
    ctx.moveTo(543, 392); ctx.lineTo(550, 382); ctx.lineTo(551, 395); ctx.closePath(); ctx.fill(); // ears
    ctx.strokeStyle = "#2e2e38"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(498, 416); ctx.quadraticCurveTo(478, 404, 484, 386); ctx.stroke(); // tail
    ctx.fillStyle = "#ffd94d";
    ctx.beginPath(); ctx.arc(536, 401, 2.2, 0, Math.PI * 2); ctx.arc(545, 401, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  // Oar leaning (difference)
  if (!has("oar")) {
    ctx.save(); ctx.translate(238, 470); ctx.rotate(0.5);
    ctx.fillStyle = pal.wood; ctx.fillRect(-4, -96, 8, 96);
    ctx.beginPath(); ctx.ellipse(0, 14, 13, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Rope coil (difference)
  if (!has("rope")) {
    ctx.strokeStyle = "#d9b878"; ctx.lineWidth = 7;
    for (const r of [24, 16, 8]) { ctx.beginPath(); ctx.arc(420, 468, r, 0, Math.PI * 2); ctx.stroke(); }
  }
  // Buoy (difference)
  if (!has("buoy")) {
    ctx.fillStyle = "#e74c3c";
    ctx.beginPath(); ctx.arc(540, 516, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillRect(521, 508, 38, 13);
    ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(540, 540, 34, 7, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Seagull (difference)
  if (!has("gull")) {
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(398, 92); ctx.quadraticCurveTo(416, 72, 430, 86);
    ctx.quadraticCurveTo(444, 72, 460, 90); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(430, 88, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f39c12"; ctx.beginPath();
    ctx.moveTo(441, 87); ctx.lineTo(452, 90); ctx.lineTo(441, 93); ctx.closePath(); ctx.fill();
  }
  // Kite (difference)
  if (!has("kite")) {
    ctx.strokeStyle = "rgba(60,40,20,.6)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(196, 84); ctx.quadraticCurveTo(230, 130, 262, 200); ctx.stroke();
    ctx.fillStyle = "#e74c3c";
    ctx.beginPath(); ctx.moveTo(196, 22); ctx.lineTo(228, 58); ctx.lineTo(196, 94); ctx.lineTo(164, 58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f39c12";
    ctx.beginPath(); ctx.moveTo(196, 22); ctx.lineTo(228, 58); ctx.lineTo(196, 58); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#922b21"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(164, 58); ctx.lineTo(228, 58); ctx.moveTo(196, 22); ctx.lineTo(196, 94); ctx.stroke();
  }
  // Anchor on workshop wall (difference)
  if (!has("anchor")) {
    ctx.strokeStyle = "#34495e"; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(96, 262); ctx.lineTo(96, 322); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(72, 282); ctx.lineTo(120, 282); ctx.stroke();
    ctx.beginPath(); ctx.arc(96, 254, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(96, 306, 30, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = "#34495e";
    ctx.beginPath(); ctx.moveTo(62, 318); ctx.lineTo(78, 300); ctx.lineTo(84, 322); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(130, 318); ctx.lineTo(114, 300); ctx.lineTo(108, 322); ctx.closePath(); ctx.fill();
  }
  // Hanging fishing net (difference)
  if (!has("net")) {
    ctx.strokeStyle = "#7a4e2c"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(398, 272); ctx.lineTo(474, 272); ctx.stroke();
    ctx.strokeStyle = "rgba(240,230,200,.95)"; ctx.lineWidth = 2;
    for (let i = 0; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(402 + i * 12, 274); ctx.lineTo(410 + i * 10, 338); ctx.stroke(); }
    for (let j = 0; j <= 4; j++) { ctx.beginPath(); ctx.moveTo(402, 282 + j * 14); ctx.quadraticCurveTo(436, 292 + j * 14, 470, 282 + j * 14); ctx.stroke(); }
    ctx.fillStyle = "#e67e22";
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(408 + i * 15, 272, 5, 0, Math.PI * 2); ctx.fill(); }
  }
  // Jumping fish (difference)
  if (!has("fish")) {
    ctx.save(); ctx.translate(176, 382); ctx.rotate(-0.5);
    ctx.fillStyle = "#f39c12";
    ctx.beginPath(); ctx.ellipse(0, 0, 34, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-52, -18); ctx.lineTo(-52, 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(18, -4, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(19, -4, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#d35400"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(2, 0, 14, -1.1, 1.1); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(176, 410, 40, 8, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Crab (difference)
  if (!has("crab")) {
    ctx.fillStyle = "#e74c3c";
    ctx.beginPath(); ctx.ellipse(150, 518, 26, 16, 0, 0, Math.PI * 2); ctx.fill();
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.arc(150 + sx * 34, 500, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 5; ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(150 + sx * 20, 524 + i * 4); ctx.lineTo(150 + sx * (38 + i * 4), 534 + i * 6); ctx.stroke(); }
    }
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(141, 508, 6, 0, Math.PI * 2); ctx.arc(159, 508, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#222";
    ctx.beginPath(); ctx.arc(141, 508, 3, 0, Math.PI * 2); ctx.arc(159, 508, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Starfish (difference)
  if (!has("star")) {
    ctx.fillStyle = "#ff8c42"; ctx.strokeStyle = "#d35400"; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 13 : 30;
      const px = 330 + Math.cos(a) * r, py = 524 + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff";
    for (const [dx, dy] of [[0, 0], [-10, 6], [10, 6], [0, -14]]) { ctx.beginPath(); ctx.arc(330 + dx, 524 + dy, 3, 0, Math.PI * 2); ctx.fill(); }
  }
  // Message bottle (difference)
  if (!has("bottle")) {
    ctx.save(); ctx.translate(472, 522); ctx.rotate(0.35);
    ctx.fillStyle = "rgba(120,220,180,.9)"; rr(ctx, -30, -13, 52, 26, 10); ctx.fill();
    ctx.fillRect(20, -7, 18, 14);
    ctx.fillStyle = "#a0402a"; ctx.fillRect(36, -8, 8, 16);
    ctx.fillStyle = "#fdf3d8"; rr(ctx, -18, -8, 30, 16, 3); ctx.fill();
    ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-13, -2); ctx.lineTo(7, -2); ctx.moveTo(-13, 4); ctx.lineTo(3, 4); ctx.stroke();
    ctx.restore();
  }
  // Life ring on dock (difference)
  if (!has("ring")) {
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(356, 512, 27, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e74c3c";
    for (const a of [0.4, 1.97, 3.54, 5.11]) {
      ctx.beginPath(); ctx.arc(356 + Math.cos(a) * 20, 512 + Math.sin(a) * 20, 10, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = pal.seaDeep; ctx.beginPath(); ctx.arc(356, 512, 13, 0, Math.PI * 2); ctx.fill();
  }
  // Foreground details: buckets, tools, plants
  ctx.fillStyle = "#2471a3"; rr(ctx, 150, 420, 30, 34, 4); ctx.fill();
  ctx.fillStyle = "#aed6f1"; ctx.fillRect(150, 420, 30, 7);
  ctx.strokeStyle = "#7a4e2c"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(300, 452); ctx.lineTo(338, 420); ctx.stroke();
  ctx.fillStyle = "#95a5a6"; ctx.beginPath();
  ctx.moveTo(332, 412); ctx.lineTo(352, 424); ctx.lineTo(340, 434); ctx.lineTo(324, 422); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#1e8449";
  for (const [px, py] of [[36, 440], [574, 438], [292, 444]]) {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.ellipse(px + i * 7, py - 12 - Math.abs(i) * -3, 5, 16, i * 0.35, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#a0402a"; rr(ctx, px - 13, py - 2, 26, 18, 3); ctx.fill();
    ctx.fillStyle = "#1e8449";
  }
  ctx.restore();
}
