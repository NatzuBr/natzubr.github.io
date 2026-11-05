/* =================================================================
   GENESIS — rosto vivo no card do Projeto Gênesis
   -----------------------------------------------------------------
   O rosto, as 9 expressões, os olhos, as sobrancelhas e a boca vêm
   da página original da Genesis (mesma arte e mesmo motor de desenho).
   Aqui só existe o rosto: sem chat, sem falas.

   Temperamento: simpática com os visitantes (avaliadores e empresas).
   Ela nunca fica irritada nem triste por causa do visitante.

   Reações:
   - Em repouso: olhar acolhedor e sorriso leve ("SIMPÁTICA")
   - Olhos e cabeça acompanham o cursor (ou o dedo); ela pisca sozinha
   - Card aparece pela 1ª vez → surpresa, depois sorri e dá uma piscadinha
   - De tempos em tempos → piscadinha espontânea
   - Mouse entra no card → curiosa       · Cursor perto → surpresa
   - Cursor em cima do rosto → divertida · Passa nas tags → pensativa
   - Clique/toque → ri; vários cliques seguidos → cai na risada
   - Mouse sai do card depois de brincar → "tchau" com piscadinha
   - Parada por um tempo → serena e cochila (fecha os olhos, "z")
   - Código Konami (↑ ↑ ↓ ↓ ← → ← → B A) → olhos dourados
   ================================================================= */
