/*!
 * Vintage EQ Card for Home Assistant
 * A late-80s graphic equalizer style Lovelace card, companion to the Vintage Stereo Card.
 * https://github.com/fredrikrudin/Vintage-Eq
 * License: CC BY-NC 4.0
 */

const VE_VERSION = "1.2.0";

/* ------------------------------------------------------------------ */
/*  Seven-segment renderer                                             */
/* ------------------------------------------------------------------ */

const SEG_MAP = {
  "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc",
  "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg",
  "-": "g", " ": "", "_": "d",
  A: "abcefg", b: "cdefg", C: "adef", c: "deg", d: "bcdeg", E: "adefg",
  F: "aefg", H: "bcefg", h: "cefg", L: "def", n: "ceg", o: "cdeg",
  P: "abefg", r: "eg", S: "afgcd", t: "defg", U: "bcdef", u: "cde", y: "bcdfg",
};

function hSeg(x1, x2, cy) {
  return `${x1},${cy} ${x1 + 1.6},${cy - 1.6} ${x2 - 1.6},${cy - 1.6} ${x2},${cy} ${x2 - 1.6},${cy + 1.6} ${x1 + 1.6},${cy + 1.6}`;
}
function vSeg(cx, y1, y2) {
  return `${cx},${y1} ${cx + 1.6},${y1 + 1.6} ${cx + 1.6},${y2 - 1.6} ${cx},${y2} ${cx - 1.6},${y2 - 1.6} ${cx - 1.6},${y1 + 1.6}`;
}
const SEG_POLY = {
  a: hSeg(3.5, 16.5, 2), g: hSeg(3.5, 16.5, 18), d: hSeg(3.5, 16.5, 34),
  f: vSeg(2, 3.5, 16.5), b: vSeg(18, 3.5, 16.5),
  e: vSeg(2, 19.5, 32.5), c: vSeg(18, 19.5, 32.5),
};

