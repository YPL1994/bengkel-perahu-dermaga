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
];

function roundDiffs(round) {
  // Deterministic rotation: each round hides a different 7 of 10.
  const out = [];
  for (let i = 0; i < 7; i++) out.push(DIFFS[(round * 3 + i) % DIFFS.length]);
  // Round 3 is harder: tighter hit rings (sign board included, still readable).
  if (round === 2) return out.map((d) => ({ ...d, r: Math.round(d.r * 0.78) }));
  return out;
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