(() => {
  'use strict';

  const CFG = {
    sleepAfter: 25,   // segundos sem movimento até cochilar
    clicksToLaugh: 5, // cliques seguidos até ela cair na risada
    winkEvery: [14, 24], // piscadinha espontânea a cada X–Y segundos (enquanto o card está na tela)
  };

  const $ = (s) => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  let stage, face, cv, cF, label, zz, card, W = 0, H = 0, DPR = 1;

  /* ================================================================
     MOTOR DO ROSTO — trazido da página original da Genesis
     ================================================================ */
  const E = { ready: false, mx: 0, my: 0, has: false, last: 0, wt: 0, ix: 0, iy: 0, ex: [[0, 0], [0, 0]],
    blink: 0, bt: 2, hx: 0, hy: 0, ha: 0, hs: 1 };
  const SLP = { on: false, k: 0 };
  let emo = 'simpatica', emoT = 0, base = 'simpatica', mouthOpen = 0, mouthTarget = 0, giggleUntil = 0, goldUntil = 0;

  const BASE = { lid: 0, slant: 0, blid: 0, bdy: 0, brot: 0, asym: 0, smile: 0, tint: 0, tc: [0, 0, 0], ps: 1, hx: 0, hy: 0, ang: 0, sc: 1, open: 0, spark: 0, gx: 0, gy: 0 };
  const em = (o) => Object.assign({}, BASE, o);
  // As 9 expressões originais
  const EM = {
    neutra: em({}),
    curiosa: em({ lid: .04, bdy: -.007, asym: .5, smile: .15, tint: .25, tc: [120, 230, 255], ps: 1.12, hy: -2, ang: 4, sc: 1.012, spark: .35 }),
    irritada: em({ lid: .2, slant: .45, blid: .12, bdy: .007, brot: .07, smile: -.55, tint: .7, tc: [255, 20, 50], ps: .85, hy: 3, sc: 1.035 }),
    triste: em({ lid: .24, slant: -.55, bdy: .002, brot: -.08, smile: -.9, tint: .3, tc: [120, 100, 255], ps: 1.08, hy: 6, ang: -2.5, sc: .985, gy: .55 }),
    divertida: em({ lid: .1, blid: .42, bdy: -.005, brot: -.02, smile: 1, tint: .3, tc: [150, 255, 230], hy: -3, ang: -3.5, sc: 1.012, spark: .9 }),
    surpresa: em({ bdy: -.016, tint: .2, tc: [255, 255, 255], ps: .75, hy: -5, sc: 1.05, open: .6, spark: .6 }),
    curtindo: em({ lid: .3, blid: .28, bdy: -.005, brot: -.03, smile: .8, tint: .3, tc: [255, 205, 90], ps: 1.06, hy: -1, sc: 1.015, spark: .8 }),
    serena: em({ lid: .42, blid: .12, bdy: -.002, brot: -.02, smile: .35, tint: .22, tc: [140, 170, 255], ps: 1.05, hy: 1, ang: -1.5, spark: .3, gy: .15 }),
    pensativa: em({ lid: .1, blid: .05, bdy: -.003, brot: .02, asym: .65, smile: -.15, tint: .2, tc: [160, 190, 255], ps: .95, hy: -1, ang: 4.5, gx: .65, gy: -.7 }),
  };
  // Expressão de repouso para o evento: olhar acolhedor e sorriso leve
  EM.simpatica = em({ lid: .04, blid: .22, bdy: -.004, brot: -.015, smile: .5, tint: .15, tc: [120, 235, 255], hy: -1, ang: -1, sc: 1.01, spark: .55 });
  const LABEL = { simpatica: 'SIMPÁTICA' };
  const WINK = { i: 1, t: 0, d: .5, next: 0 }; // piscadinha
  const GOLD = em({ lid: .3, blid: .28, bdy: -.005, brot: -.03, smile: .9, tint: .9, tc: [255, 196, 70], ps: 1.06, hy: -1, sc: 1.03, spark: 1 });
  const ST = Object.assign({}, BASE, { tc: [0, 0, 0] });
  const SV = {}, MX = { br: 0, v: 0, t: 6 };

  // Coordenadas medidas na imagem original (760 px). Olho direito = espelho do esquerdo.
  const N7 = (v) => v / 760;
  const EU = [[213, 344], [225, 344], [240, 345], [255, 345.5], [275, 347], [292, 352], [305, 360], [316, 370], [325, 382]];
  const EL = [[213, 344], [225, 352], [240, 364], [255, 373], [268, 377], [290, 378], [310, 378.5], [325, 382]];
  const EMID = (.3581 + .6428) / 2, MCX = 380.3;
  const IRIS = [[N7(271), N7(356.5)], [2 * EMID - N7(271), N7(355.5)]], IR = N7(21.5);
  function plY(pl, x) { for (let k = 1; k < pl.length; k++) if (x <= pl[k][0] || k === pl.length - 1) { const a = pl[k - 1], b = pl[k], t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; } }
  function smooth(a) { for (let r = 0; r < 3; r++) { const b = a.slice(); for (let k = 1; k < a.length - 1; k++) b[k] = (a[k - 1] + 2 * a[k] + a[k + 1]) / 4; a = b; } return a; }
  const NS = 34, EP = [0, 1].map((i) => {
    const xs = [], up = [], lo = [];
    for (let k = 0; k < NS; k++) { const x = 213 + 112 * k / (NS - 1), dy = i ? -1 : 0; xs.push(i ? 2 * EMID - N7(x) : N7(x)); up.push(N7(plY(EU, x) + 1.5 + dy)); lo.push(N7(plY(EL, x) - 1.5 + dy)); }
    return { xs, up: smooth(up), lo: smooth(lo) };
  });
  const mix = (a, b, t) => a.map((v, k) => Math.round(v + (b[k] - v) * t));
  const rgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  function crop(o, S, x, y, w, h) { const c = document.createElement('canvas'); c.width = Math.round(w * S); c.height = Math.round(h * S); c.getContext('2d').drawImage(o, x * S, y * S, w * S, h * S, 0, 0, c.width, c.height); return c; }
  function feather(c, l, r, t, b) {
    const q = c.getContext('2d'), w = c.width, h = c.height; q.globalCompositeOperation = 'destination-in';
    let g = q.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(l, '#000'); g.addColorStop(1 - r, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, w, h);
    g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(t, '#000'); g.addColorStop(1 - b, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, w, h);
    q.globalCompositeOperation = 'source-over'; return c;
  }
  // apaga as linhas brilhantes de uma região (erosão + desfoque) para servir de fundo limpo
  function clean(c, r) {
    const q = c.getContext('2d'), w = c.width, h = c.height, id = q.getImageData(0, 0, w, h), d = id.data, t = new Uint8ClampedArray(d.length);
    const pass = (src, dst, dx, dy, Rr, mn) => {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let a = mn ? 255 : 0, b = a, cc = a, n = 0;
        for (let k = -Rr; k <= Rr; k++) {
          const xx = Math.min(w - 1, Math.max(0, x + k * dx)), yy = Math.min(h - 1, Math.max(0, y + k * dy)), i = (yy * w + xx) * 4;
          if (mn) { if (src[i] < a) a = src[i]; if (src[i + 1] < b) b = src[i + 1]; if (src[i + 2] < cc) cc = src[i + 2]; } else { a += src[i]; b += src[i + 1]; cc += src[i + 2]; n++; }
        }
        const o = (y * w + x) * 4; if (mn) { dst[o] = a; dst[o + 1] = b; dst[o + 2] = cc; } else { dst[o] = a / n; dst[o + 1] = b / n; dst[o + 2] = cc / n; } dst[o + 3] = 255;
      }
    };
    pass(d, t, 1, 0, r, 1); pass(t, d, 0, 1, r, 1); for (let k = 0; k < 2; k++) { pass(d, t, 1, 0, r, 0); pass(t, d, 0, 1, r, 0); }
    q.putImageData(id, 0, 0); return c;
  }
  function initFx() {
    const nw = face.naturalWidth; if (!nw || E.ready) return;
    const o = document.createElement('canvas'); o.width = o.height = nw; o.getContext('2d').drawImage(face, 0, 0); const S = nw / 760;
    // sobrancelhas: fundo limpo + traço original que pode subir, descer e girar
    E.brw = [[182, 282, 170, 56, 196, 300], [2 * MCX - 352, 281, 170, 56, 2 * MCX - 196, 299]].map(([x, y, w, h, px, py]) => ({ x, y, w, h, px, py,
      bg: feather(clean(crop(o, S, x, y, w, h), Math.round(5 * S)), .12, .12, .22, .22), fg: feather(crop(o, S, x, y, w, h), .12, .12, .22, .3) }));
    // boca: fundo limpo + lábios separados
    E.mo = { x: 300, y: 520, w: 162, h: 76, uy: 520, uh: 28, ly: 547, lh: 49, S,
      bg: feather(clean(crop(o, S, 300, 520, 162, 76), Math.round(7 * S)), .1, .1, .2, .2),
      up: feather(crop(o, S, 300, 520, 162, 28), .06, .06, .35, .02), lo: feather(crop(o, S, 300, 547, 162, 49), .06, .06, .02, .32) };
    E.ready = true;
  }
  function eyePath(xs, a, b, fw) { cF.beginPath(); cF.moveTo(xs[0] * fw, a[0] * fw); for (let k = 1; k < xs.length; k++) cF.lineTo(xs[k] * fw, a[k] * fw); for (let k = xs.length - 1; k >= 0; k--) cF.lineTo(xs[k] * fw, b[k] * fw); cF.closePath(); }
  function lidLine(xs, ys, fw, a) {
    cF.save(); cF.globalAlpha *= a; cF.lineCap = 'round'; cF.lineJoin = 'round';
    cF.strokeStyle = 'rgba(70,215,255,.92)'; cF.lineWidth = Math.max(1, fw * N7(2.6)); cF.shadowColor = 'rgba(40,180,255,.95)'; cF.shadowBlur = fw * N7(7);
    cF.beginPath(); xs.forEach((x, k) => k ? cF.lineTo(x * fw, ys[k] * fw) : cF.moveTo(x * fw, ys[k] * fw)); cF.stroke(); cF.restore();
  }
  function drawEye(i, fw, cl, slant, bot, gx, gy, tint, tc, ps, spark) {
    const P = EP[i], U = [], L = []; let mx = 0;
    for (let k = 0; k < NS; k++) {
      const u = k / (NS - 1), a = P.up[k], b = P.lo[k], h = b - a,
        c = Math.max(0, Math.min(1, cl + slant * (u - .5) * .9)), lb = Math.min(1, bot * (.3 + .7 * Math.sin(Math.PI * u)) * .65);
      let y1 = a + h * c, y2 = b - h * lb; if (y1 > y2) y1 = y2; U.push(y1); L.push(y2); if (c > mx) mx = c;
    }
    const cx = (IRIS[i][0] + gx) * fw, cy = (IRIS[i][1] + gy) * fw, Rr = IR * fw,
      x0 = Math.min(P.xs[0], P.xs[NS - 1]) * fw - 4, x1 = Math.max(P.xs[0], P.xs[NS - 1]) * fw + 4, y0 = Math.min(...P.up) * fw - 4, y9 = Math.max(...P.lo) * fw + 4;
    cF.save();
    eyePath(P.xs, P.up, P.lo, fw); cF.clip();
    // pele da pálpebra (aparece onde o olho fecha)
    let g = cF.createLinearGradient(0, y0, 0, y9); g.addColorStop(0, 'rgb(0,30,64)'); g.addColorStop(1, 'rgb(0,18,40)');
    cF.fillStyle = g; cF.fillRect(x0, y0, x1 - x0, y9 - y0);
    eyePath(P.xs, U, L, fw); cF.clip();
    // fundo do olho, iluminado pela íris
    const glow = mix([0, 70, 150], tc, tint * .6);
    g = cF.createRadialGradient(cx, cy, Rr * .7, cx, cy, Rr * 3.4); g.addColorStop(0, rgba(glow, 1)); g.addColorStop(1, 'rgb(0,9,24)'); cF.fillStyle = g; cF.fillRect(x0, y0, x1 - x0, y9 - y0);
    // íris
    const c1 = mix([90, 245, 255], tc, tint), c2 = mix([20, 185, 252], tc, tint), c3 = mix([2, 128, 232], tc, tint * .9), rim = mix([80, 232, 255], tc, tint), core = mix([228, 255, 255], tc, tint * .35);
    g = cF.createRadialGradient(cx, cy - Rr * .12, 0, cx, cy, Rr);
    g.addColorStop(0, rgba(core, 1)); g.addColorStop(Math.min(.5, .2 * ps), rgba(c1, 1)); g.addColorStop(Math.min(.75, .48 * ps), rgba(c2, 1)); g.addColorStop(.86, rgba(c3, 1)); g.addColorStop(1, rgba(c3, 1));
    cF.fillStyle = g; cF.beginPath(); cF.arc(cx, cy, Rr, 0, 6.2832); cF.fill();
    cF.save(); cF.strokeStyle = rgba(rim, .95); cF.lineWidth = Rr * .1; cF.shadowColor = rgba(rim, .9); cF.shadowBlur = Rr * .5; cF.beginPath(); cF.arc(cx, cy, Rr * .95, 0, 6.2832); cF.stroke(); cF.restore();
    cF.globalCompositeOperation = 'lighter';
    g = cF.createRadialGradient(cx, cy - Rr * .1, 0, cx, cy - Rr * .1, Rr * .6 * ps); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); cF.fillStyle = g; cF.fillRect(cx - Rr, cy - Rr * 1.1, Rr * 2, Rr * 2);
    if (spark > .03) {
      const d = (x, y, r, a) => { const h = cF.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, 'rgba(255,255,255,' + a.toFixed(2) + ')'); h.addColorStop(1, 'rgba(255,255,255,0)'); cF.fillStyle = h; cF.fillRect(x - r, y - r, r * 2, r * 2); };
      d(cx - Rr * .38, cy - Rr * .3, Rr * .22, .85 * spark); d(cx + Rr * .3, cy + Rr * .32, Rr * .1, .55 * spark);
    }
    cF.globalCompositeOperation = 'source-over';
    // sombra da pálpebra superior sobre o olho
    cF.strokeStyle = 'rgba(0,6,18,.6)'; cF.lineWidth = Rr * .4; cF.beginPath(); P.xs.forEach((x, k) => k ? cF.lineTo(x * fw, U[k] * fw) : cF.moveTo(x * fw, U[k] * fw)); cF.stroke();
    cF.restore();
    // contorno novo das pálpebras quando se movem
    if (mx > .03) lidLine(P.xs, U, fw, Math.min(1, (mx - .03) * 6));
    if (bot > .04) lidLine(P.xs, L, fw, Math.min(.8, (bot - .04) * 4));
  }
  function drawBrow(i, fw, dy, rot) {
    const B = E.brw[i], f = fw / 760;
    cF.drawImage(B.bg, B.x * f, B.y * f, B.w * f, B.h * f);
    cF.save(); cF.translate(B.px * f, B.py * f + dy); cF.rotate(rot); cF.translate(-B.px * f, -B.py * f); cF.drawImage(B.fg, B.x * f, B.y * f, B.w * f, B.h * f); cF.restore();
  }
  function drawMouth(fw, sm, op) {
    const Mo = E.mo, f = fw / 760, S = Mo.S, N = 54, sw = Mo.w / N, hw = 63, wid = 1 + .05 * Math.max(0, sm);
    const prof = (u) => Math.pow(Math.max(0, 1 - u * u), .6), curve = (u) => { const a = Math.min(1.25, Math.abs(u)); return -sm * 10 * a * a + sm * 2; };
    const dU = (u) => curve(u) - op * .22 * prof(u), dL = (u) => curve(u) + op * prof(u);
    cF.drawImage(Mo.bg, Mo.x * f, Mo.y * f, Mo.w * f, Mo.h * f);
    if (op > .3) {
      cF.beginPath(); for (let k = 0; k <= 40; k++) { const u = -1 + k / 20; cF[k ? 'lineTo' : 'moveTo']((MCX + u * hw * wid) * f, (547.5 + dU(u)) * f); }
      for (let k = 40; k >= 0; k--) { const u = -1 + k / 20; cF.lineTo((MCX + u * hw * wid) * f, (548.5 + dL(u)) * f); }
      cF.closePath(); cF.fillStyle = 'rgb(0,4,12)'; cF.fill();
    }
    for (let k = 0; k < N; k++) {
      const x0 = Mo.x + k * sw, u = (x0 + sw / 2 - MCX) / hw, X = (MCX + (x0 - MCX) * wid) * f, w = (sw * wid + .7) * f;
      cF.drawImage(Mo.up, k * sw * S, 0, sw * S, Mo.up.height, X, (Mo.uy + dU(u)) * f, w, Mo.uh * f);
      cF.drawImage(Mo.lo, k * sw * S, 0, sw * S, Mo.lo.height, X, (Mo.ly + dL(u)) * f, w, Mo.lh * f);
    }
  }

  /* --- um quadro do rosto (adaptado de face2 da página original) --- */
  function render(dt) {
    const now = performance.now(), tt = now / 1000, fw = face.offsetWidth, W2 = fw / 2;
    const mv = fw / 600; // a original foi feita para um rosto de ~600 px; aqui os movimentos são proporcionais

    if (emo !== base && !SLP.on) { emoT -= dt; if (emoT <= 0) setEmo(base, 0); }
    const T = now < goldUntil ? GOLD : EM[emo];
    const kk = Math.min(1, dt * 6);
    // mola levemente sub-amortecida: transições vivas, com um pequeno "assentar"
    for (const k in T) { if (typeof T[k] !== 'number') continue; const v = SV[k] || 0, a = 121 * (T[k] - ST[k]) - 15.8 * v; SV[k] = v + a * dt; ST[k] += SV[k] * dt; }
    // micro-expressões: levantadas rápidas de sobrancelha
    MX.t -= dt; if (MX.t <= 0) { MX.t = R(5, 13); if (!reduce && !SLP.on && (emo === 'neutra' || emo === 'curiosa' || emo === 'curtindo')) MX.v = -.009; }
    MX.v *= Math.exp(-dt * 5); MX.br += (MX.v - MX.br) * Math.min(1, dt * 18);
    for (let i = 0; i < 3; i++) ST.tc[i] += (T.tc[i] - ST.tc[i]) * kk;
    if (E.has && now - E.last > 4000) E.has = false;
    if (WINK.t > 0) WINK.t -= dt;
    if (!SLP.on && now > WINK.next && WINK.next) { wink(); WINK.next = now + R(CFG.winkEvery[0], CFG.winkEvery[1]) * 1000; }
    E.wt -= dt; if (E.wt <= 0) { E.wt = R(1.2, 2.8); E.ix = R(-.8, .8); E.iy = R(-.5, .5); }

    // cabeça: flutua, respira, vira em direção ao cursor e muda com a emoção
    const sr = stage.getBoundingClientRect();
    const cx0 = face.offsetLeft + W2, cy0 = face.offsetTop + W2;
    let px = 0, py = 0;
    if (E.has) { px = clamp((E.mx - sr.left - cx0) / (innerWidth * .5), -1, 1); py = clamp((E.my - sr.top - cy0) / (innerHeight * .5), -1, 1); }
    const kh = Math.min(1, dt * 4), m = reduce ? .3 : 1;
    E.hx += (((Math.sin(tt * .7) * 3 + px * 14 + ST.hx) * mv * m) - E.hx) * kh;
    E.hy += (((Math.sin(tt * 1.1) * 2.5 + py * 8 + ST.hy) * mv * m) - E.hy) * kh;
    E.ha += (((Math.sin(tt * .5) * .6 + px * 3) * m + ST.ang) - E.ha) * kh;
    E.hs = (1 + Math.sin(tt * 1.6) * .003) * ST.sc;
    face.style.transform = 'translate(' + E.hx + 'px,' + E.hy + 'px) rotate(' + E.ha + 'deg) scale(' + E.hs + ')';

    cF.setTransform(DPR, 0, 0, DPR, 0, 0);
    cF.clearRect(0, 0, W, H);
    if (!E.ready) return;

    E.bt -= dt; if (E.bt <= 0 && E.blink <= 0 && !SLP.on) { E.blink = .16; E.bt = Math.random() < .2 ? .28 : R(2.5, 6); }
    let bl = 0; if (E.blink > 0) { E.blink -= dt; bl = Math.sin(Math.min(1, Math.max(0, 1 - E.blink / .16)) * Math.PI); }

    cF.save();
    cF.translate(cx0 + E.hx, cy0 + E.hy); cF.rotate(E.ha * Math.PI / 180); cF.scale(E.hs, E.hs); cF.translate(-W2, -W2);
    // sobrancelhas
    for (let i = 0; i < 2; i++) {
      const bd = ST.bdy + (i ? -ST.asym * .011 : ST.asym * .002) + MX.br;
      if (Math.abs(bd) > .0004 || Math.abs(ST.brot) > .002) drawBrow(i, fw, bd * fw, ST.brot * (i ? -1 : 1));
    }
    // olhos
    SLP.k += ((SLP.on ? 1 : 0) - SLP.k) * Math.min(1, dt * (SLP.on ? 1.1 : 4));
    const lidCap = SLP.k > .9 ? 1 : .92;
    const lid0 = Math.min(lidCap, Math.max(SLP.k, ST.lid));
    for (let i = 0; i < 2; i++) {
      const ex = IRIS[i][0] * fw, ey = IRIS[i][1] * fw;
      let tx = E.ix, ty = E.iy;
      if (E.has) {
        const dx = E.mx - sr.left - (cx0 + E.hx + (ex - W2) * E.hs), dy = E.my - sr.top - (cy0 + E.hy + (ey - W2) * E.hs), d = Math.hypot(dx, dy) || 1, mm = Math.min(1, d / (fw * .35));
        tx = dx / d * mm; ty = dy / d * mm;
      }
      tx = clamp(tx + ST.gx * (E.has ? .35 : 1), -1, 1); ty = clamp(ty + ST.gy * (E.has ? .35 : 1), -1, 1); tx += Math.sin(tt * 17 + i) * .02;
      const e = E.ex[i], k2 = Math.min(1, dt * 16); e[0] += (tx - e[0]) * k2; e[1] += (ty - e[1]) * k2;
      let wk = 0;
      if (WINK.t > 0 && i === WINK.i) wk = Math.sin(Math.min(1, 1 - WINK.t / WINK.d) * Math.PI);
      const cl = Math.min(1, Math.max(wk, lid0 + (1 - lid0) * bl + Math.max(0, e[1]) * .12 * (1 - bl)));
      drawEye(i, fw, cl, ST.slant * (1 - bl), Math.max(0, ST.blid) * (1 - bl), e[0] * N7(11), e[1] * N7(3.5), Math.max(0, ST.tint), ST.tc, ST.ps, Math.max(0, ST.spark));
    }
    // boca: curvatura (sorriso/tristeza) e abertura (surpresa, risada)
    mouthTarget = now < giggleUntil ? .25 + .35 * Math.abs(Math.sin(now / 70)) : 0;
    mouthOpen += (mouthTarget - mouthOpen) * Math.min(1, dt * 16);
    const op = Math.max(mouthOpen, ST.open, 0) * 14, sm = ST.smile;
    if (Math.abs(sm) > .02 || op > .3) drawMouth(fw, sm, op);
    cF.restore();
  }

  /* ================================================================
     REAÇÕES AO VISITANTE
     ================================================================ */
  function setEmo(e, hold = 2.5) {
    if (!EM[e]) e = 'neutra';
    if (e !== emo && E.blink <= 0 && !reduce) E.blink = .16;
    emo = e; emoT = hold;
    if (label) label.textContent = SLP.on ? 'COCHILANDO' : (LABEL[e] || e.toUpperCase());
    if (card) card.dataset.emo = e;
  }
  const setBase = (e) => { base = e; if (emoT <= 0) setEmo(e, 0); };
  const giggle = (s) => { giggleUntil = performance.now() + s * 1000; };
  // piscadinha: fecha um olho, sorri
  function wink() {
    if (SLP.on || reduce) return;
    WINK.i = Math.random() < .5 ? 0 : 1; WINK.t = WINK.d;
    if (emoT <= 0 || emo === base) setEmo('divertida', 1.3);
  }

  let lastActive = performance.now(), sleptAt = 0, visible = false;
  function sleep() {
    if (SLP.on) return;
    SLP.on = true; sleptAt = performance.now(); zz.hidden = false;
    setEmo('serena', 0); label.textContent = 'COCHILANDO';
  }
  function wake() {
    if (!SLP.on) return;
    SLP.on = false; zz.hidden = true;
    if (performance.now() - sleptAt > 3000) { setEmo('surpresa', .8); setTimeout(() => { setEmo('divertida', 1.8); wink(); }, 800); }
    else setEmo(base, 0);
  }
  const active = () => { lastActive = performance.now(); wake(); };

  // área do rosto (elipse da cabeça) em coordenadas da tela
  function headHit(x, y) {
    const r = face.getBoundingClientRect();
    const cx = r.left + r.width * .494, cy = r.top + r.height * .478;
    return Math.hypot((x - cx) / (r.width * .27), (y - cy) / (r.height * .4));
  }

  let near = false, over = false, played = false, clicks = [];
  function onPointer(e) {
    E.mx = e.clientX; E.my = e.clientY; E.has = true; E.last = performance.now();
    active();
    if (!visible) return;
    const d = headHit(e.clientX, e.clientY);
    const isOver = d < 1, isNear = d < 1.7;
    if (isOver && !over) { setEmo('divertida', 1.8); setBase('divertida'); played = true; }
    else if (!isOver && over) setBase(card.matches(':hover') ? 'curiosa' : 'simpatica');
    if (isNear && !near && !isOver) setEmo('surpresa', .9);
    over = isOver; near = isNear;
  }
  function onClick(e) {
    if (headHit(e.clientX, e.clientY) > 1.15) return;
    active(); played = true;
    const t = performance.now();
    clicks = clicks.filter((c) => t - c < 4000); clicks.push(t);
    if (clicks.length >= CFG.clicksToLaugh) {
      clicks = []; setEmo('curtindo', 2.4); giggle(1.6); // cai na risada
      setTimeout(wink, 1700);
      return;
    }
    setEmo(pick(['divertida', 'curtindo', 'divertida', 'surpresa']), 1.8);
    giggle(.9);
  }

  function watch() {
    addEventListener('pointermove', onPointer, { passive: true });
    addEventListener('pointerdown', onPointer, { passive: true });
    document.addEventListener('pointerleave', () => { E.has = false; });
    addEventListener('scroll', active, { passive: true });
    addEventListener('keydown', active);
    stage.addEventListener('click', onClick);

    card.addEventListener('pointerenter', () => setBase('curiosa'));
    card.addEventListener('pointerleave', () => {
      near = over = false; setBase('simpatica');
      if (played) { played = false; setTimeout(wink, 150); } // "tchau!" com uma piscadinha
    });
    card.querySelectorAll('.tags li').forEach((li) =>
      li.addEventListener('pointerenter', () => { if (emoT <= 0) setEmo('pensativa', 1.4); }));

    let seenOnce = false;
    new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (!visible) return;
      lastActive = performance.now();
      if (!seenOnce) { seenOnce = true; setEmo('surpresa', .9); setTimeout(() => { setEmo('divertida', 2.2); giggle(.6); wink(); }, 900); }
      if (!WINK.next) WINK.next = performance.now() + R(CFG.winkEvery[0], CFG.winkEvery[1]) * 1000;
      else if (!SLP.on) setEmo('curiosa', 1.5);
    }, { threshold: .35 }).observe(stage);

    let hiddenAt = 0;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { hiddenAt = performance.now(); return; }
      last = performance.now();
      if (hiddenAt && performance.now() - hiddenAt > 15000) { SLP.on = false; zz.hidden = true; setEmo('divertida', 2); wink(); }
    });

    // código Konami
    const K = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
    let ki = 0;
    addEventListener('keydown', (e) => {
      if (/input|textarea/i.test(document.activeElement.tagName)) return;
      const k = e.key.toLowerCase();
      ki = k === K[ki] ? ki + 1 : (k === K[0] ? 1 : 0);
      if (ki === K.length) {
        ki = 0; goldUntil = performance.now() + 10000; setEmo('curtindo', 10); giggle(1);
        document.documentElement.classList.add('gx-god');
        setTimeout(() => document.documentElement.classList.remove('gx-god'), 10000);
      }
    });
  }

  /* --- tamanho do canvas --- */
  function fit() {
    const r = stage.getBoundingClientRect();
    DPR = Math.min(matchMedia('(pointer: coarse)').matches ? 1.5 : 2, devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  }

  /* --- laço --- */
  let last = performance.now();
  function frame() {
    const t = performance.now();
    const dt = Math.min(.05, (t - last) / 1000); // evita "tudo de uma vez" ao voltar da aba
    last = t;
    if (!SLP.on && visible && t - lastActive > CFG.sleepAfter * 1000) sleep();
    if (visible) render(dt);
    requestAnimationFrame(frame);
  }

  function init() {
    stage = $('#gxStage'); face = $('#gxFace'); cv = $('#gxFx'); card = $('.genesis');
    if (!stage || !face || !cv) return;
    cF = cv.getContext('2d'); label = $('#gxEmo'); zz = $('#gxZz');
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(stage); else addEventListener('resize', fit);
    const ready = () => { try { initFx(); } catch (err) { console.warn('Genesis: expressões indisponíveis', err); } };
    face.addEventListener('load', ready);
    face.src = window.GENESIS_FACE || 'assets/genesis-face.webp';
    if (face.complete && face.naturalWidth) ready();
    watch();
    setEmo('simpatica', 0);
    requestAnimationFrame(frame);
    // para testar no console do navegador (F12): genesis.emo('triste'), genesis.sleep()
    window.genesis = { emo: (e) => setEmo(e, 3), sleep, wake, wink, list: Object.keys(EM) };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