/** Render a string such as "99.30", "12:45" or "P3" as an SVG seven-segment display. */
function segmentSVG(text, digits) {
  const cells = [];
  for (const ch of String(text)) {
    if (ch === "." && cells.length && cells[cells.length - 1].type === "d") {
      cells[cells.length - 1].dp = true;
    } else if (ch === ":") {
      cells.push({ type: "colon" });
    } else {
      cells.push({ type: "d", ch, dp: false });
    }
  }
  // Left-pad with blank digits to a fixed width so the display does not jump.
  const digitCount = cells.filter((c) => c.type === "d").length;
  if (digits && digitCount < digits) {
    for (let i = 0; i < digits - digitCount; i++) cells.unshift({ type: "d", ch: " ", dp: false });
  }
  let x = 0;
  let out = "";
  for (const c of cells) {
    if (c.type === "colon") {
      out += `<g transform="translate(${x},0)"><circle cx="3" cy="11" r="1.7" class="on"/><circle cx="3" cy="25" r="1.7" class="on"/></g>`;
      x += 7;
      continue;
    }
    const lit = SEG_MAP[c.ch] ?? SEG_MAP[c.ch.toUpperCase()] ?? SEG_MAP[c.ch.toLowerCase()] ?? "";
    let g = "";
    for (const s of "abcdefg") {
      g += `<polygon points="${SEG_POLY[s]}" class="${lit.includes(s) ? "on" : "off"}"/>`;
    }
    g += `<circle cx="21.5" cy="34" r="1.6" class="${c.dp ? "on" : "off"}"/>`;
    out += `<g transform="translate(${x},0)">${g}</g>`;
    x += 25;
  }
  return `<svg viewBox="-2 0 ${x + 2} 36" preserveAspectRatio="xMinYMid meet"><g transform="skewX(-7) translate(4,0)">${out}</g></svg>`;
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const STYLE = `
:host { display:block; }
* { box-sizing:border-box; }

.theme-technics {
  --cap1:#e4e5e8; --cap2:#a3a6ab; --cap-side:#55585d; --cap-line:#18191b;
  --face1:#2c2c30; --face2:#121214; --label:#c9ccd1; --label-dim:#80858c;
  --vfd:#7cecff; --vfd2:#ffb04a; --glass:#03090c; --led:#ff3a2a;
  --btn1:#3b3b40; --btn2:#18181b; --btn-text:#d4d7db; --trim:#5b5e63;
  --knob1:#e9eaec; --knob2:#8d9096; --knob3:#c5c7cb; --knob-ring:#0b0b0c;
  --panel:#0d0d0f;
}
.theme-onkyo {
  --cap1:#37332e; --cap2:#1b1916; --cap-side:#050404; --cap-line:#d8bd84;
  --face1:#1f1c19; --face2:#0c0b0a; --label:#d8bd84; --label-dim:#8c7955;
  --vfd:#ffaa33; --vfd2:#ff5f3a; --glass:#0d0602; --led:#ff7b22;
  --btn1:#2f2b27; --btn2:#151311; --btn-text:#dcc28c; --trim:#6a5a3c;
  --knob1:#3d3935; --knob2:#141210; --knob3:#2a2724; --knob-ring:#000;
  --panel:#080706;
}
.theme-silver {
  --cap1:#f4f4f6; --cap2:#c3c5c9; --cap-side:#7d8086; --cap-line:#1b1c1e;
  --face1:#e3e4e6; --face2:#a7a9ad; --label:#1b1c1e; --label-dim:#55585d;
  --vfd:#6ff2d4; --vfd2:#ffb04a; --glass:#020d0a; --led:#ff3a2a;
  --btn1:#f0f0f2; --btn2:#b9bbbf; --btn-text:#1e1f22; --trim:#7d8086;
  --knob1:#ffffff; --knob2:#9a9da2; --knob3:#d6d7da; --knob-ring:#5a5c60;
  --panel:#2a2b2e;
}
.theme-champagne {
  --cap1:#f1e8cf; --cap2:#c3b186; --cap-side:#7a6a48; --cap-line:#2b2316;
  --face1:#e0d2ae; --face2:#ae9a6c; --label:#2b2316; --label-dim:#5e5136;
  --vfd:#8ef3ff; --vfd2:#ffb04a; --glass:#030b0e; --led:#ff3a2a;
  --btn1:#eadfc3; --btn2:#b9a67a; --btn-text:#2b2316; --trim:#857452;
  --knob1:#f7efd9; --knob2:#a8956a; --knob3:#d9cba7; --knob-ring:#6e5f3f;
  --panel:#2c261b;
}

ha-card { display:block; contain:inline-size; min-width:0;
  overflow:hidden; border-radius:var(--ha-card-border-radius, 12px);
  background:#000; padding:0;
}
.unit {
  container-type:inline-size;
  position:relative; padding:14px 16px 12px;
  color:var(--label);
  font-family:"Helvetica Neue", Helvetica, Arial, sans-serif;
  background:
    repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0 1px, rgba(0,0,0,.035) 1px 2px),
    linear-gradient(180deg, var(--face1), var(--face2));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.18), inset 0 -2px 0 rgba(0,0,0,.4);
}
.unit::before, .unit::after {
  content:""; position:absolute; top:0; bottom:0; width:6px;
  background:linear-gradient(90deg, rgba(0,0,0,.45), rgba(255,255,255,.08), rgba(0,0,0,.45));
}
.unit::before { left:0; } .unit::after { right:0; }
[hidden] { display:none !important; }

/* --- header ------------------------------------------------------ */
.head { display:flex; align-items:baseline; justify-content:space-between; gap:12px;
  padding:0 4px 8px; border-bottom:1px solid color-mix(in srgb, var(--label) 18%, transparent); }
.brand { font-weight:800; letter-spacing:.32em; font-size:15px; text-transform:uppercase; }
.model { font-size:10px; letter-spacing:.18em; color:var(--label-dim); text-transform:uppercase; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.model b { color:var(--label); font-weight:700; margin-left:8px; letter-spacing:.12em; }

/* --- main row ---------------------------------------------------- */
.main { display:grid; grid-template-columns:auto 1fr auto; grid-template-areas:"power vfd knob";
  gap:14px; align-items:center; padding:12px 4px 10px; }
.power-col { grid-area:power; display:flex; flex-direction:column; align-items:center; gap:10px; }
.vfdrow { grid-area:vfd; display:flex; gap:10px; min-width:0; align-items:stretch; }
.vfdrow .vfd { flex:1; }
.vfdrow .vu.v { height:auto; margin-top:0; align-self:stretch; min-height:96px; }
.knob-col { grid-area:knob; }
.phones { width:20px; height:20px; border-radius:50%;
  background:radial-gradient(circle, #000 0 30%, #777 32% 46%, #222 50% 100%);
  box-shadow: inset 0 1px 2px rgba(0,0,0,.8), 0 1px 0 rgba(255,255,255,.15); }
.tiny { font-size:8px; letter-spacing:.16em; color:var(--label-dim); text-transform:uppercase; text-align:center; line-height:1.3; }

/* --- VFD --------------------------------------------------------- */
.vfd {
  position:relative; min-width:0; border-radius:4px; padding:8px 12px 8px;
  background:radial-gradient(120% 140% at 50% 0%, color-mix(in srgb, var(--vfd) 9%, var(--glass)), var(--glass) 70%);
  box-shadow: inset 0 2px 6px rgba(0,0,0,.9), inset 0 0 0 1px rgba(0,0,0,.8), 0 1px 0 rgba(255,255,255,.12);
  color:var(--vfd); overflow:hidden; user-select:none;
}
.vfd::after {
  content:""; position:absolute; inset:0; pointer-events:none;
  background:
    linear-gradient(165deg, rgba(255,255,255,.08) 0%, rgba(255,255,255,0) 38%),
    repeating-linear-gradient(0deg, rgba(0,0,0,.28) 0 1px, transparent 1px 3px),
    repeating-linear-gradient(90deg, rgba(0,0,0,.28) 0 1px, transparent 1px 3px);
}
.glow { text-shadow:0 0 3px currentColor, 0 0 10px color-mix(in srgb, currentColor 60%, transparent); }
.ind { display:flex; flex-wrap:wrap; gap:4px 10px; font-size:9px; font-weight:700; letter-spacing:.12em; }
.ind span { transition:opacity .2s; opacity:.13; }
.ind span.on { opacity:1; text-shadow:0 0 3px currentColor, 0 0 10px color-mix(in srgb, currentColor 60%, transparent); }
.ind .alt { color:var(--vfd2); }
.unit.standby .vfd .dim-standby { opacity:.13; text-shadow:none; }

.mid { display:grid; grid-template-columns:auto 1fr; gap:12px; align-items:center; margin:6px 0 6px; }
.segbox { display:flex; align-items:flex-end; gap:4px; }
.seg { height:36px; display:flex; }
.seg svg { height:100%; width:auto; overflow:visible; }
.seg .on { fill:currentColor; filter:drop-shadow(0 0 2px currentColor); }
.seg .off { fill:currentColor; opacity:.09; }
.unitlbl { font-size:9px; font-weight:700; letter-spacing:.1em; padding-bottom:2px; min-width:14px; }
.texts { min-width:0; }
.line { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-family:"Courier New", Courier, monospace; font-weight:700; text-transform:uppercase; letter-spacing:.14em; }
.line1 { font-size:17px; line-height:1.25; }
.line2 { font-size:11px; line-height:1.3; opacity:.85; }

/* --- analyser (inside the display) ------------------------------- */
.ana { position:relative; height:58px; display:flex; gap:3px; align-items:flex-end; }
.ana .col { position:relative; flex:1; height:100%; min-width:2px; }
.ana.vfdstyle .col {
  background:repeating-linear-gradient(0deg, currentColor 0 2px, transparent 2px 3px); }
.ana.vfdstyle .col::before { content:""; position:absolute; inset:0;
  background:repeating-linear-gradient(0deg, var(--glass) 0 2px, transparent 2px 3px); opacity:.87; }
.ana.vfdstyle .lit { position:absolute; left:0; right:0; bottom:0; height:0%;
  background:repeating-linear-gradient(0deg, currentColor 0 2px, transparent 2px 3px);
  filter:drop-shadow(0 0 2px currentColor); }
.ana.vfdstyle .pk { position:absolute; left:0; right:0; height:2px; bottom:0; background:var(--vfd2); box-shadow:0 0 4px var(--vfd2); opacity:0; }

/* colored LED ladders: green / amber / red */
.ana.ledstyle { gap:3px; }
.ana.ledstyle .col, .ana.ledstyle .lit {
  -webkit-mask:repeating-linear-gradient(0deg, #000 0 3px, transparent 3px 4px);
          mask:repeating-linear-gradient(0deg, #000 0 3px, transparent 3px 4px);
  -webkit-mask-position:bottom; mask-position:bottom; }
.ana.ledstyle .col { background:linear-gradient(0deg, #1f8f2c 0 62%, #8f6a0c 62% 86%, #8f1f16 86%); opacity:1; }
.ana.ledstyle .col::before { content:""; position:absolute; inset:0; background:rgba(0,0,0,.72); }
.ana.ledstyle .lit { position:absolute; inset:0; clip-path:inset(100% 0 0 0);
  background:linear-gradient(0deg, #3dff5a 0 62%, #ffc21a 62% 86%, #ff3a2a 86%);
  filter:drop-shadow(0 0 3px rgba(255,255,255,.25)); }
.ana.ledstyle .pk { position:absolute; left:0; right:0; height:3px; bottom:0; opacity:0; background:#3dff5a; box-shadow:0 0 5px #3dff5a; }
.ana.ledstyle .pk.amber { background:#ffc21a; box-shadow:0 0 5px #ffc21a; }
.ana.ledstyle .pk.red { background:#ff3a2a; box-shadow:0 0 5px #ff3a2a; }
.ana.ledstyle.idle .lit { filter:none; opacity:.8; }
.ana.ledstyle + .curve { display:none; }

.anawrap { position:relative; }
.curve { position:absolute; inset:0; pointer-events:none; }
.curve svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
.curve path { fill:none; stroke:var(--vfd2); stroke-width:1.6; vector-effect:non-scaling-stroke;
  filter:drop-shadow(0 0 2px var(--vfd2)); }
.curve path.zero { stroke:currentColor; stroke-width:1; opacity:.25; stroke-dasharray:2 3; filter:none; }
.curve .dot { position:absolute; width:6px; height:6px; margin:-3px 0 0 -3px; border-radius:50%;
  background:var(--vfd2); box-shadow:0 0 5px var(--vfd2); transition:top .15s; }
.curve .dot.sel { width:8px; height:8px; margin:-4px 0 0 -4px; background:#fff; box-shadow:0 0 6px var(--vfd2), 0 0 12px var(--vfd2); }
.freqs { display:flex; gap:3px; margin-top:3px; font-size:8px; font-weight:700; letter-spacing:.04em; }
.freqs span { flex:1; text-align:center; white-space:nowrap; overflow:hidden; opacity:.75; }

/* --- fader bank -------------------------------------------------- */
.bank { --fh:150px; display:flex; align-items:stretch; gap:6px; margin:2px 4px 8px; padding:10px 10px 8px; border-radius:4px;
  background:linear-gradient(180deg, color-mix(in srgb, var(--panel) 92%, #fff), var(--panel));
  box-shadow: inset 0 2px 5px rgba(0,0,0,.75), inset 0 0 0 1px rgba(0,0,0,.6), 0 1px 0 rgba(255,255,255,.12);
  color:#c9ccd1; }
.theme-onkyo .bank { color:#d8bd84; }
.dbscale { --foff:14px; position:relative; width:22px; flex:none; align-self:flex-start; height:calc(var(--fh) + var(--foff)); font-size:7.5px; font-weight:700; letter-spacing:.06em; opacity:.8; }
.dbscale span { position:absolute; right:0; transform:translateY(-50%); white-space:nowrap; }
.dbscale.r span { right:auto; left:0; }
.faders { flex:1; display:flex; justify-content:space-around; gap:2px; min-width:0; }
.fcol { flex:1; min-width:0; max-width:64px; display:flex; flex-direction:column; align-items:center; gap:4px; }
.fval { font-size:8px; font-weight:700; letter-spacing:.06em; height:10px; opacity:.7; font-variant-numeric:tabular-nums; }
.fcol.sel .fval { opacity:1; color:var(--vfd2); text-shadow:0 0 4px var(--vfd2); }
.fader { position:relative; width:100%; height:var(--fh); touch-action:none; cursor:ns-resize; outline:none; --p:.5; --z:.5; }
.fader .ticks { position:absolute; top:9px; bottom:9px; left:50%; width:30px; margin-left:-15px;
  background:repeating-linear-gradient(0deg, currentColor 0 1px, transparent 1px calc((100% - 1px) / 12));
  -webkit-mask:linear-gradient(90deg, #000 0 8px, transparent 8px 22px, #000 22px);
          mask:linear-gradient(90deg, #000 0 8px, transparent 8px 22px, #000 22px);
  opacity:.35; }
.fader .zero { position:absolute; left:50%; width:34px; margin-left:-17px; height:1px; background:currentColor; opacity:.75;
  top:calc((1 - var(--z)) * (100% - 18px) + 9px); }
.fader .slot { position:absolute; top:4px; bottom:4px; left:50%; width:4px; margin-left:-2px; border-radius:2px;
  background:#000; box-shadow:inset 0 1px 2px rgba(0,0,0,.9), 0 1px 0 rgba(255,255,255,.12); }
.fader .fcap { position:absolute; left:50%; width:26px; height:18px; margin-left:-13px;
  top:calc((1 - var(--p)) * (100% - 18px)); border-radius:2px;
  background:
    repeating-linear-gradient(0deg, rgba(0,0,0,.16) 0 1px, transparent 1px 3px),
    linear-gradient(180deg, var(--cap1), var(--cap2));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.5), 0 3px 0 var(--cap-side), 0 4px 6px rgba(0,0,0,.55);
  cursor:grab; transition:top .08s linear; }
.fader .fcap::after { content:""; position:absolute; left:2px; right:2px; top:50%; height:2px; margin-top:-1px; background:var(--cap-line); }
.fader.follow { cursor:default; }
.fader.follow .fcap { cursor:default; transition:top .35s cubic-bezier(.3,.9,.3,1); }
.fader.drag .fcap { transition:none; cursor:grabbing; }
.fader:focus-visible .fcap { outline:1px solid var(--vfd); outline-offset:2px; }
.fcol .led { margin-top:2px; }
.flbl { font-size:8px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; white-space:nowrap; max-width:100%; overflow:hidden; text-overflow:ellipsis; cursor:pointer; }
.fcol.sel .flbl { color:var(--vfd2); }
.bank-title { display:flex; justify-content:space-between; padding:0 6px; font-size:8px; letter-spacing:.24em; color:var(--label-dim); text-transform:uppercase; }

/* --- LED peak level meter (VU) --------------------------------- */
.vu { flex:none; display:grid; padding:6px 7px; border-radius:3px; color:#c9ccd1;
  background:linear-gradient(180deg, #0b0b0c, #040404);
  box-shadow: inset 0 2px 5px rgba(0,0,0,.9), inset 0 0 0 1px rgba(255,255,255,.06), 0 1px 0 rgba(255,255,255,.1);
  font-size:7.5px; font-weight:700; letter-spacing:.04em; }
.vu i { display:block; border-radius:1px; background:currentColor; opacity:.16; transition:opacity .04s; }
.vu i.on { opacity:1; box-shadow:0 0 4px currentColor, 0 0 9px color-mix(in srgb, currentColor 55%, transparent); }
.vu i.g { color:#4dff5e; } .vu i.y { color:#dcff2e; } .vu i.a { color:#ffb21a; } .vu i.r { color:#ff3a2a; }
.vu .lab span { white-space:nowrap; color:#c9ccd1; opacity:.85; }
.vu .lab span.z { color:#fff; opacity:1; }
.vu .ch { color:#c9ccd1; opacity:.85; }
/* vertical: L | scale | R, beside the faders */
.vu.v { align-self:flex-start; margin-top:var(--foff); height:var(--fh);
  grid-template-columns:12px 22px 12px; grid-template-rows:1fr auto; gap:3px 4px; padding:6px 6px 4px; }
.vu.v .bars, .vu.v .lab { display:flex; flex-direction:column-reverse; gap:2px; }
.vu.v .bars i { flex:1; min-height:2px; }
.vu.v .lab span { flex:1; display:flex; align-items:center; justify-content:center; line-height:1; min-height:0; overflow:visible; }
.vu.v .ch { text-align:center; font-size:7px; }
.compact .vu.v { grid-template-columns:9px 18px 9px; font-size:6px; gap:2px 3px; padding:4px; }
.compact .vu.v .bars, .compact .vu.v .lab { gap:1px; }
/* horizontal: like a cassette deck – scale on top, L and R rows */
.vurow { display:flex; justify-content:center; padding:0 4px 10px; }
.vu.h { width:100%; max-width:600px; grid-template-columns:auto 1fr; gap:3px 6px; padding:5px 10px 7px; }
.vu.h .bars, .vu.h .lab { display:flex; gap:3px; }
.vu.h .bars { height:7px; }
.vu.h .bars i { flex:1; }
.vu.h .lab span { flex:1; text-align:center; }
.vu.h .ch { font-size:7.5px; line-height:7px; }
.vu.h .unitcell { font-size:7px; color:#c9ccd1; opacity:.85; }
.compact .vurow { padding:0 2px 6px; }
.compact .vu.h { padding:3px 8px 5px; font-size:6.5px; }
.compact .vu.h .bars { height:5px; }

/* --- knob -------------------------------------------------------- */
.knob-col { display:flex; flex-direction:column; align-items:center; gap:4px; }
.knob-wrap { position:relative; width:118px; height:118px; touch-action:none; cursor:grab; outline:none; }
.knob-wrap:focus-visible { filter:drop-shadow(0 0 4px var(--vfd)); }
.knob-ticks { position:absolute; inset:0; border-radius:50%;
  background:repeating-conic-gradient(from -150deg, var(--label) 0 1.2deg, transparent 1.2deg 15deg);
  -webkit-mask:radial-gradient(circle, transparent 0 53px, #000 54px 58px, transparent 59px);
          mask:radial-gradient(circle, transparent 0 53px, #000 54px 58px, transparent 59px);
  opacity:.6; }
.knob-ticks::after { content:""; position:absolute; inset:0; border-radius:50%;
  background:conic-gradient(from 150deg, var(--face2) 0 60deg, transparent 60deg); }
.knob-skirt { position:absolute; inset:11px; border-radius:50%; background:var(--knob-ring);
  box-shadow:0 6px 10px rgba(0,0,0,.55), 0 2px 3px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.2); }
.knob { position:absolute; inset:15px; border-radius:50%;
  background:
    radial-gradient(circle at 50% 50%, transparent 0 60%, rgba(0,0,0,.25) 61%, transparent 63%),
    conic-gradient(from 0deg, var(--knob1), var(--knob2) 12%, var(--knob3) 25%, var(--knob1) 38%, var(--knob2) 50%, var(--knob3) 63%, var(--knob1) 75%, var(--knob2) 88%, var(--knob1));
  box-shadow: inset 0 0 0 1px rgba(0,0,0,.35), inset 0 -3px 6px rgba(0,0,0,.3), inset 0 3px 5px rgba(255,255,255,.35); }
.knob-dimple { position:absolute; inset:15px; border-radius:50%; transform:rotate(-150deg); transition:transform .12s linear; }
.knob-dimple::after { content:""; position:absolute; left:50%; top:9px; width:8px; height:8px; margin-left:-4px; border-radius:50%;
  background:radial-gradient(circle at 40% 35%, rgba(0,0,0,.65), rgba(0,0,0,.25) 70%);
  box-shadow: 0 1px 0 rgba(255,255,255,.35); }
.theme-onkyo .knob-dimple::after { background:var(--led); box-shadow:0 0 5px var(--led); }
.knob-label { font-size:9px; font-weight:700; letter-spacing:.3em; }
.knob-minmax { display:flex; justify-content:space-between; width:96px; margin-top:-16px; font-size:7px; letter-spacing:.1em; color:var(--label-dim); pointer-events:none; }

/* --- rotary selector --------------------------------------------- */
.rsel { display:flex; flex-direction:column; align-items:center; gap:0; }
.rsel-wrap { position:relative; width:150px; height:96px; outline:none; }
.rsel-wrap:focus-visible { filter:drop-shadow(0 0 4px var(--vfd)); }
.rsel-knob { position:absolute; left:52px; top:44px; width:46px; height:46px; touch-action:none; cursor:grab; }
.rsel-knob .knob-skirt { inset:0; }
.rsel-knob .knob { inset:3px; }
.rsel-pointer { position:absolute; inset:3px; border-radius:50%; transition:transform .25s cubic-bezier(.3,1.4,.5,1); }
.rsel-pointer::after { content:""; position:absolute; left:50%; top:2px; width:3px; height:12px; margin-left:-1.5px; border-radius:1px;
  background:rgba(0,0,0,.7); box-shadow:0 1px 0 rgba(255,255,255,.35); }
.theme-onkyo .rsel-pointer::after { background:var(--led); box-shadow:0 0 5px var(--led); }
.rsel-opt { position:absolute; width:0; height:0; }
.rsel-dot { position:absolute; width:5px; height:5px; margin:-2.5px 0 0 -2.5px; border-radius:50%; background:var(--label-dim); opacity:.7; }
.rsel-opt.on .rsel-dot { background:var(--led); opacity:1; box-shadow:0 0 4px var(--led), 0 0 8px var(--led); }
.rsel-lbl { position:absolute; white-space:nowrap; max-width:72px; overflow:hidden; text-overflow:ellipsis; cursor:pointer;
  font-size:7.5px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--label-dim); padding:2px 1px; }
.rsel-opt.on .rsel-lbl { color:var(--label); }
.rsel-lbl:hover { color:var(--label); }

/* --- buttons ----------------------------------------------------- */
.controls { display:flex; flex-wrap:wrap; gap:10px 18px; align-items:flex-end; justify-content:space-between;
  padding:10px 4px 2px; border-top:1px solid color-mix(in srgb, var(--label) 14%, transparent); }
.group { display:flex; flex-direction:column; gap:4px; }
.group-title { font-size:8px; letter-spacing:.24em; color:var(--label-dim); text-transform:uppercase; }
.btns { display:flex; gap:6px; flex-wrap:wrap; }
.btn { all:unset; cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:3px; -webkit-tap-highlight-color:transparent; }
.btn .cap { min-width:34px; height:15px; padding:0 6px; border-radius:2px; display:flex; align-items:center; justify-content:center;
  background:linear-gradient(180deg, var(--btn1), var(--btn2));
  box-shadow: 0 2px 0 rgba(0,0,0,.6), 0 3px 4px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.22);
  color:var(--btn-text); font-size:9px; font-weight:700; letter-spacing:.06em; transition:transform .05s, box-shadow .05s; white-space:nowrap; }
.btn:active .cap { transform:translateY(2px); box-shadow:0 0 0 rgba(0,0,0,.6), 0 1px 2px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.12); }
.btn:focus-visible .cap { outline:1px solid var(--vfd); outline-offset:2px; }
.btn .lbl { font-size:7.5px; letter-spacing:.12em; color:var(--label); text-transform:uppercase; max-width:64px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.led { width:5px; height:5px; border-radius:50%; background:#2a0a07; box-shadow:inset 0 1px 1px rgba(0,0,0,.6); flex:none; }
.led.on { background:var(--led); box-shadow:0 0 4px var(--led), 0 0 8px var(--led); }
.led.green.on { background:#3cff6b; box-shadow:0 0 4px #3cff6b, 0 0 8px #3cff6b; }
.preset .cap { min-width:30px; }
.power .cap { min-width:30px; height:22px; }
.unit.standby .power .led { background:var(--led); box-shadow:0 0 4px var(--led); }

.footer { display:flex; justify-content:space-between; padding:6px 4px 0; font-size:7px; letter-spacing:.24em; color:var(--label-dim); text-transform:uppercase; }

/* --- compact layout ---------------------------------------------- */
.unit.compact { padding:8px 10px 8px; }
.compact .head { padding:0 2px 5px; }
.compact .brand { font-size:11px; letter-spacing:.26em; }
.compact .model { font-size:8px; }
.compact .model span { display:none; }
.compact .main { grid-template-columns:1fr auto; grid-template-areas:"vfd knob"; padding:7px 2px 5px; gap:8px; }
.compact .power-col { display:none; }
.compact .vfd { padding:5px 8px; }
.compact .ind { font-size:7px; gap:2px 7px; }
.compact .mid { margin:3px 0 4px; gap:8px; }
.compact .seg { height:22px; }
.compact .line1 { font-size:12px; }
.compact .line2 { font-size:9px; }
.compact .ana { height:34px; gap:2px; }
.compact .freqs { font-size:7px; }
.compact .knob-col { zoom:.62; }
.compact .knob-minmax { display:none; }
.compact .bank { padding:6px 6px 5px; margin:0 2px 5px; }
.compact .bank { --fh:84px; }
.compact .fader .ticks { background:repeating-linear-gradient(0deg, currentColor 0 1px, transparent 1px calc((100% - 1px) / 6)); }
.compact .fval { display:none; }
.compact .flbl { font-size:7px; }
.compact .dbscale { font-size:6.5px; width:18px; --foff:0px; }
.compact .controls { padding:6px 2px 0; gap:6px 12px; }
.compact .rsel { zoom:.62; }
.compact .group-title { font-size:7px; }
.compact .btn .cap { height:13px; min-width:24px; font-size:8px; padding:0 4px; }
.compact .btn .lbl { font-size:6.5px; max-width:52px; }
.compact .footer, .compact .bank-title { display:none; }

/* --- narrow -------------------------------------------------------- */
@container (max-width: 560px) {
  .main { grid-template-columns:1fr auto; grid-template-areas:"vfd knob"; }
  .power-col { display:none; }
  .knob-wrap { width:96px; height:96px; }
  .knob-ticks { -webkit-mask:radial-gradient(circle, transparent 0 42px, #000 43px 47px, transparent 48px);
                        mask:radial-gradient(circle, transparent 0 42px, #000 43px 47px, transparent 48px); }
  .knob-skirt { inset:9px; } .knob, .knob-dimple { inset:12px; }
  .knob-dimple::after { top:7px; }
  .knob-minmax { width:80px; }
  .line1 { font-size:15px; }
  .brand { font-size:13px; letter-spacing:.24em; }
  .dbscale.r { display:none; }
  .vu.v .lab { font-size:6.5px; }
}
@container (max-width: 420px) {
  .main { grid-template-columns:1fr; grid-template-areas:"vfd" "knob"; }
  .knob-col { flex-direction:row; justify-content:center; gap:16px; }
  .knob-minmax { display:none; }
  .model span { display:none; }
  .fader .fcap { width:22px; margin-left:-11px; }
  .bank { padding:8px 4px 6px; gap:2px; }
}
`;

/* ------------------------------------------------------------------ */
/*  Rotary selector knob (used for EQ presets)                        */
/* ------------------------------------------------------------------ */

class RotarySelector {
  constructor(host, title, onSelect) {
    this.host = host;
    this.onSelect = onSelect;
    this.options = [];
    this.angles = [];
    this.idx = -1;
    this.drag = null;
    this.key = null;
    host.innerHTML = `
      <div class="rsel-wrap" tabindex="0" role="listbox">
        <div class="rsel-pos"></div>
        <div class="rsel-knob" title="Turn or click to change">
          <div class="knob-skirt"></div><div class="knob"></div><div class="rsel-pointer"></div>
        </div>
      </div>
      <div class="knob-label"></div>`;
    this.titleEl = host.querySelector(".knob-label");
    this.setTitle(title);
    host.querySelector(".rsel-wrap").setAttribute("aria-label", title);
    this.pos = host.querySelector(".rsel-pos");
    this.knob = host.querySelector(".rsel-knob");
    this.pointer = host.querySelector(".rsel-pointer");
    this._bind(host.querySelector(".rsel-wrap"));
  }

  setTitle(title) {
    const t = String(title).toUpperCase();
    if (this.titleEl.textContent !== t) this.titleEl.textContent = t;
    this.host.querySelector(".rsel-wrap").setAttribute("aria-label", title);
  }

  setOptions(opts) {
    const key = opts.map((o) => `${o.id}\u0001${o.label}`).join("\u0000");
    this.host.hidden = opts.length < 2;
    if (key === this.key) return;
    this.key = key;
    this.options = opts;
    const n = opts.length;
    const span = n === 2 ? 45 : Math.min(115, 28 * (n - 1));
    this.angles = opts.map((_, i) => (n > 1 ? -span + (i * 2 * span) / (n - 1) : 0));
    const cx = 75, cy = 67; // knob centre inside .rsel-wrap
    this.pos.innerHTML = "";
    opts.forEach((o, i) => {
      const rad = (this.angles[i] * Math.PI) / 180;
      const sin = Math.sin(rad), cos = Math.cos(rad);
      const opt = document.createElement("div");
      opt.className = "rsel-opt";
      opt.style.left = `${cx + 30 * sin}px`;
      opt.style.top = `${cy - 30 * cos}px`;
      opt.innerHTML = '<div class="rsel-dot"></div>';
      const lbl = document.createElement("div");
      lbl.className = "rsel-lbl";
      lbl.textContent = o.label;
      lbl.title = o.label;
      lbl.style.left = `${8 * sin}px`;
      lbl.style.top = `${-8 * cos}px`;
      lbl.style.transform = `translate(${-50 + 50 * sin}%, ${-50 - 45 * cos}%)`;
      lbl.addEventListener("click", () => this.onSelect(i));
      opt.appendChild(lbl);
      this.pos.appendChild(opt);
    });
    this.idx = -2; // force redraw
  }

  setValue(idx, dim) {
    if (this.drag != null) idx = this.drag;
    this.idx = idx;
    const ang = idx >= 0 ? this.angles[idx] : (this.angles[0] ?? 0) - 30;
    this.pointer.style.transform = `rotate(${ang}deg)`;
    [...this.pos.children].forEach((o, i) => o.classList.toggle("on", i === idx && !dim));
  }

  _bind(wrap) {
    const k = this.knob;
    let start = null, moved = false;
    const nearest = (ev) => {
      const r = k.getBoundingClientRect();
      const ang = (Math.atan2(ev.clientX - (r.left + r.width / 2), -(ev.clientY - (r.top + r.height / 2))) * 180) / Math.PI;
      let best = 0, bd = Infinity;
      this.angles.forEach((a, i) => { const d = Math.abs(a - ang); if (d < bd) { bd = d; best = i; } });
      return best;
    };
    k.addEventListener("pointerdown", (ev) => {
      if (!this.options.length) return;
      k.setPointerCapture(ev.pointerId);
      k.style.cursor = "grabbing";
      start = { x: ev.clientX, y: ev.clientY };
      moved = false;
    });
    k.addEventListener("pointermove", (ev) => {
      if (!start) return;
      if (!moved && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 6) return;
      moved = true;
      const i = nearest(ev);
      if (i !== this.drag) { this.drag = i; this.setValue(i, false); }
    });
    const end = (cancel) => {
      if (!start) return;
      start = null;
      k.style.cursor = "";
      const n = this.options.length;
      const target = moved ? this.drag : (Math.max(-1, this.idx) + 1) % n; // click = next position
      this.drag = null;
      if (!cancel && target != null) this.onSelect(target);
    };
    k.addEventListener("pointerup", () => end(false));
    k.addEventListener("pointercancel", () => end(true));
    const step = (d) => {
      const n = this.options.length;
      if (!n) return;
      const i = Math.min(n - 1, Math.max(0, (this.idx < 0 ? 0 : this.idx) + d));
      if (i !== this.idx) this.onSelect(i);
    };
    let wheelT = 0;
    wrap.addEventListener("wheel", (ev) => {
      ev.preventDefault();
      const now = Date.now();
      if (now - wheelT < 350) return; // one detent per notch
      wheelT = now;
      step(ev.deltaY > 0 ? 1 : -1);
    }, { passive: false });
    wrap.addEventListener("keydown", (ev) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
      if (d == null) return;
      ev.preventDefault();
      step(d);
    });
  }
}


