// Shinobi Hollow, drawn for Susuki. New art: nothing is taken from the 2D game's sprites.
// x left to right, y back to front (the front is high y), z up.
var GLOW = [255, 204, 122], EMBER = [255, 138, 52], REDLAMP = [255, 112, 72];
function kit(w, h, n) {
  var S = makeSheet(w, h, n), K = { S: S, cx: (w - 1) / 2, cy: (h - 1) / 2 };
  K.set = function (x, y, z, c) { if (c) S.set(Math.round(z), Math.round(x), Math.round(y), c); };
  K.box = function (x0, y0, z0, x1, y1, z1, c) {
    c = fn(c);
    for (var z = Math.round(z0); z <= Math.round(z1); z++) for (var y = Math.round(y0); y <= Math.round(y1); y++) for (var x = Math.round(x0); x <= Math.round(x1); x++) { var k = c(x, y, z); if (k) S.set(z, x, y, k); }
  };
  // four walls 2 px thick round a dark floor; col(side, t, len, z): side 0 back, 1 right, 2 front, 3 left. null leaves an opening
  K.walls = function (cx, cy, hx, hy, z0, z1, col, solid) {
    var x0 = Math.round(cx - hx), x1 = Math.round(cx + hx), y0 = Math.round(cy - hy), y1 = Math.round(cy + hy);
    for (var z = z0; z <= z1; z++) for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      var dx = Math.min(x - x0, x1 - x), dy = Math.min(y - y0, y1 - y);
      if (Math.min(dx, dy) >= 2) { if (solid || z === z0) S.set(z, x, y, [38, 30, 32]); continue; }
      var side, t, len;
      if (dy <= dx) { side = y - y0 <= y1 - y ? 0 : 2; t = x - x0; len = x1 - x0 + 1; } else { side = x - x0 <= x1 - x ? 3 : 1; t = y - y0; len = y1 - y0 + 1; }
      var c = col(side, t, len, z); if (c) S.set(z, x, y, c);
    }
  };
  // a roof from half-size HX, HY at z0 to RX, RY at z0 + n. pow > 1 flares the eaves. up: the corners sweep upward
  K.roof = function (cx, cy, z0, n, HX, HY, RX, RY, pow, col, o) {
    o = o || {}; var up = o.up || 0;
    for (var k = 0; k <= n; k++) {
      var q = Math.pow(1 - k / n, pow), hx = RX + (HX - RX) * q, hy = RY + (HY - RY) * q;
      for (var y = Math.floor(cy - HY - 1); y <= cy + HY + 1; y++) for (var x = Math.floor(cx - HX - 1); x <= cx + HX + 1; x++) {
        var dx = Math.abs(x - cx), dy = Math.abs(y - cy); if (dx > HX || dy > HY) continue;
        var corner = (HX - dx) + (HY - dy), inside = dx <= hx && dy <= hy;
        if (up && k < up) { if (corner < (up - k) * 3) inside = false; }
        if (up && k >= up && k <= up + 3 && corner < 11 - (k - up) * 3 && Math.min(HX - dx, HY - dy) < 4) inside = true;
        if (!inside) continue;
        var front = (hy - dy) < (hx - dx), rib = front ? x - Math.round(cx) + 200 : y - Math.round(cy) + 200;
        var c = col(rib, k, k / n, front, x, y); if (c) S.set(z0 + k, x, y, c);
      }
    }
  };
  return K;
}
function tiles(base, trim) {
  return function (rib, k, t, front, x, y) {
    if (k === 0) return mul(base, 0.5);
    if (k === 1) return rib % 4 < 2 ? (trim || mul(base, 1.45)) : mul(base, 0.62);      // round end tiles along the eaves
    var c = mul(base, 0.84 + 0.34 * t);
    if (rib % 4 === 0) return mul(c, 1.24);
    if (rib % 4 === 2) return mul(c, 0.72);
    return (k + (rib >> 2)) % 4 === 0 ? mul(c, 0.86) : c;
  };
}
function thatch(base) {
  return function (rib, k, t, front, x, y) {
    if (k <= 3) { var e = hash(rib, k, 3) % 5 * 0.035; return mul(base, (k % 2 ? 0.62 : 0.5) + e); }
    var streak = hash(rib >> 1, (k + hash(rib >> 1, 1, 1) % 5) >> 2, front ? 2 : 5), c = mul(base, 0.78 + 0.26 * t + streak % 6 * 0.028);
    if (hash(x, y, k) < 7) c = mul(c, 0.8);
    if (hash(x >> 2, y >> 2, 8) < 10 && t < 0.55) c = mix(c, [104, 128, 62], 0.55);         // moss
    return c;
  };
}
var TIMBER = [92, 62, 44], DARKW = [62, 43, 36], PLASTER = [232, 220, 194], WOOD = [146, 104, 66], STONE = [128, 126, 132], GOLD = [232, 184, 76];
function shoji(t, w, z, z0, z1) {                                                        // a paper screen with a wooden grid
  if (z === z0 || z === z1 || t === 0 || t === w - 1) return TIMBER;
  return (t % 5 === 0 || (z - z0) % 5 === 0) ? [176, 122, 70] : GLOW;
}
function stones(t, z, side) {
  var row = Math.floor(z / 4), b = Math.floor((t + (row % 2) * 4 + hash(row, side, 1) % 3) / 8);
  if (z % 4 === 0 || (t + (row % 2) * 4 + hash(row, side, 1) % 3) % 8 === 0) return mul(STONE, 0.5);
  return mul(mix(STONE, [146, 134, 116], hash(b, row, side) % 4 * 0.2), 0.78 + hash(b, row, side + 5) % 6 * 0.06);
}
function buildHall(p) {
  var K = kit(128, 118, 116), S = K.S, cx = 63.5, cy = 54.5, z;
  for (z = 0; z <= 15; z++) (function (z) { var i = Math.floor(z / 3); K.walls(cx, cy, 55 - i, 45 - i, z, z, function (s, t) { return stones(t + i, z, s); }, true); })(z);
  K.box(cx - 50, cy - 40, 15, cx + 50, cy + 40, 15, function (x, y) { return mul([150, 140, 126], (x % 8 === 0 || y % 8 === 0) ? 0.8 : 1); });
  for (z = 0; z <= 15; z++) K.box(cx - 10, cy + 38, z, cx + 10, cy + 60 - z * 1.25, z, function (x) { return Math.abs(x - cx) > 8 ? mul(STONE, 0.72) : mul(STONE, z % 2 ? 1.16 : 0.92); });
  function floor(hx, hy, z0, z1, first) {
    K.walls(cx, cy, hx, hy, z0, z1, function (s, t, len, z) {
      var h = z - z0, H = z1 - z0, m = Math.abs(t - (len - 1) / 2);
      if (h >= H - 1) return mul(TIMBER, 0.8);
      if (first && s === 2 && m < 8 && h < 12) return m > 6 || h > 10 ? [150, 52, 44] : (m < 1 ? DARKW : [104, 66, 44]);
      if (first && s === 2 && m > 11 && m < 17 && h > 2) return Math.abs(m - 14) < 1.5 && h > 7 && h < 11 ? PLASTER : p.clan;
      if (h < (first ? 5 : 2)) return t % 3 === 0 ? mul(DARKW, 0.85) : DARKW;
      if (t % 11 === 0) return TIMBER;
      var u = t % 11; if (h > (first ? 6 : 3) && h < H - 2 && u >= 3 && u <= 8) return u === 3 || u === 8 ? TIMBER : (u % 2 ? GLOW : TIMBER);
      return mul(PLASTER, 0.92 + h / H * 0.08);
    }, true);
  }
  var T = tiles(p.roof, p.trim);
  floor(43, 33, 16, 33, true); K.roof(cx, cy, 34, 13, 53, 43, 34, 24, 1.5, T, { up: 2 });
  // the big front gable on the first roof
  for (z = 36; z <= 50; z++) { var w = (51 - z) * 1.35; K.box(cx - w, cy + 20, z, cx + w, cy + 40, z, function (x, y) { var e = w - Math.abs(x - cx); if (e < 3) return y > cy + 38 ? p.trim : mul(p.roof, 1.1); return y > cy + 37 ? null : y > cy + 35 ? (Math.abs(x - cx) < 2.5 && z < 42 ? GOLD : PLASTER) : mul(p.roof, 0.8); }); }
  floor(32, 22, 47, 60); K.roof(cx, cy, 61, 11, 42, 32, 23, 14, 1.5, T, { up: 2 });
  K.walls(cx, cy, 26, 17, 71, 71, function () { return [150, 52, 44]; }, true);
  K.walls(cx, cy, 26, 17, 74, 74, function () { return [176, 62, 50]; });
  [72, 73].forEach(function (z) { K.walls(cx, cy, 26, 17, z, z, function (s, t) { return t % 5 < 1 ? [150, 52, 44] : null; }); });
  floor(20, 12, 71, 83); K.roof(cx, cy, 84, 19, 32, 24, 15, 1.5, 1.35, T, { up: 2 });
  K.box(cx - 17, cy - 1.5, 103, cx + 17, cy + 1.5, 105, function (x, y, z) { return z === 105 ? mul(p.roof, 1.5) : mul(p.roof, 0.8); });
  [-1, 1].forEach(function (s) { for (z = 0; z < 9; z++) K.box(cx + s * (15 - (z > 5 ? (z - 5) * 1.2 : 0)) - 1.5, cy - 1.5, 106 + z, cx + s * (15 - (z > 5 ? (z - 5) * 1.2 : 0)) + 1.5, cy + 1.5, 106 + z, mul(GOLD, 0.8 + z * 0.04)); });
  S.emissive = [GLOW]; return S;
}
function buildMinka(p) {
  var K = kit(100, 84, 64), S = K.S, cx = 49.5, cy = 38.5;
  K.box(cx - 37, cy - 26, 0, cx + 37, cy + 26, 2, function (x, y, z) { return mul(STONE, 0.6 + z * 0.12); });
  K.box(cx - 36, cy + 20, 3, cx + 36, cy + 33, 4, function (x, y, z) { return mul(WOOD, y % 4 === 0 ? 0.76 : 1.02); });
  [-35, -18, 18, 35].forEach(function (d) { K.box(cx + d - 1, cy + 31, 0, cx + d + 1, cy + 33, 17, TIMBER); });
  K.walls(cx, cy, 33, 23, 3, 19, function (s, t, len, z) {
    var h = z - 3;
    if (t < 2 || t > len - 3 || h > 13) return TIMBER;
    if (s === 2) { if (t >= 6 && t < 32) return h < 13 ? shoji((t - 6) % 13, 13, h, 0, 12) : TIMBER; if (t >= 38 && t < 50) return h < 12 ? (t === 38 || t === 49 ? TIMBER : h > 8 ? (t % 4 === 0 ? mul(p.cloth, 0.7) : p.cloth) : [34, 27, 30]) : TIMBER; }
    if (s !== 2 && t > len / 2 - 6 && t < len / 2 + 6 && h > 4 && h < 11) return t % 3 ? GLOW : TIMBER;
    if (t % 13 === 0) return TIMBER;
    return h < 5 ? (t % 2 ? mul(WOOD, 0.62) : mul(WOOD, 0.72)) : mul(PLASTER, 0.88 + hash(t >> 1, h >> 1, s) % 4 * 0.025);
  }, true);
  K.roof(cx, cy + 2, 17, 32, 46, 37, 21, 2, 1.12, thatch(p.straw));
  K.box(cx - 23, cy, 48, cx + 23, cy + 4, 51, function (x, y, z) { return mul(p.straw, z === 51 ? 0.95 : 0.6); });
  for (var i = -20; i <= 20; i += 8) { K.box(cx + i - 1, cy - 2, 49, cx + i + 1, cy + 6, 50, DARKW); K.box(cx + i - 1, cy, 51, cx + i + 1, cy + 4, 53, TIMBER); }
  // firewood under the eaves
  for (var a = 0; a < 9; a++) for (var b = 0; b < 4; b++) K.box(cx - 40, cy - 16 + a * 3, b * 3, cx - 35, cy - 14 + a * 3, b * 3 + 2, function (x, y, z) { return x < cx - 39 ? [206, 160, 104] : mul(WOOD, 0.7); });
  S.emissive = [GLOW]; return S;
}
function buildSmithy(p) {
  var K = kit(100, 88, 72), S = K.S, cx = 49.5, cy = 36.5, z;
  K.box(cx - 36, cy - 26, 0, cx + 36, cy + 36, 0, function (x, y) { return mul([104, 92, 84], 0.86 + hash(x >> 2, y >> 2, 1) % 5 * 0.05); });
  K.walls(cx, cy, 34, 23, 1, 22, function (s, t, len, z) {
    if (t < 3 || t > len - 4 || z > 19) return DARKW;
    if (s === 2 && t > 22 && t < 62 && z < 18) return null;
    if (s === 2 && t > 7 && t < 19 && z > 7 && z < 15) return t % 3 ? EMBER : DARKW;
    return z % 5 === 0 ? mul(TIMBER, 0.62) : mul(TIMBER, 0.86 + hash(t >> 3, z >> 2, s) % 4 * 0.05);
  });
  K.box(cx - 4, cy - 14, 1, cx + 22, cy + 4, 9, function (x, y, z) { return z >= 8 ? (hash(x, y, z) < 78 ? EMBER : [255, 210, 110]) : z > 2 && z < 7 && y > cy + 2 && Math.abs(x - cx - 9) < 7 ? EMBER : stones(x, z, 2); });
  K.roof(cx, cy + 2, 21, 25, 43, 36, 38, 1.5, 1.2, tiles(p.roof, p.trim), { up: 1 });
  K.box(cx - 41, cy, 46, cx + 41, cy + 4, 48, function (x, y, z) { return mul(p.roof, z === 48 ? 1.5 : 0.8); });
  K.box(cx + 14, cy - 18, 24, cx + 26, cy - 7, 62, function (x, y, z) { return z > 59 ? mul(STONE, 0.5) : stones(x + y, z, 1); });
  K.box(cx + 17, cy - 15, 62, cx + 23, cy - 10, 63, EMBER);
  K.box(cx - 16, cy + 31, 0, cx - 9, cy + 37, 6, mul(WOOD, 0.8)); K.box(cx - 19, cy + 32, 7, cx - 6, cy + 36, 10, function (x, y, z) { return z === 10 ? [172, 178, 192] : [92, 96, 110]; });
  K.box(cx + 20, cy + 32, 0, cx + 21, cy + 34, 15, TIMBER); K.box(cx + 38, cy + 32, 0, cx + 39, cy + 34, 15, TIMBER); K.box(cx + 20, cy + 32, 12, cx + 39, cy + 34, 13, WOOD);
  for (z = 0; z < 4; z++) K.box(cx + 23 + z * 4, cy + 34, 2, cx + 24 + z * 4, cy + 35, 18, function (x, y, z) { return z > 14 ? [150, 52, 44] : z === 14 ? GOLD : [198, 206, 220]; });
  S.emissive = [EMBER, [255, 210, 110]]; return S;
}
function buildTea(p) {
  var K = kit(104, 96, 78), S = K.S, cx = 45.5, cy = 38.5, z;
  K.box(cx - 36, cy - 27, 0, cx + 36, cy + 30, 2, function (x, y, z) { return z === 2 ? mul(WOOD, y % 4 ? 0.9 : 0.7) : mul(STONE, 0.7); });
  K.walls(cx, cy, 32, 24, 3, 20, function (s, t, len, z) {
    var h = z - 3; if (t < 2 || t > len - 3 || h > 15) return TIMBER;
    if (s === 2 && t > 20 && t < 44) return h > 8 ? (t % 6 === 0 ? mul(p.cloth, 0.62) : (t % 6 === 3 && h === 12 ? PLASTER : p.cloth)) : [38, 29, 30];
    if (h > 3 && h < 13 && t % 10 > 1) return t % 2 ? GLOW : mul(TIMBER, 1.1);
    return mul(TIMBER, 0.86);
  }, true);
  K.roof(cx, cy, 21, 10, 43, 35, 28, 20, 1.4, tiles(p.roof, p.trim), { up: 2 });
  K.walls(cx, cy, 27, 19, 30, 44, function (s, t, len, z) {
    var h = z - 30; if (t < 2 || t > len - 3 || h > 12 || t % 13 === 0) return TIMBER;
    if (h < 3) return [150, 52, 44]; return h > 4 && h < 11 && t % 13 > 2 && t % 13 < 11 ? shoji(t % 13 - 3, 8, h, 5, 10) : PLASTER;
  }, true);
  K.roof(cx, cy, 45, 19, 38, 30, 20, 1.5, 1.35, tiles(p.roof, p.trim), { up: 2 });
  K.box(cx - 22, cy - 2, 64, cx + 22, cy + 2, 66, function (x, y, z) { return mul(p.roof, z === 66 ? 1.5 : 0.8); });
  [-30, -17, 17, 30].forEach(function (d) { for (z = 0; z < 8; z++) disc(S, 11 + z, cx + d, cy + 32, z === 0 || z === 7 ? 1.6 : 2.7, z === 0 || z === 7 ? DARKW : REDLAMP); });
  // red parasol and a bench on the right
  K.box(cx + 47, cy + 34, 0, cx + 48, cy + 35, 30, DARKW);
  for (z = 0; z < 7; z++) (function (z) { var r = 15 * (1 - z / 7.5); disc(S, 25 + z, cx + 47.5, cy + 34.5, r, function (x, y) { var a = Math.floor((Math.atan2(y - cy - 34.5, x - cx - 47.5) + 3.1416) / 0.5236); return z === 0 ? [214, 190, 150] : a % 2 ? [198, 58, 48] : [168, 44, 42]; }); })(z);
  K.box(cx + 38, cy + 40, 4, cx + 56, cy + 46, 5, function (x, y, z) { return [188, 52, 46]; }); [40, 54].forEach(function (d) { K.box(cx + d, cy + 41, 0, cx + d + 1, cy + 45, 3, DARKW); });
  S.emissive = [GLOW, REDLAMP]; return S;
}
function buildKura(p) {
  var K = kit(84, 76, 66), S = K.S, cx = 41.5, cy = 33.5, z;
  K.box(cx - 30, cy - 24, 0, cx + 30, cy + 24, 3, function (x, y, z) { return stones(x + y, z + 1, 1); });
  K.walls(cx, cy, 27, 21, 4, 31, function (s, t, len, z) {
    var h = z - 4, m = Math.abs(t - (len - 1) / 2);
    if (s === 2 && m < 8 && h < 17) return m > 5 || h > 14 ? [54, 52, 62] : m < 1 ? GOLD : [86, 60, 46];
    if (h < 11) return ((t + h) % 7 === 0 || (t - h + 70) % 7 === 0) ? [238, 234, 222] : [62, 64, 78];          // namako lattice
    if (h === 11) return [238, 234, 222];
    if (m < 4 && h > 19 && h < 25) return m > 2 ? [54, 52, 62] : GLOW;
    return mul([240, 234, 220], 0.93 + hash(t >> 2, h >> 2, s) % 3 * 0.025);
  }, true);
  K.roof(cx, cy, 31, 21, 34, 29, 31, 1.5, 1.18, tiles(p.roof, p.trim), { up: 1 });
  K.box(cx - 34, cy - 2, 52, cx + 34, cy + 2, 54, function (x, y, z) { return mul(p.roof, z === 54 ? 1.55 : 0.8); });
  [[-22, 30], [-13, 31], [-18, 37]].forEach(function (b, i) { for (z = 0; z < 10; z++) disc(S, z, cx + b[0], cy + b[1], 4.2, z === 2 || z === 7 ? [92, 62, 40] : z === 9 ? [224, 190, 134] : (function (z) { return function (x, y) { return Math.abs(x - cx - b[0]) < 2 && z > 3 && z < 7 ? [188, 52, 46] : [206, 170, 116]; }; })(z)); });
  S.emissive = [GLOW]; return S;
}
function buildTower(p) {
  var K = kit(48, 48, 96), S = K.S, c = 23.5, z;
  for (z = 0; z < 56; z++) { var r = 17 - z * 0.12; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (d) { K.box(c + d[0] * r - 1, c + d[1] * r - 1, z, c + d[0] * r + 1, c + d[1] * r + 1, z, mul(WOOD, 0.66 + z * 0.005)); });
    var u = (z % 18) / 18 * 2 - 1; if (z < 54) [-1, 1].forEach(function (s) { K.box(c + u * r, c + s * r, z, c + u * r + 1, c + s * r + 0.6, z, TIMBER); K.box(c + s * r, c - u * r, z, c + s * r + 0.6, c - u * r + 1, z, TIMBER); }); 
    if (z % 18 === 0 && z) K.walls(c, c, r, r, z, z, function () { return mul(WOOD, 0.8); }), K.box(c - r + 3, c - r + 3, z, c + r - 3, c + r - 3, z, function () { return null; }); }
  K.box(c - 16, c - 16, 55, c + 16, c + 16, 57, function (x, y, z) { return mul(WOOD, x % 4 === 0 ? 0.72 : 1); });
  for (z = 58; z < 66; z++) K.walls(c, c, 16, 16, z, z, function (s, t) { return z > 63 ? [150, 52, 44] : t % 5 < 2 ? TIMBER : z < 61 ? mul(WOOD, 0.8) : null; });
  for (z = 58; z < 77; z++) [[-13, -13], [13, -13], [-13, 13], [13, 13]].forEach(function (d) { K.box(c + d[0] - 1, c + d[1] - 1, z, c + d[0] + 1, c + d[1] + 1, z, TIMBER); });
  for (z = 0; z < 6; z++) disc(S, 68 + z, c, c, 2.6, GLOW);
  K.roof(c, c, 76, 15, 22, 22, 2, 2, 1.3, tiles(p.roof, p.trim), { up: 2 }); K.box(c - 1, c - 1, 91, c + 1, c + 1, 94, GOLD);
  for (z = 2; z < 56; z++) { K.set(c - 4, c + 18 - z * 0.12, z, DARKW); K.set(c - 3, c + 18 - z * 0.12, z, DARKW); K.set(c + 3, c + 18 - z * 0.12, z, DARKW); K.set(c + 4, c + 18 - z * 0.12, z, DARKW); if (z % 4 === 0) K.box(c - 3, c + 18 - z * 0.12, z, c + 3, c + 18 - z * 0.12, z, WOOD); }
  S.emissive = [GLOW]; return S;
}
function buildSakura(p) {
  var S = makeSheet(80, 80, 76), z, B = [98, 68, 66];
  function tx(z) { return 39.5 + 5 * Math.sin(z / 13); } function ty(z) { return 39.5 + 3 * Math.cos(z / 17); }
  for (z = 0; z < 48; z++) disc(S, z, tx(z), ty(z), z < 3 ? 6.2 - z : 4.2 - z * 0.045, (z % 5 < 2) ? mul(B, 0.72) : mul(B, 0.95));
  var P = [[40, 40, 57, 20, 13], [22, 33, 43, 15, 9], [58, 34, 46, 15, 9], [30, 56, 45, 14, 9], [53, 55, 41, 14, 8], [40, 20, 49, 14, 9], [27, 22, 53, 10, 7], [56, 45, 57, 11, 8]];
  P.forEach(function (q, n) {
    var zb = q[2] - 14; for (var s = 0; s <= 1; s += 0.03) { var zz = Math.round(zb + s * 10), bx = tx(zb) + (q[0] - tx(zb)) * s, by = ty(zb) + (q[1] - ty(zb)) * s; S.rect(zz, Math.round(bx) - 1, Math.round(by) - 1, Math.round(bx) + 1, Math.round(by) + 1, mul(B, 0.9)); }
    for (var z = Math.ceil(q[2] - q[4]); z <= q[2] + q[4]; z++) (function (z) {
      var dz = (z - q[2]) / q[4];
      part(S, z, q[0] - q[3] - 2, q[1] - q[3] - 2, q[0] + q[3] + 2, q[1] + q[3] + 2, function (x, y) {
        var dx = (x - q[0]) / q[3], dy = (y - q[1]) / q[3], th = Math.atan2(dy, dx), l = 1 + 0.10 * Math.sin(5 * th + n) + 0.06 * Math.sin(9 * th + z * 0.6);
        return dx * dx + dy * dy + dz * dz <= l * l && hash(x, y, z) > 5;
      }, function (x, y) { var h = hash(x >> 1, y >> 1, z >> 2); return h < 20 ? mix(p.a, p.hi, 0.7) : h > 84 ? mix(p.a, p.lo, 0.7) : mul(p.a, 0.97 + dz * 0.06); },
        function (x, y) { var h = hash(x >> 1, y >> 1, z >> 2); return dz < -0.3 ? (h < 50 ? mul(p.lo, 0.8) : p.lo) : dz > 0.35 ? (h < 55 ? p.hi : p.a) : h < 22 ? p.hi : h > 78 ? p.lo : p.a; });
    })(z);
  });
  for (z = 0; z < 210; z++) { var a = hash(z, 1, 4) / 100 * 6.283, r = 7 + Math.sqrt(hash(z, 2, 9) / 100) * 30; S.set(0, Math.round(39.5 + Math.cos(a) * r), Math.round(39.5 + Math.sin(a) * r), z % 3 ? p.a : p.hi); }
  return S;
}
function buildBamboo(p) {
  var S = makeSheet(44, 44, 84), n, z;
  for (n = 0; n < 13; n++) { var bx = 11 + hash(n, 1, 1) % 22, by = 11 + hash(n, 2, 2) % 22, top = 58 + hash(n, 3, 3) % 26, lx = (hash(n, 4, 4) - 50) / 9, ly = (hash(n, 5, 5) - 50) / 9;
    for (z = 0; z < top; z++) { var t = z / top, x = Math.round(bx + lx * t * t), y = Math.round(by + ly * t * t), c = z % 9 === 0 ? mul(p.hi, 1.15) : z % 9 === 8 ? mul(p.a, 0.6) : mul(p.a, 0.72 + 0.35 * t);
      S.rect(z, x, y, x + 1, y + 1, c);
      if (z > top * 0.38 && z % 3 === n % 3) for (var k = 0; k < 4; k++) { var a = hash(n, z, k) / 100 * 6.283, L = 3 + hash(z, n, k) % 5; for (var s = 1; s <= L; s++) S.set(Math.max(0, z - (s > 3 ? 1 : 0)), Math.round(x + Math.cos(a) * s), Math.round(y + Math.sin(a) * s), s === L ? p.hi : hash(k, z, n) < 40 ? p.lo : mul(p.a, 1.1)); }
    } }
  return S;
}
function buildBridge(p) {
  var K = kit(56, 124, 40), S = K.S, cx = 27.5, cy = 61.5, y;
  function top(y) { var d = (y - cy) / 60; return Math.max(1, Math.round(17 * (1 - d * d))); }
  for (y = 2; y <= 121; y++) { var h = top(y), i;
    for (i = -17; i <= 17; i++) { K.set(cx + i, y, h, mul(WOOD, y % 5 === 0 ? 0.62 : 0.96 + hash(y / 5 | 0, 1, 1) % 4 * 0.05)); K.set(cx + i, y, h - 1, mul(TIMBER, 0.7)); }
    [-1, 1].forEach(function (s) { K.box(cx + s * 18.5 - 1, y, Math.max(0, h - 4), cx + s * 18.5 + 1, y, h + 1, p.red); K.box(cx + s * 18.5 - 1, y, h + 9, cx + s * 18.5 + 1, y, h + 10, mul(p.red, 1.16)); K.box(cx + s * 18.5, y, h + 5, cx + s * 18.5, y, h + 5, mul(p.red, 0.86)); });
  }
  [3, 22, 42, 61, 81, 101, 120].forEach(function (y) { var h = top(y); [-1, 1].forEach(function (s) { K.box(cx + s * 18.5 - 1.6, y - 1, 0, cx + s * 18.5 + 1.6, y + 1, h + 12, mul(p.red, 0.8)); K.box(cx + s * 18.5 - 1.6, y - 1, h + 13, cx + s * 18.5 + 1.6, y + 1, h + 14, GOLD); K.set(cx + s * 18.5, y, h + 15, GOLD); }); });
  return S;
}
function buildPaddy(p) {
  var K = kit(112, 80, 13), S = K.S, x, y, z;
  K.box(1, 1, 0, 110, 78, 0, [94, 74, 52]);
  K.walls(55.5, 39.5, 54, 38, 0, 3, function (s, t, len, z) { return z === 3 ? (hash(t >> 1, s, 2) < 55 ? [112, 134, 62] : [134, 112, 72]) : mul([112, 86, 58], 0.75 + z * 0.08); });
  K.walls(55.5, 39.5, 52, 36, 0, 3, function (s, t, len, z) { return z === 3 ? (hash(t >> 1, s, 6) < 40 ? [124, 146, 68] : [146, 122, 80]) : [100, 78, 54]; });
  K.box(6, 6, 1, 105, 73, 1, function (x, y) { return hash(x >> 2, y, 3) < 9 ? [168, 208, 214] : hash(x >> 3, y >> 1, 5) < 30 ? [70, 122, 140] : [58, 104, 126]; });
  for (y = 11; y <= 70; y += 7) for (x = 11; x <= 102; x += 6) { var ox = hash(x, y, 1) % 2, H = 7 + hash(x, y, 2) % 4;
    for (z = 1; z < H; z++) { var t = z / H, c = z > H - 3 ? p.tip : mix(p.lo, p.a, t); [[0, 0], [1, 0], [-1, 1], [1, -1], [0, 1]].forEach(function (d, k) { if (k > 2 && z > H - 2) return; S.set(z, x + ox + d[0] + (k ? Math.round(d[0] * t) : 0), y + d[1] + (k ? Math.round(d[1] * t) : 0), k % 2 ? c : mul(c, 0.86)); }); } }
  return S;
}
function buildChochin() {
  var K = kit(20, 20, 46), S = K.S, c = 9.5, z;
  K.box(c - 2, c - 2, 0, c + 2, c + 2, 2, mul(STONE, 0.8)); K.box(c - 0.6, c - 0.6, 3, c + 0.6, c + 0.6, 42, TIMBER); K.box(c - 6, c - 0.6, 39, c + 6, c + 0.6, 40, DARKW);
  [-6, 6].forEach(function (d) { for (z = 0; z < 11; z++) disc(S, 27 + z, c + d, c, z === 0 || z === 10 ? 1.7 : z === 1 || z === 9 ? 2.6 : 3.3, z === 0 || z === 10 ? DARKW : z === 5 ? [255, 176, 96] : REDLAMP); });
  S.emissive = [REDLAMP, [255, 176, 96]]; return S;
}
function buildStall(p) {
  var K = kit(64, 52, 46), S = K.S, cx = 31.5, cy = 25.5, z;
  [[-24, -14], [24, -14], [-24, 14], [24, 14]].forEach(function (d) { K.box(cx + d[0] - 1, cy + d[1] - 1, 0, cx + d[0] + 1, cy + d[1] + 1, d[1] < 0 ? 34 : 27, TIMBER); });
  K.box(cx - 24, cy - 2, 0, cx + 24, cy + 13, 10, function (x, y, z) { return z === 10 ? WOOD : x % 8 === 0 ? mul(WOOD, 0.55) : mul(WOOD, 0.74); });
  var F = [[214, 74, 52], [236, 168, 62], [118, 160, 72], [222, 206, 170], [150, 84, 128]];
  for (var i = 0; i < 5; i++) { K.box(cx - 23 + i * 9.6, cy, 11, cx - 15 + i * 9.6, cy + 12, 12, mul(WOOD, 1.2)); (function (i) { K.box(cx - 22 + i * 9.6, cy + 1, 12, cx - 16 + i * 9.6, cy + 11, 14, function (x, y, z) { return z === 14 && (x + y) % 3 === 0 ? null : mul(F[i], 0.82 + hash(x, y, z) % 4 * 0.09); }); })(i); }
  for (z = 0; z <= 9; z++) K.box(cx - 28, cy + 19 - z * 4.2, 27 + z, cx + 28, cy + 23 - z * 4.2, 28 + z, function (x) { return Math.floor((x + 1) / 7) % 2 ? p.a : [238, 228, 204]; });
  K.box(cx - 28, cy + 22, 23, cx + 28, cy + 23, 27, function (x, y, z) { return (x % 7 === 3 && z < 25) ? null : Math.floor((x + 1) / 7) % 2 ? mul(p.a, 0.8) : [214, 202, 176]; });
  return S;
}
function buildGoods() {
  var K = kit(48, 36, 24), S = K.S, z;
  function bale(x, y, z) { for (var i = 0; i < 16; i++) for (var a = -4; a <= 4; a++) for (var b = -4; b <= 4; b++) if (a * a + b * b <= 17) K.set(x + i, y + a, z + 4 + b, i === 4 || i === 11 ? [120, 84, 46] : i === 0 || i === 15 ? [232, 206, 140] : mul([204, 170, 100], 0.86 + hash(i, a + 5, b + 5) % 4 * 0.06)); }
  bale(4, 9, 0); bale(4, 18, 0); bale(4, 27, 0); bale(5, 13, 7); bale(5, 22, 7); bale(5, 18, 14);
  K.box(27, 8, 0, 40, 20, 11, function (x, y, z) { return z === 11 ? mul(WOOD, x % 4 ? 1.1 : 0.8) : (z % 4 === 0 || x === 27 || x === 40) ? mul(WOOD, 0.66) : mul(WOOD, 0.92); });
  for (z = 0; z < 11; z++) disc(S, z, 33, 28, 4.6, z === 2 || z === 8 ? [92, 62, 40] : z === 10 ? [98, 148, 78] : [178, 130, 82]);
  return S;
}