/* ------------------------------------------------------------------ */
/*  Card                                                               */
/* ------------------------------------------------------------------ */

const THEMES = ["technics", "onkyo", "silver", "champagne"];
const OFF_STATES = ["off", "unavailable", "unknown", "standby"];
const FEAT = { VOLUME_SET: 4, TURN_ON: 128, TURN_OFF: 256, SELECT_SOUND_MODE: 65536 };
const VIRTUAL_FREQS = {
  5: ["60", "250", "1K", "4K", "16K"],
  7: ["63", "160", "400", "1K", "2.5K", "6.3K", "16K"],
  10: ["31", "62", "125", "250", "500", "1K", "2K", "4K", "8K", "16K"],
  12: ["32", "50", "80", "125", "200", "320", "500", "800", "1.2K", "3K", "8K", "16K"],
};
/* Sound settings that integrations such as Sonos expose on the speaker's device. */
const AUTO_BANDS = [
  { keys: ["bass"], label: "Bass" },
  { keys: ["treble"], label: "Treble" },
  { keys: ["sub_gain"], label: "Sub" },
  { keys: ["surround_level"], label: "Surround" },
  { keys: ["music_surround_level"], label: "Music Sur" },
];
const AUTO_SWITCHES = [
  { keys: ["loudness"], label: "Loudness" },
  { keys: ["night_sound", "night_mode"], label: "Night" },
  { keys: ["speech_enhancement", "dialog_level", "dialog_mode"], label: "Speech" },
  { keys: ["surround_enabled"], label: "Surround" },
  { keys: ["sub_enabled", "subwoofer_enabled"], label: "Sub" },
];
/* Approximate 10-band curves for common sound-mode names (LinkPlay/WiiM, receivers …).
   Used to move the faders to the selected sound mode when there are no band entities. */
const MODE_CURVES = [
  [["bassreducer"], [-6, -5, -3, -1, 0, 0, 0, 0, 0, 0]],
  [["bassbooster", "bassboost", "bass"], [7, 6, 4, 2, 0, 0, 0, 0, 0, 0]],
  [["treblereducer"], [0, 0, 0, 0, 0, -1, -2, -4, -5, -6]],
  [["treblebooster", "trebleboost", "treble"], [0, 0, 0, 0, 0, 1, 2, 4, 6, 7]],
  [["vocal", "spoken", "speech", "voice", "dialog"], [-2, -2, -1, 1, 4, 5, 4, 2, 0, -1]],
  [["smallspeaker"], [5, 4, 3, 2, 1, 0, -1, -2, -3, -4]],
  [["rock", "metal"], [5, 4, 3, 1, -1, -1, 1, 3, 4, 5]],
  [["pop"], [-1, 1, 3, 4, 3, 1, -1, -1, 0, 1]],
  [["jazz"], [3, 2, 1, 2, -1, -1, 0, 1, 2, 3]],
  [["classic"], [4, 3, 2, 1, -1, -1, 0, 2, 3, 4]],
  [["acoustic"], [4, 3, 2, 1, 1, 1, 2, 3, 3, 2]],
  [["dance", "electronic", "edm", "club"], [6, 5, 2, 0, -1, 1, 2, 3, 4, 5]],
  [["hiphop", "rb", "rnb"], [6, 5, 2, 1, -1, -1, 1, 0, 2, 3]],
  [["deep"], [5, 4, 2, 1, 2, 1, -1, -2, -3, -4]],
  [["latin"], [3, 2, 0, 0, -1, -1, -1, 0, 3, 4]],
  [["loud"], [5, 4, 0, 0, -1, 0, -1, -2, 4, 3]],
  [["lounge", "chill"], [-2, -1, 0, 2, 3, 2, 0, -1, 1, 1]],
  [["piano"], [2, 1, 0, 2, 3, 1, 3, 4, 2, 3]],
  [["movie", "cinema", "film"], [4, 3, 1, 0, 1, 2, 2, 1, 2, 3]],
];
function modeCurve(name) {
  const k = String(name || "").toLowerCase().replace(/[^a-z]/g, "");
  if (!k || ["flat", "none", "off", "normal", "direct", "stereo"].includes(k)) return new Array(10).fill(0);
  const hit = MODE_CURVES.find(([keys]) => keys.some((x) => k.includes(x)));
  return hit ? hit[1] : null;
}
/* Peak level meter segments (dB), bottom/left first, like an 80s cassette deck. */
const VU_SEGS = [-20, -15, -10, -8, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 6];
const VU_LABELS = [-20, -10, -6, -3, 0, 3, 6];
const vuColor = (db) => (db >= 6 ? "r" : db >= 3 ? "a" : db >= 0 ? "y" : "g");
const SWITCH_DOMAINS = ["switch", "input_boolean"];
const NUMBER_DOMAINS = ["number", "input_number"];
const SELECT_DOMAINS = ["select", "input_select"];
const domainOf = (id) => String(id || "").split(".")[0];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

class VintageEqCard extends HTMLElement {
  static getStubConfig(hass) {
    const ents = Object.values(hass?.entities || {});
    const bass = ents.find((e) => e.translation_key === "bass" && e.device_id);
    const mp = bass && ents.find((e) => e.device_id === bass.device_id && e.entity_id.startsWith("media_player."));
    return mp ? { entity: mp.entity_id, theme: "technics" } : { bands: 10, theme: "technics", analyzer_style: "led" };
  }

  static getConfigForm() {
    const labels = {
      entity: "Speaker (media player)",
      band_entities: "EQ band entities (number / input_number)",
      switch_entities: "Sound switches (loudness, night …)",
      balance_entity: "Balance entity",
      preset_entity: "EQ preset entity (select)",
      theme: "Finish",
      analyzer_style: "Analyser style",
      brand: "Brand text",
      model: "Model text",
      layout: "Layout",
      width: "Design width",
      knob: "Big knob",
      preset_style: "Preset control",
      show_spectrum: "Show spectrum analyser",
      show_curve: "Show EQ curve",
      vu_meter: "LED peak level meter (VU)",
      show_eq: "Show the equalizer (faders and presets)",
    };
    const sel = (options) => ({ select: { mode: "dropdown", options } });
    return {
      schema: [
        { name: "entity", selector: { entity: { domain: "media_player" } } },
        { name: "band_entities", selector: { entity: { domain: NUMBER_DOMAINS, multiple: true } } },
        { name: "switch_entities", selector: { entity: { domain: SWITCH_DOMAINS, multiple: true } } },
        { type: "grid", name: "", schema: [
          { name: "balance_entity", selector: { entity: { domain: NUMBER_DOMAINS } } },
          { name: "preset_entity", selector: { entity: { domain: SELECT_DOMAINS } } },
        ] },
        { name: "theme", selector: sel([
          { value: "technics", label: "Black, blue display" },
          { value: "onkyo", label: "Black & gold, amber display" },
          { value: "silver", label: "Silver, green display" },
          { value: "champagne", label: "Champagne, blue display" },
        ]) },
        { name: "analyzer_style", selector: sel([
          { value: "vfd", label: "VFD – display color with EQ curve" },
          { value: "led", label: "Colored LEDs – green, amber, red" },
        ]) },
        { name: "vu_meter", selector: sel([
          { value: "off", label: "Off" },
          { value: "vertical", label: "Vertical – beside the faders" },
          { value: "horizontal", label: "Horizontal – under the display, like a cassette deck" },
        ]) },
        { type: "grid", name: "", schema: [
          { name: "brand", selector: { text: {} } },
          { name: "model", selector: { text: {} } },
        ] },
        { type: "grid", name: "", schema: [
          { name: "layout", selector: sel([
            { value: "standard", label: "Standard" },
            { value: "compact", label: "Compact (half height)" },
          ]) },
          { name: "width", selector: sel([
            { value: "auto", label: "Auto (follows the card width)" },
            { value: "wide", label: "Full-width design (scaled to fit)" },
            { value: "narrow", label: "Narrow / stacked design" },
          ]) },
          { name: "knob", selector: sel([
            { value: "auto", label: "Auto (balance, else volume)" },
            { value: "balance", label: "Balance" },
            { value: "volume", label: "Volume" },
            { value: "none", label: "None" },
          ]) },
          { name: "preset_style", selector: sel([
            { value: "auto", label: "Auto (knob up to 7 presets)" },
            { value: "knob", label: "Rotary knob" },
            { value: "buttons", label: "Buttons" },
          ]) },
        ] },
        { type: "grid", name: "", schema: [
          { name: "show_spectrum", selector: { boolean: {} } },
          { name: "show_curve", selector: { boolean: {} } },
          { name: "show_eq", selector: { boolean: {} } },
        ] },
      ],
      computeLabel: (s) => labels[s.name] ?? s.name,
      computeHelper: (s) =>
        s.name === "entity"
          ? "Optional. Sonos sound settings (bass, treble, loudness, night sound …) on this speaker are found automatically. LinkPlay/WiiM EQ presets come from its sound modes."
          : s.name === "band_entities"
          ? "Optional. One fader per entity. Leave empty to use the speaker's own settings, or 'bands' in YAML."
          : undefined,
    };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._pending = {};
    this._sendT = {};
    this._lastSend = {};
    this._sel = 0;
    this._flash = null;
    this._levels = [];
    this._peaks = [];
  }

  setConfig(config) {
    if (!config) throw new Error("vintage-eq-card: invalid configuration");
    this._config = {
      theme: "technics",
      analyzer_style: "vfd",
      brand: "Vintage",
      model: "VE-707",
      layout: "standard",
      width: "auto",
      knob: "auto",
      preset_style: "auto",
      show_spectrum: true,
      show_curve: true,
      show_eq: true,
      ...config,
    };
    const vu = this._config.vu_meter;
    this._config.vu_meter = vu === true ? "vertical" : ["vertical", "horizontal"].includes(vu) ? vu : "off";
    // Without the equalizer the card is a peak level meter, so it always has a meter.
    if (this._config.show_eq === false && this._config.vu_meter === "off") this._config.vu_meter = "vertical";
    if (config.analyser_style && !config.analyzer_style) this._config.analyzer_style = config.analyser_style;
    this._structKey = null;
    this._built = false;
    if (this._hass) { this._resolve(); this._build(); this._update(); }
  }

  set hass(hass) {
    this._hass = hass;
    const r = this._resolve();
    if (!this._built || r.key !== this._structKey) this._build();
    this._update();
  }

  getCardSize() { return this._config?.layout === "compact" ? 5 : 8; }
  getGridOptions() { return { columns: 12, min_columns: 6, rows: "auto" }; }

  connectedCallback() {
    if (this._hass && this._config && !this._built) this._build();
    else if (this._built) this._applyWidth();
    if (this._hass) this._update();
  }

  disconnectedCallback() {
    this._ro?.disconnect();
    this._stopSpectrum();
  }

  /* ---------------- resolving entities ---------------- */

  _storeKey(k) { return `vintage-eq:${this._config?.entity || "virtual"}:${k}`; }

  _st(id) { return id ? this._hass?.states?.[id] : undefined; }

  /** All entities on the same device as the speaker. */
  _deviceEntities() {
    const c = this._config, ents = this._hass?.entities;
    if (!c.entity || !ents) return [];
    const dev = ents[c.entity]?.device_id;
    if (!dev) return [];
    return Object.values(ents).filter((e) => e.device_id === dev && !e.hidden);
  }

  _findAuto(list, keys, domains) {
    return list.find((e) => domains.includes(domainOf(e.entity_id)) &&
      keys.some((k) => e.translation_key === k || e.entity_id.endsWith(`_${k}`)));
  }

  _shortName(id, fallback) {
    let n = this._st(id)?.attributes?.friendly_name || fallback || id.split(".")[1];
    const dev = this._st(this._config.entity)?.attributes?.friendly_name;
    if (dev && n.toLowerCase().startsWith(dev.toLowerCase() + " ")) n = n.slice(dev.length + 1);
    return n;
  }

  _resolve() {
    const c = this._config, dev = this._deviceEntities();
    this._autoVirtual = false;
    // --- bands
    let raw = [];
    if (Array.isArray(c.bands) && c.bands.length) raw = c.bands;
    else if (Array.isArray(c.band_entities) && c.band_entities.length) raw = c.band_entities;
    else if (typeof c.bands === "number" || typeof c.bands === "string") raw = VIRTUAL_FREQS[Number(c.bands)] || VIRTUAL_FREQS[10];
    else {
      raw = AUTO_BANDS.map((b) => {
        const e = this._findAuto(dev, b.keys, NUMBER_DOMAINS);
        return e && { entity: e.entity_id, label: b.label };
      }).filter(Boolean);
      if (!raw.length) { raw = VIRTUAL_FREQS[10]; this._autoVirtual = true; }
    }
    const bands = raw.slice(0, 16).map((b, i) => {
      if (typeof b === "string") b = b.includes(".") && NUMBER_DOMAINS.includes(domainOf(b)) ? { entity: b } : { label: b };
      const a = this._st(b.entity)?.attributes || {};
      const min = Number(b.min ?? a.min ?? -12), max = Number(b.max ?? a.max ?? 12);
      const step = Number(b.step ?? a.step ?? 1) || 1;
      const label = String(b.label ?? b.name ?? (b.entity ? this._shortName(b.entity) : `B${i + 1}`));
      const virtual = !b.entity;
      const unit = b.unit ?? a.unit_of_measurement ?? (virtual ? "dB" : "");
      return { ...b, i, id: b.id || b.entity || `band${i}:${label}`, label, min, max, step, unit, virtual,
        hz: virtual && /^[\d.]+k?$/i.test(label) };
    });
    // --- switches
    let sw = [];
    if (Array.isArray(c.switches)) sw = c.switches;
    else if (Array.isArray(c.switch_entities) && c.switch_entities.length) sw = c.switch_entities;
    else sw = AUTO_SWITCHES.map((s) => {
      const e = this._findAuto(dev, s.keys, SWITCH_DOMAINS);
      return e && { entity: e.entity_id, label: s.label };
    }).filter(Boolean);
    const switches = sw.slice(0, 8).map((s) => {
      if (typeof s === "string") s = { entity: s };
      return { ...s, label: String(s.label ?? s.name ?? this._shortName(s.entity)) };
    }).filter((s) => s.entity);
    // --- balance + big knob
    const balance = c.balance_entity || this._findAuto(dev, ["balance"], NUMBER_DOMAINS)?.entity_id || null;
    const mp = this._st(c.entity);
    let knob = c.knob || "auto";
    if (knob === "auto") knob = balance ? "balance" : (c.entity && ((mp?.attributes?.supported_features || 0) & FEAT.VOLUME_SET)) ? "volume" : "none";
    if (knob === "balance" && !balance) knob = "none";
    if (knob === "volume" && !c.entity) knob = "none";
    // --- presets
    const presets = this._presetSource(bands);
    // Faders follow the speaker's sound mode when it has no adjustable bands of its own.
    const follow = this._autoVirtual && c.follow_sound_mode !== false && (presets.kind === "sound_mode" || presets.kind === "select");
    const key = JSON.stringify([follow, bands.map((b) => [b.id, b.label, b.min, b.max]), switches.map((s) => [s.entity, s.label]),
      knob, presets.kind, presets.list.map((p) => p.name)]);
    this._r = { bands, switches, balance, knob, presets, follow, key };
    if (this._sel >= bands.length) this._sel = 0;
    return this._r;
  }

  _presetSource(bands) {
    const c = this._config;
    if (Array.isArray(c.presets) && c.presets.length) {
      const list = c.presets.slice(0, 12).map((p) => {
        let values = p.values;
        if (values && !Array.isArray(values)) {
          values = bands.map((b) => values[b.label] ?? values[b.label.toLowerCase()] ?? values[b.entity] ?? values[b.id] ?? 0);
        }
        return { name: String(p.name ?? "PRESET"), values: values || [] };
      });
      return { kind: "values", list };
    }
    const pe = c.preset_entity;
    if (pe && this._st(pe)) {
      return { kind: "select", list: (this._st(pe).attributes.options || []).slice(0, 16).map((o) => ({ name: String(o), option: o })) };
    }
    const a = this._st(c.entity)?.attributes;
    if (c.sound_mode !== false && a?.sound_mode_list?.length) {
      return { kind: "sound_mode", list: a.sound_mode_list.slice(0, 16).map((m) => ({ name: String(m), mode: m })) };
    }
    return { kind: "none", list: [] };
  }

  /* ---------------- values ---------------- */

  _modeName() {
    const r = this._r, c = this._config;
    if (this._presetPending && Date.now() - this._presetPending.t < 2500) return r.presets.list[this._presetPending.i]?.name;
    return r.presets.kind === "select" ? this._st(c.preset_entity)?.state : this._st(c.entity)?.attributes?.sound_mode;
  }

  _raw(b) {
    if (this._r?.follow) {
      const curve = modeCurve(this._modeName());
      return curve ? clamp(curve[b.i] ?? 0, b.min, b.max) : 0;
    }
    if (b.virtual) {
      try {
        const v = localStorage.getItem(this._storeKey(b.id));
        if (v != null && v !== "") return Number(v);
      } catch (e) { /* storage unavailable */ }
      return clamp(0, b.min, b.max);
    }
    const v = Number(this._st(b.entity)?.state);
    return Number.isFinite(v) ? v : null;
  }

  _val(b) {
    const v = this._raw(b);
    const p = this._pending[b.id];
    if (p) {
      if (b.virtual || (v != null && Math.abs(v - p.v) < b.step / 2) || Date.now() - p.t > 2500) delete this._pending[b.id];
      else return p.v;
    }
    return v;
  }

  _norm(b, v) { return b.max === b.min ? 0.5 : clamp((v - b.min) / (b.max - b.min), 0, 1); }
  _zero(b) { return clamp(0, b.min, b.max) === 0 ? this._norm(b, 0) : 0.5; }

  _fmt(b, v) {
    if (v == null) return "--";
    const dec = b.step < 1 ? Math.min(2, String(b.step).split(".")[1]?.length || 1) : 0;
    const s = Math.abs(v).toFixed(dec);
    return v > 0 ? `+${s}` : v < 0 ? `-${s}` : s;
  }

  _setBand(b, v, final = false) {
    if (this._r?.follow) return;
    v = clamp(Math.round((v - b.min) / b.step) * b.step + b.min, b.min, b.max);
    v = Math.round(v * 1000) / 1000;
    this._pending[b.id] = { v, t: Date.now() };
    this._sel = b.i;
    this._flashMsg(`${b.label}${b.hz ? " HZ" : ""}`, `${this._fmt(b, v)} ${b.unit || ""}`.trim(), 1500);
    if (b.virtual) {
      try { localStorage.setItem(this._storeKey(b.id), String(v)); } catch (e) { /* ignore */ }
      this._sendThrottled(b, v, final, () => this._bandAction(b, v));
      return;
    }
    this._sendThrottled(b, v, final, () =>
      this._callService(domainOf(b.entity), "set_value", { entity_id: b.entity, value: v }));
  }

  _sendThrottled(b, v, final, fn) {
    const now = Date.now();
    clearTimeout(this._sendT[b.id]);
    if (!final && this._lastSend[b.id] && now - this._lastSend[b.id] < 250) {
      this._sendT[b.id] = setTimeout(() => { this._lastSend[b.id] = Date.now(); fn(); }, 250);
      return;
    }
    this._lastSend[b.id] = now;
    fn();
  }

  /** Optional action for faders that are not bound to an entity, e.g. a script or rest_command. */
  _bandAction(b, v) {
    const act = b.action || this._config.band_action;
    if (!act) return;
    const svc = act.action || act.service;
    if (!svc || !svc.includes(".")) return;
    const fill = (x) => {
      if (typeof x === "string") {
        if (x === "{value}") return v;
        if (x === "{index}") return b.i;
        return x.replace(/\{value\}/g, v).replace(/\{index\}/g, b.i).replace(/\{label\}/g, b.label).replace(/\{id\}/g, b.id);
      }
      if (Array.isArray(x)) return x.map(fill);
      if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, fill(y)]));
      return x;
    };
    const [d, s] = svc.split(".");
    this._callService(d, s, fill({ ...(act.data || act.service_data || {}), ...(act.target || {}) }));
  }

  _callService(domain, service, data) {
    if (!this._hass) return;
    if (this._config.debug) console.info("vintage-eq-card →", `${domain}.${service}`, data);
    let p;
    try { p = this._hass.callService(domain, service, data); } catch (err) { p = Promise.reject(err); }
    return Promise.resolve(p).catch((err) => {
      console.warn(`vintage-eq-card: ${domain}.${service} failed:`, err);
      this._flashMsg(`ERR ${service.toUpperCase()}`, String(err?.message || err), 4000);
    });
  }

  _flashMsg(text, sub = null, ms = 1600) {
    this._flash = { text, sub, until: Date.now() + ms };
    clearTimeout(this._flashT);
    this._flashT = setTimeout(() => { this._flash = null; this._update(); }, ms + 20);
  }

  _knobValue() {
    const r = this._r;
    if (this._dragKnob != null) return this._dragKnob;
    if (this._pendingKnob && Date.now() - this._pendingKnob.t < 2500) return this._pendingKnob.v;
    if (r.knob === "volume") return Number(this._st(this._config.entity)?.attributes?.volume_level) || 0;
    if (r.knob === "balance") {
      const s = this._st(r.balance), a = s?.attributes || {};
      const min = Number(a.min ?? -100), max = Number(a.max ?? 100);
      const v = Number(s?.state);
      return Number.isFinite(v) && max > min ? (v - min) / (max - min) : 0.5;
    }
    return 0;
  }

  _setKnob(n, final) {
    const r = this._r;
    n = clamp(n, 0, 1);
    this._dragKnob = this._dragKnob != null ? n : null;
    this._pendingKnob = { v: n, t: Date.now() };
    const kb = { id: "__knob" };
    if (r.knob === "volume") {
      this._flashMsg(`VOLUME ${Math.round(n * 100)}`, null, 1200);
      this._sendThrottled(kb, n, final, () =>
        this._callService("media_player", "volume_set", { entity_id: this._config.entity, volume_level: Math.round(n * 100) / 100 }));
    } else if (r.knob === "balance") {
      const a = this._st(r.balance)?.attributes || {};
      const min = Number(a.min ?? -100), max = Number(a.max ?? 100), step = Number(a.step ?? 1) || 1;
      let v = Math.round((min + n * (max - min)) / step) * step;
      if (Math.abs(v - (min + max) / 2) < (max - min) * 0.03) v = (min + max) / 2; // centre detent
      const pct = Math.round(((v - (min + max) / 2) / ((max - min) / 2)) * 100);
      this._flashMsg(pct === 0 ? "BALANCE CENTER" : `BALANCE ${pct < 0 ? "L" : "R"} ${Math.abs(pct)}`, null, 1200);
      this._sendThrottled(kb, v, final, () =>
        this._callService(domainOf(r.balance), "set_value", { entity_id: r.balance, value: v }));
    }
  }

  /* ---------------- DOM ---------------- */

  _build() {
    if (!this._config || !this._hass) return;
    const c = this._config, r = this._r || this._resolve();
    this._structKey = r.key;
    const compact = c.layout === "compact";
    const eq = c.show_eq !== false;
    this._eq = eq;
    const led = c.analyzer_style === "led";
    const n = r.bands.length;
    const cols = clamp(n * 2, 14, 28);
    this._cols = cols;
    this._vu = [{ lv: 0, pk: 0, hold: 0 }, { lv: 0, pk: 0, hold: 0 }];
    this._levels = new Array(cols).fill(0);
    this._peaks = new Array(cols).fill(0);
    const hasPower = !!c.entity;
    const sameRange = r.bands.every((b) => b.min === r.bands[0].min && b.max === r.bands[0].max);
    const b0 = r.bands[0];
    const scaleMarks = sameRange
      ? [[b0.max, 1], [Math.round((b0.max + b0.min) / 2 * 10) / 10, 0.5], [b0.min, 0]]
      : [["+", 1], ["0", 0.5], ["−", 0]];
    const scale = (cls) => `<div class="dbscale ${cls}">${scaleMarks.map(([t, p]) =>
      `<span style="top:calc(${(1 - p).toFixed(3)} * (var(--fh) - 18px) + 9px + var(--foff))">${typeof t === "number" && t > 0 ? "+" + t : t}</span>`).join("")}</div>`;
    const knobHtml = r.knob === "none" ? "" : `
      <div class="knob-col">
        <div class="knob-wrap" tabindex="0" role="slider" aria-label="${r.knob}">
          <div class="knob-ticks"></div><div class="knob-skirt"></div><div class="knob"></div><div class="knob-dimple"></div>
        </div>
        <div class="knob-minmax">${r.knob === "balance" ? "<span>L</span><span>R</span>" : "<span>MIN</span><span>MAX</span>"}</div>
        <div class="knob-label">${r.knob === "balance" ? "BALANCE" : "VOLUME"}</div>
      </div>`;
    const vuBars = (ch) => `<div class="bars" data-vu="${ch}">${VU_SEGS.map((db) => `<i class="${vuColor(db)}"></i>`).join("")}</div>`;
    const vuLab = `<div class="lab">${VU_SEGS.map((db) => `<span class="${db === 0 ? "z" : ""}">${VU_LABELS.includes(db) ? (db > 0 ? "+" + db : db) : ""}</span>`).join("")}</div>`;
    const vuV = c.vu_meter !== "vertical" ? "" : `
            <div class="vu v" title="Peak level meter">
              ${vuBars(0)}${vuLab}${vuBars(1)}
              <span class="ch">L</span><span class="ch">dB</span><span class="ch">R</span>
            </div>`;
    const vuH = c.vu_meter !== "horizontal" ? "" : `
          <div class="vurow"><div class="vu h" title="Peak level meter">
            <span class="unitcell">dB</span>${vuLab}
            <span class="ch">L</span>${vuBars(0)}
            <span class="ch">R</span>${vuBars(1)}
          </div></div>`;
    const presetStyle = c.preset_style === "auto" ? (r.presets.list.length <= 7 ? "knob" : "buttons") : c.preset_style;
    this._presetStyle = presetStyle;
    const swInd = r.switches.map((s, i) => `<span data-swind="${i}">${s.label.toUpperCase()}</span>`).join("");

    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <ha-card>
        <div class="unit theme-${THEMES.includes(c.theme) ? c.theme : "technics"}${compact ? " compact" : ""}">
          <div class="head">
            <div class="brand"></div>
            <div class="model"><span>${eq ? "Stereo Graphic Equalizer" : "Stereo Peak Level Meter"}</span><b></b></div>
          </div>

          <div class="main">
            <div class="power-col" ${hasPower ? "" : "hidden"}>
              <button class="btn power" data-act="power" title="Power / standby">
                <span class="led green"></span><span class="cap">POWER</span>
              </button>
              <div class="tiny">ON<br>▬<br>STANDBY</div>
              <div class="phones" title="Phones"></div>
              <div class="tiny">PHONES</div>
            </div>

            <div class="vfdrow">
            <div class="vfd">
              <div class="ind">
                ${eq ? `<span data-ind="eq" class="on">EQ</span>
                <span data-ind="flat">FLAT</span>
                <span data-ind="preset" class="alt">PRESET</span>` : `<span data-ind="peak" class="on">PEAK LEVEL</span>`}
                ${swInd}
                <span data-ind="play">▶ PLAY</span>
                <span data-ind="mute" class="alt">MUTING</span>
              </div>
              <div class="mid">
                <div class="segbox dim-standby"><div class="seg" data-el="seg"></div><div class="unitlbl glow" data-el="unit"></div></div>
                <div class="texts">
                  <div class="line line1 glow" data-el="l1"></div>
                  <div class="line line2 glow dim-standby" data-el="l2"></div>
                </div>
              </div>
              <div class="dim-standby" data-el="anablock" ${c.show_spectrum === false && c.show_curve === false ? "hidden" : ""}>
                <div class="anawrap">
                  <div class="ana ${led ? "ledstyle" : "vfdstyle"}" data-el="ana" ${c.show_spectrum === false ? 'style="visibility:hidden"' : ""}>
                    ${Array.from({ length: cols }, () => `<div class="col"><div class="lit"></div><div class="pk"></div></div>`).join("")}
                  </div>
                  <div class="curve" ${c.show_curve === false || !eq ? "hidden" : ""}>
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="zero" data-el="zero"/><path data-el="path"/></svg>
                    ${r.bands.map((b, i) => `<div class="dot" data-dot="${i}"></div>`).join("")}
                  </div>
                </div>
                <div class="freqs glow" ${eq ? "" : "hidden"}>${r.bands.map((b) => `<span>${b.label.toUpperCase()}</span>`).join("")}</div>
              </div>
            </div>
            ${eq ? "" : vuV}
            </div>
            ${knobHtml}
          </div>

          ${vuH}
          ${eq ? `<div class="bank-title"><span>${n}-band graphic equalizer</span><span>${r.bands.every((b) => b.hz) ? "Hz" : (b0.unit || "")}</span></div>
          <div class="bank">
            ${scale("l")}
            <div class="faders">
              ${r.bands.map((b, i) => `
                <div class="fcol" data-i="${i}">
                  <span class="fval"></span>
                  <div class="fader" tabindex="0" role="slider" aria-label="${b.label}" aria-valuemin="${b.min}" aria-valuemax="${b.max}">
                    <div class="ticks"></div><div class="zero"></div><div class="slot"></div><div class="fcap"></div>
                  </div>
                  <span class="led"></span>
                  <span class="flbl" title="${b.label}">${b.label}</span>
                </div>`).join("")}
            </div>
            ${c.vu_meter === "vertical" ? "" : scale("r")}${vuV}
          </div>` : ""}

          <div class="controls" ${eq || r.switches.length ? "" : "hidden"}>
            <div class="rsel" data-el="preset-sel" ${eq && presetStyle === "knob" && r.presets.list.length ? "" : "hidden"}></div>
            <div class="group" ${r.switches.length ? "" : "hidden"}>
              <div class="group-title">Sound</div>
              <div class="btns">
                ${r.switches.map((s, i) => `<button class="btn" data-sw="${i}" title="${s.label}"><span class="led"></span><span class="cap">${s.label.toUpperCase()}</span></button>`).join("")}
              </div>
            </div>
            <div class="group" ${eq && (presetStyle === "buttons" && r.presets.list.length || r.presets.kind === "values" || r.presets.kind === "none") ? "" : "hidden"}>
              <div class="group-title">${r.presets.kind === "sound_mode" ? "Sound mode" : "EQ memory"}</div>
              <div class="btns">
                ${presetStyle === "buttons" ? r.presets.list.map((p, i) =>
                  `<button class="btn preset" data-preset="${i}" title="${p.name}"><span class="led"></span><span class="cap">${i + 1}</span><span class="lbl">${p.name}</span></button>`).join("") : ""}
                ${r.presets.kind === "sound_mode" || r.presets.kind === "select" ? "" :
                  `<button class="btn preset" data-act="flat" title="Set all faders to 0"><span class="led" data-led="flat"></span><span class="cap">FLAT</span><span class="lbl">0 dB</span></button>`}
              </div>
            </div>
          </div>

          <div class="footer"><span>${eq ? "Spectrum analyzer · Peak hold" : "Peak hold · −20 to +6 dB"}</span><span>Low noise · Class A</span></div>
        </div>
      </ha-card>`;

    const $ = (s) => this.shadowRoot.querySelector(s);
    this._el = {
      unit: $(".unit"),
      seg: $('[data-el="seg"]'),
      unitLbl: $('[data-el="unit"]'),
      l1: $('[data-el="l1"]'),
      l2: $('[data-el="l2"]'),
      ana: $('[data-el="ana"]'),
      cols: [...this.shadowRoot.querySelectorAll(".ana .col")],
      vu: [...this.shadowRoot.querySelectorAll("[data-vu]")].map((b) => [...b.children]),
      path: $('[data-el="path"]'),
      zero: $('[data-el="zero"]'),
      dots: [...this.shadowRoot.querySelectorAll("[data-dot]")],
      fcols: [...this.shadowRoot.querySelectorAll(".fcol")],
      knob: $(".knob-wrap"),
      dimple: $(".knob-dimple"),
      power: $(".power .led"),
    };
    $(".brand").textContent = c.brand;
    $(".model b").textContent = c.model;
    this._lastSeg = null;

    this.shadowRoot.querySelectorAll("[data-act]").forEach((b) => b.addEventListener("click", () => this._onAction(b.dataset.act)));
    this.shadowRoot.querySelectorAll("[data-sw]").forEach((b) => b.addEventListener("click", () => this._toggleSwitch(Number(b.dataset.sw))));
    this.shadowRoot.querySelectorAll("[data-preset]").forEach((b) => b.addEventListener("click", () => this._applyPreset(Number(b.dataset.preset))));
    this._el.fcols.forEach((col, i) => this._bindFader(col, r.bands[i]));
    if (this._el.knob) this._bindKnob();
    this._presetSel = null;
    if (eq && presetStyle === "knob" && r.presets.list.length) {
      this._presetSel = new RotarySelector($('[data-el="preset-sel"]'), c.preset_title || (r.presets.kind === "sound_mode" ? "Sound mode" : "EQ preset"),
        (i) => this._applyPreset(i));
      this._presetSel.setOptions(r.presets.list.map((p, i) => ({ id: String(i), label: p.name })));
      this._presetSel.host.hidden = false;
    }
    this._applyWidth();
    this._built = true;
  }

  _applyWidth() {
    this._ro?.disconnect();
    const unit = this._el?.unit;
    if (!unit) return;
    const mode = this._config.width || "auto";
    if (mode === "auto") { unit.style.width = ""; unit.style.zoom = ""; return; }
    const design = mode === "wide" ? (this._config.layout === "compact" ? 760 : 940) : 400;
    unit.style.width = `${design}px`;
    const card = this.shadowRoot.querySelector("ha-card");
    const fit = () => {
      const w = card.clientWidth;
      if (!w) return;
      const z = mode === "wide" ? Math.min(1, w / design) : Math.min(1.6, w / design);
      unit.style.zoom = String(Math.round(z * 1000) / 1000);
    };
    this._ro = new ResizeObserver(fit);
    this._ro.observe(card);
    fit();
  }

  /* ---------------- faders ---------------- */

  _bindFader(col, b) {
    const f = col.querySelector(".fader"), cap = col.querySelector(".fcap");
    let drag = null;
    const travel = () => Math.max(1, f.clientHeight - 18);
    const pFromY = (y) => clamp(1 - (y - f.getBoundingClientRect().top - 9) / travel(), 0, 1);
    const toV = (p) => b.min + p * (b.max - b.min);
    f.addEventListener("pointerdown", (ev) => {
      if (this._unavailable(b)) return;
      if (this._r.follow) { this._sel = b.i; this._flashMsg("SOUND MODE", "SELECT A MODE BELOW", 1600); this._update(); return; }
      f.setPointerCapture(ev.pointerId);
      f.classList.add("drag");
      const cur = this._norm(b, this._val(b) ?? 0);
      drag = ev.target === cap ? { y: ev.clientY, p: cur, rel: true } : { rel: false };
      if (!drag.rel) this._setBand(b, toV(pFromY(ev.clientY)));
      else { this._sel = b.i; this._update(); }
    });
    f.addEventListener("pointermove", (ev) => {
      if (!drag) return;
      const p = drag.rel ? clamp(drag.p - (ev.clientY - drag.y) / travel(), 0, 1) : pFromY(ev.clientY);
      this._setBand(b, toV(p));
      this._update();
    });
    const end = () => {
      if (!drag) return;
      drag = null;
      f.classList.remove("drag");
      const p = this._pending[b.id];
      if (p) this._setBand(b, p.v, true);
    };
    f.addEventListener("pointerup", end);
    f.addEventListener("pointercancel", end);
    f.addEventListener("dblclick", () => { this._setBand(b, clamp(0, b.min, b.max), true); this._update(); });
    f.addEventListener("wheel", (ev) => {
      ev.preventDefault();
      this._setBand(b, (this._val(b) ?? 0) + (ev.deltaY < 0 ? b.step : -b.step));
      this._update();
    }, { passive: false });
    f.addEventListener("keydown", (ev) => {
      const span = b.max - b.min;
      const d = { ArrowUp: b.step, ArrowRight: b.step, ArrowDown: -b.step, ArrowLeft: -b.step,
        PageUp: Math.max(b.step, span / 8), PageDown: -Math.max(b.step, span / 8) }[ev.key];
      if (ev.key === "Home") { ev.preventDefault(); this._setBand(b, clamp(0, b.min, b.max), true); this._update(); return; }
      if (d == null) return;
      ev.preventDefault();
      this._setBand(b, (this._val(b) ?? 0) + d, true);
      this._update();
    });
    col.querySelector(".flbl").addEventListener("click", () => { this._sel = b.i; this._flash = null; this._update(); });
  }

  _unavailable(b) {
    if (b.virtual) return false;
    const s = this._st(b.entity)?.state;
    return !s || s === "unavailable";
  }

  /* ---------------- big knob (balance / volume) ---------------- */

  _bindKnob() {
    const k = this._el.knob;
    const angleOf = (ev) => {
      const rc = k.getBoundingClientRect();
      return (Math.atan2(ev.clientX - (rc.left + rc.width / 2), -(ev.clientY - (rc.top + rc.height / 2))) * 180) / Math.PI;
    };
    let last = null;
    k.addEventListener("pointerdown", (ev) => {
      k.setPointerCapture(ev.pointerId);
      k.style.cursor = "grabbing";
      last = this._knobValue();
      this._dragKnob = last;
    });
    k.addEventListener("pointermove", (ev) => {
      if (last == null) return;
      let ang = angleOf(ev);
      if (ang > 150 || ang < -150) ang = last > 0.5 ? 150 : -150;
      const v = (ang + 150) / 300;
      if (Math.abs(v - last) > 0.5) return;
      last = v;
      this._dragKnob = v;
      this._setKnob(v);
      this._update();
    });
    const end = () => {
      if (last == null) return;
      this._dragKnob = null;
      this._setKnob(last, true);
      last = null;
      k.style.cursor = "";
      this._update();
    };
    k.addEventListener("pointerup", end);
    k.addEventListener("pointercancel", end);
    k.addEventListener("dblclick", () => { if (this._r.knob === "balance") { this._setKnob(0.5, true); this._update(); } });
    k.addEventListener("wheel", (ev) => {
      ev.preventDefault();
      this._setKnob(this._knobValue() + (ev.deltaY < 0 ? 0.02 : -0.02));
      this._update();
    }, { passive: false });
    k.addEventListener("keydown", (ev) => {
      const s = { ArrowUp: 0.02, ArrowRight: 0.02, ArrowDown: -0.02, ArrowLeft: -0.02, PageUp: 0.1, PageDown: -0.1 }[ev.key];
      if (s == null) return;
      ev.preventDefault();
      this._setKnob(this._knobValue() + s, true);
      this._update();
    });
  }

  /* ---------------- actions ---------------- */

  _onAction(act) {
    const c = this._config;
    if (act === "power" && c.entity) {
      const st = this._st(c.entity)?.state;
      this._callService("media_player", OFF_STATES.includes(st) ? "turn_on" : "turn_off", { entity_id: c.entity });
    } else if (act === "flat") {
      this._r.bands.forEach((b) => this._setBand(b, clamp(0, b.min, b.max), true));
      this._flashMsg("FLAT", null, 1500);
      this._update();
    }
  }

  _toggleSwitch(i) {
    const s = this._r.switches[i];
    if (!s) return;
    const on = this._st(s.entity)?.state === "on";
    this._callService(domainOf(s.entity), on ? "turn_off" : "turn_on", { entity_id: s.entity });
    this._flashMsg(`${s.label} ${on ? "OFF" : "ON"}`, null, 1400);
    this._update();
  }

  _applyPreset(i) {
    const r = this._r, p = r.presets.list[i];
    if (!p) return;
    if (r.presets.kind === "values") {
      r.bands.forEach((b, j) => { if (p.values[j] != null) this._setBand(b, Number(p.values[j]), true); });
      try { localStorage.setItem(this._storeKey("preset"), String(i)); } catch (e) { /* ignore */ }
    } else if (r.presets.kind === "select") {
      const e = this._config.preset_entity;
      this._callService(domainOf(e), "select_option", { entity_id: e, option: p.option });
    } else if (r.presets.kind === "sound_mode") {
      this._callService("media_player", "select_sound_mode", { entity_id: this._config.entity, sound_mode: p.mode });
    }
    this._presetPending = { i, t: Date.now() };
    this._flashMsg(p.name, "EQ PRESET", 1600);
    this._update();
  }

  _currentPreset() {
    const r = this._r, list = r.presets.list;
    if (this._presetPending && Date.now() - this._presetPending.t < 2500) return this._presetPending.i;
    if (r.presets.kind === "values") {
      return list.findIndex((p) => r.bands.every((b, j) => p.values[j] == null || Math.abs((this._val(b) ?? 0) - Number(p.values[j])) < b.step / 2));
    }
    if (r.presets.kind === "select") return list.findIndex((p) => p.option === this._st(this._config.preset_entity)?.state);
    if (r.presets.kind === "sound_mode") return list.findIndex((p) => p.mode === this._st(this._config.entity)?.attributes?.sound_mode);
    return -1;
  }

  /* ---------------- update ---------------- */

  _setSeg(text) {
    if (text === this._lastSeg) return;
    this._lastSeg = text;
    this._el.seg.innerHTML = segmentSVG(text, 4);
  }

  _ind(name, on) {
    const el = this.shadowRoot.querySelector(`[data-ind="${name}"]`);
    if (el) el.classList.toggle("on", !!on);
  }

  _update() {
    if (!this._built || !this._hass) return;
    const c = this._config, r = this._r, el = this._el;
    const mp = this._st(c.entity);
    const standby = !!c.entity && OFF_STATES.includes(mp?.state) && mp?.state !== "unknown";
    el.unit.classList.toggle("standby", standby);
    if (el.power) el.power.classList.toggle("on", !!mp && !standby);

    if (!this._eq) { this._updateMeterOnly(mp, standby); return; }

    // faders
    const vals = r.bands.map((b) => this._val(b));
    r.bands.forEach((b, i) => {
      const col = el.fcols[i], v = vals[i];
      const f = col.firstElementChild.nextElementSibling;
      f.style.setProperty("--p", this._norm(b, v ?? 0).toFixed(4));
      f.style.setProperty("--z", this._zero(b).toFixed(4));
      f.setAttribute("aria-valuenow", v ?? "");
      col.classList.toggle("sel", i === this._sel);
      f.classList.toggle("follow", !!r.follow);
      col.querySelector(".fval").textContent = this._fmt(b, v);
      col.querySelector(".led").classList.toggle("on", i === this._sel);
      col.style.opacity = this._unavailable(b) ? ".45" : "";
    });

    // display
    const b = r.bands[this._sel] || r.bands[0];
    const v = vals[this._sel];
    const segTxt = v == null ? "--" : (Math.abs(v) >= 100 ? String(Math.round(v)) : this._fmt(b, v).replace("+", ""));
    this._setSeg(segTxt);
    el.unitLbl.textContent = (b.unit || "").toUpperCase();
    const pi = this._currentPreset();
    const isFlat = r.bands.every((bb, i) => Math.abs((vals[i] ?? 0) - clamp(0, bb.min, bb.max)) < bb.step / 2);
    const presetName = pi >= 0 ? r.presets.list[pi].name : (r.presets.kind === "values" || r.presets.kind === "none") ? (isFlat ? "FLAT" : "CUSTOM") : "";
    let l1, l2;
    if (this._flash && Date.now() < this._flash.until) {
      l1 = this._flash.text;
      l2 = this._flash.sub ?? (presetName ? `MEMORY ${presetName}` : "");
    } else {
      l1 = `${b.label}${b.hz ? " HZ" : ""}`;
      const who = mp?.attributes?.friendly_name || "";
      l2 = standby ? "STANDBY" : [presetName, who].filter(Boolean).join(" · ");
    }
    if (el.l1.textContent !== l1) el.l1.textContent = l1;
    if (el.l2.textContent !== l2) el.l2.textContent = l2;
    this._ind("flat", isFlat);
    this._ind("preset", pi >= 0);
    this._ind("play", mp?.state === "playing");
    this._ind("mute", mp?.attributes?.is_volume_muted);
    r.switches.forEach((s, i) => {
      const on = this._st(s.entity)?.state === "on";
      const ind = this.shadowRoot.querySelector(`[data-swind="${i}"]`);
      if (ind) ind.classList.toggle("on", on);
      this.shadowRoot.querySelector(`[data-sw="${i}"] .led`)?.classList.toggle("on", on);
    });
    this.shadowRoot.querySelectorAll("[data-preset]").forEach((btn) =>
      btn.querySelector(".led").classList.toggle("on", Number(btn.dataset.preset) === pi));
    const flatLed = this.shadowRoot.querySelector('[data-led="flat"]');
    if (flatLed) flatLed.classList.toggle("on", isFlat);
    if (this._presetSel) this._presetSel.setValue(pi, false);

    // curve
    this._gains = r.bands.map((bb, i) => this._norm(bb, vals[i] ?? 0) - this._zero(bb));
    this._drawCurve(vals);

    // knob
    if (el.dimple) el.dimple.style.transform = `rotate(${-150 + this._knobValue() * 300}deg)`;

    // analyser
    this._playing = !c.entity ? !!c.demo_playing : mp?.state === "playing";
    if (c.show_spectrum !== false || c.vu_meter !== "off") this._ensureSpectrum();
  }

  /** Display and indicators when the card is only a peak level meter (show_eq: false). */
  _updateMeterOnly(mp, standby) {
    const c = this._config, r = this._r, el = this._el, a = mp?.attributes || {};
    let l1, l2;
    if (this._flash && Date.now() < this._flash.until) {
      l1 = this._flash.text;
      l2 = this._flash.sub ?? "";
    } else {
      l1 = a.media_title || a.friendly_name || "PEAK LEVEL";
      l2 = standby ? "STANDBY" : [a.media_artist, a.media_title ? a.friendly_name : ""].filter(Boolean).join(" · ");
    }
    if (el.l1.textContent !== l1) el.l1.textContent = l1;
    if (el.l2.textContent !== l2) el.l2.textContent = l2;
    el.unitLbl.textContent = "DB";
    if (!this._specTimer) this._setSeg("--");
    this._ind("play", mp?.state === "playing");
    this._ind("mute", a.is_volume_muted);
    r.switches.forEach((s, i) => {
      const on = this._st(s.entity)?.state === "on";
      this.shadowRoot.querySelector(`[data-swind="${i}"]`)?.classList.toggle("on", on);
      this.shadowRoot.querySelector(`[data-sw="${i}"] .led`)?.classList.toggle("on", on);
    });
    this._gains = [];
    if (el.dimple) el.dimple.style.transform = `rotate(${-150 + this._knobValue() * 300}deg)`;
    this._playing = !c.entity ? !!c.demo_playing : mp?.state === "playing";
    this._ensureSpectrum();
  }

  _bandX(i) { return ((i + 0.5) / this._r.bands.length) * 100; }

  _drawCurve(vals) {
    const r = this._r, el = this._el;
    if (!el.path) return;
    const pts = r.bands.map((b, i) => [this._bandX(i), (1 - this._norm(b, vals[i] ?? 0)) * 100]);
    const all = [[0, pts[0][1]], ...pts, [100, pts[pts.length - 1][1]]];
    let d = `M${all[0][0]},${all[0][1]}`;
    for (let i = 0; i < all.length - 1; i++) { // Catmull-Rom → Bézier for a smooth EQ curve
      const p0 = all[i - 1] || all[i], p1 = all[i], p2 = all[i + 1], p3 = all[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(2)},${c1[1].toFixed(2)} ${c2[0].toFixed(2)},${c2[1].toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
    }
    el.path.setAttribute("d", d);
    const z = (1 - this._zero(r.bands[0])) * 100;
    el.zero.setAttribute("d", `M0,${z} L100,${z}`);
    el.dots.forEach((dot, i) => {
      dot.style.left = `${pts[i][0]}%`;
      dot.style.top = `${pts[i][1]}%`;
      dot.classList.toggle("sel", i === this._sel);
    });
  }

  /** EQ gain (-0.5 … 0.5) at position x (0 … 1) across the analyser, interpolated between bands. */
  _gainAt(x) {
    const g = this._gains || [], n = g.length;
    if (!n) return 0;
    const f = x * n - 0.5;
    if (f <= 0) return g[0];
    if (f >= n - 1) return g[n - 1];
    const i = Math.floor(f), t = f - i;
    return g[i] * (1 - t) + g[i + 1] * t;
  }

  /* ---------------- spectrum analyser (decorative, follows the EQ curve) ---------------- */

  _ensureSpectrum() {
    if (!this._specTimer && (this._el?.cols?.length || this._el?.vu?.length)) this._startSpectrum();
  }

  _startSpectrum() {
    const led = this._config.analyzer_style === "led";
    this._el.ana.classList.toggle("idle", !this._playing);
    this._specTimer = setInterval(() => {
      const cols = this._el.cols, n = cols.length, playing = this._playing;
      if (!this._el.unit?.isConnected) { this._stopSpectrum(); return; }
      let busy = this._updateVu(playing);
      this._el.ana.classList.toggle("idle", !playing);
      const t = Date.now() / 1000;
      const pitch = 4, H = cols[0]?.clientHeight || 58, segs = Math.max(4, Math.floor(H / pitch));
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) / n, g = this._gainAt(x);
        let target;
        if (playing) {
          const shape = 0.9 - x * 0.45;
          const beat = Math.max(0, Math.sin(t * 7.5)) ** 6 * (x < 0.3 ? 0.35 : 0.1);
          target = clamp((shape * (0.35 + Math.random() * 0.55) + beat) * (1 + g * 1.3), 0, 1);
        } else {
          target = led ? clamp(0.5 + g * 0.9, 0.06, 1) : 0; // LED style shows the EQ curve when idle
        }
        const lv = this._levels[i];
        const nl = playing ? (target > lv ? lv + (target - lv) * 0.7 : lv * 0.82) : lv + (target - lv) * 0.35;
        this._levels[i] = nl;
        if (playing && nl >= this._peaks[i]) this._peaks[i] = nl;
        else this._peaks[i] = Math.max(0, this._peaks[i] - 0.025);
        if (!playing && this._peaks[i] < nl) this._peaks[i] = 0;
        if (Math.abs(nl - target) > 0.004 || this._peaks[i] > 0.01) busy = true;
        const col = cols[i], lit = col.firstElementChild, pk = col.lastElementChild;
        if (led) {
          const on = Math.round(nl * segs);
          lit.style.clipPath = `inset(${Math.max(0, H - on * pitch)}px 0 0 0)`;
          const ps = Math.round(this._peaks[i] * segs);
          pk.style.opacity = playing && ps > on ? 1 : 0;
          pk.style.bottom = `${Math.max(0, ps - 1) * pitch}px`;
          const frac = ps / segs;
          pk.classList.toggle("red", frac > 0.86);
          pk.classList.toggle("amber", frac > 0.62 && frac <= 0.86);
        } else {
          lit.style.height = `${nl * 100}%`;
          pk.style.bottom = `calc(${this._peaks[i] * 100}% - 2px)`;
          pk.style.opacity = this._peaks[i] > 0.02 ? 1 : 0;
        }
      }
      if (!playing && !busy) this._stopSpectrum();
    }, 70);
  }

  /** Peak level meter: fast attack, slow release and peak hold, for the L and R channels. */
  _updateVu(playing) {
    const bars = this._el.vu;
    if (!bars?.length) return false;
    const t = Date.now() / 1000;
    let busy = false;
    const avg = this._levels.length ? this._levels.reduce((a, b) => a + b, 0) / this._levels.length : 0;
    this._vu.forEach((m, ch) => {
      let target = 0;
      if (playing) {
        const beat = Math.max(0, Math.sin(t * 7.5 + ch * 0.4)) ** 4 * 0.22;
        const g = this._gainAt(ch ? 0.65 : 0.35) * 0.35;
        target = clamp(0.42 + avg * 0.35 + beat + g + (Math.random() - 0.5) * 0.22, 0, 1);
      }
      m.lv = target > m.lv ? target : Math.max(target, m.lv - 0.035);
      if (m.lv >= m.pk) { m.pk = m.lv; m.hold = 14; }
      else if (m.hold > 0) m.hold--;
      else m.pk = Math.max(0, m.pk - 0.02);
      if (m.lv > 0.005 || m.pk > 0.005) busy = true;
      const db = -24 + m.lv * 30, pdb = -24 + m.pk * 30;
      let peakIdx = -1;
      VU_SEGS.forEach((s, i) => { if (s <= pdb) peakIdx = i; });
      bars[ch].forEach((el, i) => el.classList.toggle("on", VU_SEGS[i] <= db || (i === peakIdx && m.pk > 0.02)));
    });
    if (!this._eq) { // the seven-segment display shows the peak level of the louder channel
      const pk = Math.max(this._vu[0].pk, this._vu[1].pk);
      const d = Math.round(-24 + pk * 30);
      this._setSeg(pk < 0.14 ? "--" : d > 0 ? String(d) : d === 0 ? "0" : `-${Math.abs(d)}`);
    }
    return busy;
  }

  _stopSpectrum() { clearInterval(this._specTimer); this._specTimer = null; }
}

if (!customElements.get("vintage-eq-card")) {
  customElements.define("vintage-eq-card", VintageEqCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "vintage-eq-card")) {
  window.customCards.push({
    type: "vintage-eq-card",
    name: "Vintage EQ Card",
    description: "Late-80s graphic equalizer with slide faders, VFD display and a colored LED spectrum analyser.",
    preview: true,
    documentationURL: "https://github.com/fredrikrudin/Vintage-Eq",
  });
}

console.info(
  `%c VINTAGE-EQ-CARD %c v${VE_VERSION} `,
  "color:#7cecff;background:#111;font-weight:700;letter-spacing:2px",
  "color:#111;background:#7cecff;font-weight:700"
);
