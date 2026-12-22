// Capas animadas dos repositórios (uma cena por repositório) e a "TV" das entrevistas.
// Mesma assinatura dos destaques: fn(ctx, W, H, t em ms, estado). estado.m = mouse {x, y, on}; estado.cor = cor da área.
(() => {
  const C = { seg: "#d9907f", ia: "#aaa5d6", menta: "#9fd8c4", texto: "#e9e7e2", suave: "#7d7d85", linha: "#26262c", ambar: "#d8c08c", fundo: "#121215" };
  const mono = (px, peso = 400) => `${peso} ${px}px "JetBrains Mono", monospace`;
  const tit = (px, peso = 700) => `${peso} ${px}px "Bricolage Grotesque", sans-serif`;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, k) => a + (b - a) * k;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const roundRect = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };
  const mx = (s, W, def) => (s.m.on ? s.m.x : def);
  const my = (s, H, def) => (s.m.on ? s.m.y : def);

  // rosto em pontos (do retrato) com subamostragem
  function rosto(ctx, s, ox, oy, larg, opts = {}) {
    const P = window.RETRATO_PONTOS; if (!P) return null;
    const passo = opts.passo || Math.max(1, Math.round(P.N / (larg * 9)));
    const alt = larg / P.proporcao, r0 = Math.max(0.6, larg / 110);
    const cam = [new Path2D(), new Path2D(), new Path2D()], extra = new Path2D();
    for (let j = 0, M = Math.floor(P.N / passo); j < M; j++) {
      const i = (j * 7919) % P.N;
      let x = ox + P.hx[i] * larg, y = oy + P.hy[i] * alt; const k = P.br[i];
      if (opts.desloc) { const d = opts.desloc(P.hx[i], P.hy[i], k); if (d === null) continue; if (d) { x += d[0]; y += d[1]; if (d[2]) { extra.moveTo(x + r0, y); extra.arc(x, y, r0 * (0.5 + k), 0, 6.283); continue; } } }
      const r = r0 * (0.4 + k * 0.9), p = cam[k < 0.33 ? 0 : k < 0.66 ? 1 : 2];
      p.moveTo(x + r, y); p.arc(x, y, r, 0, 6.283);
    }
    const cores = opts.cores || ["#33403d", "#8fa8a0", "#e3ebe7"];
    cam.forEach((p, j) => { ctx.fillStyle = cores[j]; ctx.fill(p); });
    if (opts.corExtra) { ctx.fillStyle = opts.corExtra; ctx.fill(extra); }
    return { alt };
  }
  const cantos = (ctx, x, y, w, h, q, cor, lw = 2) => {
    ctx.strokeStyle = cor; ctx.lineWidth = lw;
    [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(([a, b, sx, sy]) => {
      ctx.beginPath(); ctx.moveTo(a + sx * q, b); ctx.lineTo(a, b); ctx.lineTo(a, b + sy * q); ctx.stroke();
    });
  };

  /* Willbert: reconhece o rosto, e quando "levanta as mãos" tira foto */
  function willbert(ctx, W, H, t, s) {
    const larg = Math.min(H * 0.95, W * 0.42), ox = W * 0.12 + (s.m.on ? (s.m.x / W - 0.5) * 16 : 0), oy = H * 0.04;
    const r = rosto(ctx, s, ox, oy, larg); if (!r) return;
    const ciclo = 5200, f = (t % ciclo) / ciclo;
    const conf = cl((f - 0.1) / 0.25);
    const bx = ox + larg * 0.2, by = oy + r.alt * 0.14, bw = larg * 0.6, bh = r.alt * 0.66;
    cantos(ctx, bx, by, bw, bh, 12, conf >= 1 ? C.menta : C.ia);
    // linha de varredura
    if (conf < 1) { ctx.fillStyle = rgba(C.ia, 0.35); ctx.fillRect(bx, by + bh * conf, bw, 2); }
    ctx.font = mono(11); ctx.fillStyle = conf >= 1 ? C.menta : C.suave;
    ctx.fillText(conf >= 1 ? "Victor · 98%" : "analisando…", bx, by - 6);
    const px = W * 0.62;
    ctx.fillStyle = C.suave; ctx.fillText("membros do LAOB", px, H * 0.3);
    ["Victor", "Gazziro", "Mario"].forEach((n, i) => {
      const on = i === 0 && conf >= 1;
      ctx.fillStyle = on ? C.menta : "#2a2a31"; ctx.beginPath(); ctx.arc(px + 5, H * 0.42 + i * 20, 4, 0, 7); ctx.fill();
      ctx.fillStyle = on ? C.texto : C.suave; ctx.fillText(n, px + 16, H * 0.42 + i * 20 + 4);
    });
    // flash da foto (duas mãos levantadas)
    if (f > 0.72 && f < 0.86) {
      const k = 1 - (f - 0.72) / 0.14; ctx.fillStyle = `rgba(255,255,255,${0.5 * k * k})`; ctx.fillRect(0, 0, W, H);
      ctx.font = tit(16); ctx.fillStyle = C.texto; ctx.fillText("📸 foto!", px, H * 0.88);
    }
  }

  /* Caixa de areia: relevo com curvas de nível; o mouse cava a areia */
  function areia(ctx, W, H, t, s) {
    const c = 7, nx = Math.ceil(W / c), ny = Math.ceil(H / c), tt = t / 1000;
    const morros = [[0.25, 0.45, 0.9], [0.7, 0.6, 0.8], [0.5, 0.15, 0.6], [0.85, 0.2, 0.5]];
    const cores = ["#1e3d6b", "#2c6aa0", "#4aa3c7", "#6fbf73", "#a7cc6b", "#e3cf74", "#c99257", "#8d5a3b", "#ece8df"];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = (i + 0.5) / nx, y = (j + 0.5) / ny;
      let h = 0;
      for (const [a, b, k] of morros) {
        const ax = a + Math.sin(tt * 0.3 + k * 5) * 0.06, by = b + Math.cos(tt * 0.25 + k * 3) * 0.08;
        h += k * Math.exp(-(((x - ax) * 4.2) ** 2 + ((y - by) * 2.6) ** 2));
      }
      if (s.m.on) { const dx = (i + 0.5) * c - s.m.x, dy = (j + 0.5) * c - s.m.y; h -= 0.7 * Math.exp(-(dx * dx + dy * dy) / 900); }
      const q = h * 6.5 + 1.6, k = cl(Math.floor(q), 0, cores.length - 1);
      ctx.fillStyle = cores[k];
      ctx.globalAlpha = (q - Math.floor(q)) < 0.12 ? 0.55 : 0.92;
      ctx.fillRect(i * c, j * c, c, c);
    }
    ctx.globalAlpha = 1;
  }

  /* Detetive de deepfakes: o mouse arrasta a divisória real | fake sobre o rosto */
  function deepfakeRepo(ctx, W, H, t, s) {
    const P = window.RETRATO_PONTOS; if (!P) return;
    const larg = Math.min(H * 0.98 * P.proporcao, W * 0.5), ox = (W - larg) / 2, oy = H * 0.02;
    const div = s.m.on ? s.m.x : W / 2 + Math.sin(t / 1300) * larg * 0.3;
    const g = Math.floor(t / 90);
    if (g !== s.g) { s.g = g; s.faixa = Math.random(); s.d = rnd(-6, 6); }
    rosto(ctx, s, ox, oy, larg, {
      desloc: (hx, hy) => {
        const x = ox + hx * larg; if (x < div) return 0;
        const d = Math.abs(hy - s.faixa) < 0.04 ? s.d : 0;
        return [d + 1.5, 0, true];
      },
      corExtra: C.seg,
    });
    ctx.strokeStyle = C.texto; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(div, 0); ctx.lineTo(div, H); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = mono(11, 600);
    ctx.fillStyle = C.menta; ctx.textAlign = "right"; ctx.fillText("REAL", div - 8, 18);
    ctx.fillStyle = C.seg; ctx.textAlign = "left"; ctx.fillText("FAKE", div + 8, 18); ctx.textAlign = "left";
  }

  /* TheHacker: radar de varredura com portas abertas */
  function thehacker(ctx, W, H, t, s) {
    const cx = W * 0.72, cy = H / 2, R = H * 0.42, a = (t / 1400) % (Math.PI * 2);
    if (!s.alvos) s.alvos = Array.from({ length: 7 }, () => ({ a: rnd(0, 6.28), r: rnd(0.25, 0.95), p: [22, 80, 443, 3306, 8080, 21, 6379][(Math.random() * 7) | 0], vis: -1e9 }));
    ctx.strokeStyle = rgba(C.seg, 0.18); ctx.lineWidth = 1;
    for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(cx, cy, R * k / 3, 0, 7); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke();
    const grad = ctx.createConicGradient ? ctx.createConicGradient(a - 0.9, cx, cy) : null;
    if (grad) { grad.addColorStop(0, "rgba(217,144,127,0)"); grad.addColorStop(0.143, "rgba(217,144,127,.35)"); grad.addColorStop(0.1431, "rgba(0,0,0,0)"); ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); }
    for (const v of s.alvos) {
      let d = (a - v.a) % 6.283; if (d < 0) d += 6.283;
      if (d < 0.08) v.vis = t;
      const k = cl(1 - (t - v.vis) / 2200); if (k <= 0) continue;
      const x = cx + Math.cos(v.a) * v.r * R, y = cy + Math.sin(v.a) * v.r * R;
      ctx.fillStyle = rgba(C.seg, k); ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill();
      ctx.font = mono(10); ctx.fillText(":" + v.p, x + 6, y + 3);
    }
    ctx.font = mono(11); ctx.fillStyle = C.suave;
    const L = ["$ thehacker scan alvo", "recon … ok", "portas … " + s.alvos.filter((v) => t - v.vis < 2200).length + " abertas", "relatório.pdf"];
    const n = Math.floor((t % 6000) / 1000);
    L.slice(0, Math.min(L.length, n + 1)).forEach((l, i) => { ctx.fillStyle = i === 0 ? C.texto : C.suave; ctx.fillText(l, 16, 30 + i * 20); });
  }

  /* Luna: lua crescente que "fala" (onda de voz) */
  function luna(ctx, W, H, t, s) {
    if (!s.est) s.est = Array.from({ length: 40 }, () => [Math.random(), Math.random(), Math.random()]);
    for (const [x, y, k] of s.est) { ctx.fillStyle = `rgba(233,231,226,${0.15 + 0.5 * Math.abs(Math.sin(t / 900 + k * 9))})`; ctx.fillRect(x * W, y * H, 1.5, 1.5); }
    const cx = W * 0.26, cy = H * 0.5, R = H * 0.3;
    const g = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 2); g.addColorStop(0, rgba(C.ia, 0.35)); g.addColorStop(1, rgba(C.ia, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#e7e3f5"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = "destination-out"; ctx.beginPath(); ctx.arc(cx + R * 0.45, cy - R * 0.2, R * 0.85, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    const n = 28, x0 = W * 0.45, larg = W * 0.48, amp = s.m.on ? 1 : 0.55;
    for (let i = 0; i < n; i++) {
      const v = Math.abs(Math.sin(t / 180 + i * 0.7) * Math.sin(t / 700 + i * 0.23)) * amp;
      const h = 4 + v * H * 0.55, x = x0 + i * larg / n;
      ctx.fillStyle = rgba(C.ia, 0.35 + v * 0.6); roundRect(ctx, x, cy - h / 2, larg / n * 0.55, h, 2); ctx.fill();
    }
    ctx.font = mono(10); ctx.fillStyle = C.suave; ctx.fillText(s.m.on ? "ouvindo…" : "“Luna, liga a luz”", x0, H - 12);
  }

  /* Porta do LAOB: cartão RFID encosta, LED fica verde e a porta abre */
  function porta(ctx, W, H, t, s) {
    const f = (t % 4800) / 4800;
    const dx = W * 0.5, dy = H * 0.1, dw = W * 0.2, dh = H * 0.85;
    const aberta = f > 0.45 && f < 0.85 ? Math.sin(cl((f - 0.45) / 0.4) * Math.PI) : 0;
    ctx.fillStyle = "#0e0e11"; ctx.fillRect(dx, dy, dw, dh);
    ctx.fillStyle = rgba(C.menta, 0.12 * aberta); ctx.fillRect(dx, dy, dw, dh);
    const w = dw * (1 - 0.75 * aberta);
    ctx.fillStyle = "#2b2b33"; ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + w, dy + 6 * aberta); ctx.lineTo(dx + w, dy + dh - 6 * aberta); ctx.lineTo(dx, dy + dh); ctx.fill();
    ctx.fillStyle = C.suave; ctx.beginPath(); ctx.arc(dx + w - 8, dy + dh * 0.55, 3, 0, 7); ctx.fill();
    // leitor
    const lx = dx + dw + 22, ly = H * 0.42;
    roundRect(ctx, lx, ly, 22, 34, 4); ctx.fillStyle = "#1f1f25"; ctx.fill();
    const ok = f > 0.38 && f < 0.88;
    ctx.fillStyle = ok ? C.menta : C.seg; ctx.beginPath(); ctx.arc(lx + 11, ly + 8, 3, 0, 7); ctx.fill();
    // cartão
    const k = cl(f / 0.35), cx = lerp(W * 0.95, lx + 26, k * k * (3 - 2 * k)), cy = ly + 4;
    roundRect(ctx, cx, cy, 36, 24, 3); ctx.fillStyle = C.seg; ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(cx + 5, cy + 6, 9, 7);
    if (ok) { for (let i = 1; i <= 3; i++) { ctx.strokeStyle = rgba(C.menta, 0.5 - i * 0.12); ctx.beginPath(); ctx.arc(lx + 11, ly + 17, 8 + i * 6 + (t / 60 % 6), -0.6, 0.6); ctx.stroke(); } }
    ctx.font = mono(11); ctx.fillStyle = ok ? C.menta : C.suave; ctx.fillText(ok ? "acesso liberado" : "aproxime o cartão", 16, 26);
  }

  /* Mini servidor: pacotes chegam, anúncios são barrados, o resto vai para os aparelhos */
  function miniserver(ctx, W, H, t, s) {
    if (!s.p) { s.p = []; s.u = 0; s.bloq = 0; }
    const bx = W * 0.42, by = H * 0.32, bw = W * 0.18, bh = H * 0.36;
    if (t - s.u > 260) { s.u = t; s.p.push({ x: -6, y: rnd(H * 0.2, H * 0.8), ad: Math.random() < 0.35, fase: 0, alvo: (Math.random() * 3) | 0 }); }
    const devs = [0.22, 0.5, 0.78].map((y) => ({ x: W * 0.88, y: H * y }));
    devs.forEach((d, i) => { roundRect(ctx, d.x - 10, d.y - 8, 20, 16, 3); ctx.fillStyle = "#1f1f25"; ctx.fill(); ctx.fillStyle = C.suave; ctx.font = mono(9); ctx.fillText(["TV", "PC", "cel"][i], d.x - 8, d.y + 20); });
    s.p = s.p.filter((p) => {
      if (p.fase === 0) { p.x += 2.2; p.y = lerp(p.y, by + bh / 2, 0.04); if (p.x > bx - 4) { if (p.ad) { s.bloq++; p.fase = 2; p.t = t; } else p.fase = 1; } }
      else if (p.fase === 1) { const d = devs[p.alvo]; p.x = lerp(p.x, d.x, 0.08); p.y = lerp(p.y, d.y, 0.08); if (Math.abs(p.x - d.x) < 3) return false; }
      else { const k = (t - p.t) / 500; if (k > 1) return false; ctx.strokeStyle = rgba(C.seg, 1 - k); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x - 5, p.y - 5); ctx.lineTo(p.x + 5, p.y + 5); ctx.moveTo(p.x + 5, p.y - 5); ctx.lineTo(p.x - 5, p.y + 5); ctx.stroke(); return true; }
      ctx.fillStyle = p.ad ? C.seg : C.menta; ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, 7); ctx.fill(); return true;
    });
    roundRect(ctx, bx, by, bw, bh, 8); ctx.fillStyle = "#1b1b21"; ctx.fill(); ctx.strokeStyle = "#34343c"; ctx.stroke();
    ["AdGuard", "NAS", "VPN"].forEach((n, i) => { ctx.fillStyle = Math.sin(t / 300 + i * 2) > 0 ? C.menta : "#2f4a42"; ctx.fillRect(bx + 10, by + 12 + i * (bh - 20) / 3, 5, 5); ctx.fillStyle = C.suave; ctx.font = mono(9); ctx.fillText(n, bx + 20, by + 18 + i * (bh - 20) / 3); });
    ctx.font = mono(11); ctx.fillStyle = C.seg; ctx.fillText(`${s.bloq} anúncios barrados`, 16, H - 12);
  }

  /* Wi-Fi Fingerprinting: três roteadores e um aparelho localizado pelo sinal */
  function wifi(ctx, W, H, t, s) {
    const rs = [[0.12, 0.2], [0.88, 0.25], [0.5, 0.9]].map(([x, y]) => [x * W, y * H]);
    const px = mx(s, W, W * (0.5 + 0.25 * Math.sin(t / 1700))), py = my(s, H, H * (0.5 + 0.25 * Math.cos(t / 1300)));
    rs.forEach(([x, y], i) => {
      for (let k = 0; k < 3; k++) { const r = ((t / 18 + k * 60 + i * 30) % 180); ctx.strokeStyle = rgba(C.seg, 0.35 * (1 - r / 180)); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); }
      const d = Math.hypot(px - x, py - y), rssi = -30 - Math.round(d / 6);
      ctx.strokeStyle = rgba(C.texto, 0.18); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(px, py); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.texto; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
      ctx.font = mono(10); ctx.fillStyle = C.suave; ctx.fillText(`${rssi} dBm`, lerp(x, px, 0.5) + 4, lerp(y, py, 0.5));
    });
    ctx.strokeStyle = C.seg; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(px, py, 9 + Math.sin(t / 200) * 2, 0, 7); ctx.stroke();
    ctx.fillStyle = C.seg; ctx.beginPath(); ctx.arc(px, py, 3, 0, 7); ctx.fill(); ctx.lineWidth = 1;
  }

  /* Scanner 3D: o rosto vira nuvem de pontos girando e um laser varre de cima a baixo */
  function scanner(ctx, W, H, t, s) {
    const P = window.RETRATO_PONTOS; if (!P) return;
    const ang = s.m.on ? (s.m.x / W - 0.5) * 1.8 : Math.sin(t / 1800) * 0.7;
    const ca = Math.cos(ang), sa = Math.sin(ang), esc = Math.min(H * 0.95, W * 0.5), cx = W / 2, top = H * 0.03;
    const laser = (Math.sin(t / 900) * 0.5 + 0.5);
    const passo = Math.max(1, Math.round(P.N / 1800));
    const a = new Path2D(), b = new Path2D();
    for (let j = 0, M = Math.floor(P.N / passo); j < M; j++) {
      const i = (j * 7919) % P.N;
      const x = P.hx[i] - 0.5, y = P.hy[i], u = x * 2;
      const z = Math.sqrt(Math.max(0, 1 - u * u)) * 0.32 + (P.br[i] - 0.5) * 0.06;
      const X = x * ca + z * sa, Z = -x * sa + z * ca;
      const sx = cx + X * esc, sy = top + y * esc / P.proporcao, r = 0.6 + (Z + 0.4) * 1.3;
      const p = Math.abs(y - laser) < 0.02 ? b : a;
      p.moveTo(sx + r, sy); p.arc(sx, sy, r, 0, 6.283);
    }
    ctx.fillStyle = rgba(C.menta, 0.55); ctx.fill(a); ctx.fillStyle = "#fff"; ctx.fill(b);
    const ly = top + laser * esc / P.proporcao;
    ctx.fillStyle = rgba(C.menta, 0.5); ctx.fillRect(0, ly, W, 1.5);
    ctx.font = mono(10); ctx.fillStyle = C.suave; ctx.fillText(`${Math.round(laser * 100)}% · ${Math.round(P.N / passo)} pts`, 14, H - 12);
  }

  /* Memória para agentes: grafo de notas; o mouse puxa os nós, lembranças viajam pelas ligações */
  function cerebro(ctx, W, H, t, s) {
    if (!s.n) {
      s.n = Array.from({ length: 22 }, () => ({ x: rnd(0.1, 0.9) * W, y: rnd(0.15, 0.85) * H, vx: 0, vy: 0 }));
      s.e = []; s.n.forEach((_, i) => { for (let k = 0; k < 2; k++) { const j = (Math.random() * s.n.length) | 0; if (j !== i) s.e.push([i, j]); } });
      s.pul = [];
    }
    for (const n of s.n) {
      n.vx += (W / 2 - n.x) * 0.0004 + rnd(-0.05, 0.05); n.vy += (H / 2 - n.y) * 0.0006 + rnd(-0.05, 0.05);
      if (s.m.on) { const dx = s.m.x - n.x, dy = s.m.y - n.y, d = Math.hypot(dx, dy) + 1; if (d < 120) { n.vx += dx / d * 0.25; n.vy += dy / d * 0.25; } }
      n.vx *= 0.9; n.vy *= 0.9; n.x = cl(n.x + n.vx, 8, W - 8); n.y = cl(n.y + n.vy, 8, H - 8);
    }
    ctx.strokeStyle = rgba(C.ia, 0.2);
    for (const [i, j] of s.e) { ctx.beginPath(); ctx.moveTo(s.n[i].x, s.n[i].y); ctx.lineTo(s.n[j].x, s.n[j].y); ctx.stroke(); }
    if (Math.random() < 0.06) s.pul.push({ e: s.e[(Math.random() * s.e.length) | 0], k: 0 });
    s.pul = s.pul.filter((p) => { p.k += 0.03; const a = s.n[p.e[0]], b = s.n[p.e[1]]; ctx.fillStyle = C.texto; ctx.beginPath(); ctx.arc(lerp(a.x, b.x, p.k), lerp(a.y, b.y, p.k), 2.2, 0, 7); ctx.fill(); return p.k < 1; });
    s.n.forEach((n, i) => { ctx.fillStyle = i % 5 === 0 ? C.ia : "#3a3850"; ctx.beginPath(); ctx.arc(n.x, n.y, i % 5 === 0 ? 5 : 3.5, 0, 7); ctx.fill(); });
  }

  /* Tela de boot: menu Ubuntu/Windows; o mouse escolhe */
  function boot(ctx, W, H, t, s) {
    const ops = ["Ubuntu", "Windows", "Configurações UEFI"];
    const sel = s.m.on ? cl(Math.floor((s.m.y - H * 0.25) / (H * 0.18)), 0, 2) : Math.floor(t / 1600) % 2;
    const x = W * 0.18, w = W * 0.64;
    ctx.font = mono(10); ctx.fillStyle = C.suave; ctx.textAlign = "center"; ctx.fillText("escolha o sistema", W / 2, H * 0.17); ctx.textAlign = "left";
    ops.forEach((o, i) => {
      const y = H * 0.25 + i * H * 0.18;
      if (i === sel) { roundRect(ctx, x, y, w, H * 0.15, 6); ctx.fillStyle = rgba(C.texto, 0.12); ctx.fill(); ctx.strokeStyle = rgba(C.texto, 0.4); ctx.stroke(); }
      ctx.fillStyle = i === sel ? C.texto : C.suave; ctx.font = mono(12, i === sel ? 600 : 400); ctx.fillText((i === sel ? "› " : "  ") + o, x + 12, y + H * 0.1);
    });
    const seg = 5 - Math.floor((t / 1000) % 6);
    ctx.font = mono(10); ctx.fillStyle = C.suave; ctx.fillText(`iniciando em ${seg}s · Secure Boot ✓`, x, H * 0.9);
  }

  /* Controle: celular com cronômetro em anel que termina em pausa */
  function controle(ctx, W, H, t, s) {
    const pw = H * 0.5, ph = H * 0.9, px = W / 2 - pw / 2, py = H * 0.05;
    roundRect(ctx, px, py, pw, ph, 12); ctx.fillStyle = "#17171c"; ctx.fill(); ctx.strokeStyle = "#33333b"; ctx.stroke();
    const f = (t % 6000) / 6000, cx = W / 2, cy = py + ph * 0.45, R = pw * 0.32;
    ctx.lineWidth = 5; ctx.strokeStyle = "#26262c"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    const resto = f < 0.75 ? 1 - f / 0.75 : 0;
    ctx.strokeStyle = resto > 0.25 ? C.ia : C.seg; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + resto * 6.283); ctx.stroke(); ctx.lineCap = "butt"; ctx.lineWidth = 1;
    ctx.textAlign = "center"; ctx.fillStyle = C.texto;
    if (resto > 0) { ctx.font = mono(12, 600); ctx.fillText(`${Math.ceil(resto * 15)} min`, cx, cy + 4); }
    else { ctx.font = tit(13); ctx.fillText("pausa", cx, cy + 5); }
    ctx.font = mono(9); ctx.fillStyle = C.suave; ctx.fillText(resto > 0 ? "tempo de tela" : "respire 🌿", cx, py + ph * 0.85); ctx.textAlign = "left";
    // apps ao lado
    ["▶", "◎", "♪"].forEach((a, i) => { const y = H * 0.25 + i * H * 0.22; ctx.fillStyle = resto > 0 ? C.suave : "#3a3a42"; ctx.font = mono(14); ctx.fillText(a, W * 0.2, y); if (resto === 0) { ctx.strokeStyle = C.seg; ctx.beginPath(); ctx.moveTo(W * 0.2 - 2, y - 12); ctx.lineTo(W * 0.2 + 14, y + 2); ctx.stroke(); } });
  }

  /* AgroCão: patinhas andando e vendas subindo */
  function agrocao(ctx, W, H, t, s) {
    const n = 7, x0 = W * 0.55, larg = W * 0.38, base = H * 0.85;
    for (let i = 0; i < n; i++) {
      const v = 0.3 + 0.6 * Math.abs(Math.sin(i * 1.7 + 0.3)) * cl((t / 1000 - i * 0.15) % 5 / 1.2);
      ctx.fillStyle = rgba(C.menta, 0.35 + v * 0.5); roundRect(ctx, x0 + i * larg / n, base - v * H * 0.6, larg / n * 0.6, v * H * 0.6, 3); ctx.fill();
    }
    ctx.strokeStyle = C.linha; ctx.beginPath(); ctx.moveTo(x0 - 4, base); ctx.lineTo(x0 + larg, base); ctx.stroke();
    const pata = (x, y, r, a) => { ctx.fillStyle = rgba(C.ambar, a); ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.85, 0, 0, 7); ctx.fill(); [[-1, -1.2], [-0.35, -1.6], [0.35, -1.6], [1, -1.2]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx * r * 0.9, y + dy * r * 0.9, r * 0.36, 0, 7); ctx.fill(); }); };
    const passo = Math.floor(t / 380);
    for (let k = 0; k < 8; k++) { const i = passo - k; const x = ((i * 34) % (W * 0.55 + 40)) - 20; const y = H * 0.55 + (i % 2 ? -12 : 12); if (x < -10) continue; pata(x, y, 6, (1 - k / 8) * 0.8); }
    ctx.font = mono(10); ctx.fillStyle = C.suave; ctx.fillText("vendas da semana", x0, H * 0.15);
  }

  /* Robô extrator: linhas de uma página voam para uma tabela */
  function robo(ctx, W, H, t, s) {
    const pg = { x: W * 0.06, y: H * 0.1, w: W * 0.3, h: H * 0.8 }, tb = { x: W * 0.62, y: H * 0.1, w: W * 0.32, h: H * 0.8 };
    roundRect(ctx, pg.x, pg.y, pg.w, pg.h, 6); ctx.fillStyle = "#18181d"; ctx.fill();
    roundRect(ctx, tb.x, tb.y, tb.w, tb.h, 6); ctx.fillStyle = "#18181d"; ctx.fill();
    const linhas = 6, f = (t % 6000) / 6000, feitas = Math.floor(f * (linhas + 1));
    for (let i = 0; i < linhas; i++) {
      const y = pg.y + 12 + i * (pg.h - 20) / linhas;
      ctx.fillStyle = i < feitas ? "#2a2a31" : rgba(C.texto, 0.35); ctx.fillRect(pg.x + 10, y, pg.w * (0.5 + 0.35 * Math.abs(Math.sin(i * 3))), 5);
      if (i < feitas) { const ty = tb.y + 12 + i * (tb.h - 20) / linhas; ctx.fillStyle = rgba(C.menta, 0.8); [0, 0.35, 0.7].forEach((c) => ctx.fillRect(tb.x + 10 + c * (tb.w - 20), ty, (tb.w - 20) * 0.28, 5)); }
    }
    if (feitas < linhas) {
      const k = (f * (linhas + 1)) % 1, i = feitas;
      const ay = pg.y + 12 + i * (pg.h - 20) / linhas, by = tb.y + 12 + i * (tb.h - 20) / linhas;
      const x = lerp(pg.x + pg.w, tb.x, k), y = lerp(ay, by, k) - Math.sin(k * Math.PI) * 18;
      ctx.fillStyle = C.menta; ctx.fillRect(x - 10, y, 20, 5);
    }
    // robozinho
    const rx = W * 0.49, ry = H * 0.42 + Math.sin(t / 250) * 3;
    roundRect(ctx, rx - 16, ry, 32, 26, 7); ctx.fillStyle = "#2b2b33"; ctx.fill();
    ctx.fillStyle = C.menta; ctx.beginPath(); ctx.arc(rx - 6, ry + 11, 3, 0, 7); ctx.arc(rx + 6, ry + 11, 3, 0, 7); ctx.fill();
    ctx.strokeStyle = "#3a3a42"; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx, ry - 8); ctx.stroke();
    ctx.fillStyle = Math.sin(t / 150) > 0 ? C.seg : "#3a3a42"; ctx.beginPath(); ctx.arc(rx, ry - 10, 2.5, 0, 7); ctx.fill();
  }

  /* Editor de vídeo: trilhas com clipes e a agulha; o mouse arrasta a agulha */
  function editor(ctx, W, H, t, s) {
    const tl = { x: 12, y: H * 0.56, w: W - 24 };
    const clipes = [[[0, 0.3, C.ia], [0.32, 0.62, C.seg], [0.64, 1, C.menta]], [[0.1, 0.45, C.ambar], [0.55, 0.9, C.ia]], [[0, 1, "#3a3a42"]]];
    clipes.forEach((tr, j) => tr.forEach(([a, b, c]) => { roundRect(ctx, tl.x + a * tl.w, tl.y + j * 18, (b - a) * tl.w - 2, 14, 3); ctx.fillStyle = rgba(c, j === 2 ? 0.6 : 0.55); ctx.fill(); }));
    // onda de áudio na trilha 3
    ctx.strokeStyle = rgba(C.texto, 0.4); ctx.beginPath();
    for (let x = 0; x < tl.w; x += 3) { const v = Math.sin(x * 0.2) * Math.sin(x * 0.031) * 5; ctx.moveTo(tl.x + x, tl.y + 43 - v); ctx.lineTo(tl.x + x, tl.y + 43 + v); }
    ctx.stroke();
    const k = s.m.on ? cl((s.m.x - tl.x) / tl.w) : (t / 7000) % 1;
    const ax = tl.x + k * tl.w;
    ctx.fillStyle = C.texto; ctx.fillRect(ax, tl.y - 6, 1.5, 62); ctx.beginPath(); ctx.moveTo(ax - 5, tl.y - 10); ctx.lineTo(ax + 6.5, tl.y - 10); ctx.lineTo(ax + 0.75, tl.y - 3); ctx.fill();
    // prévia: cor do clipe sob a agulha
    const atual = clipes[0].find(([a, b]) => k >= a && k <= b) || clipes[0][0];
    const pw = W * 0.4, ph = H * 0.42, px = W / 2 - pw / 2, py = H * 0.06;
    const g = ctx.createLinearGradient(px, py, px + pw, py + ph); g.addColorStop(0, rgba(atual[2], 0.75)); g.addColorStop(1, "#15151a");
    roundRect(ctx, px, py, pw, ph, 6); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = rgba(C.texto, 0.85); ctx.beginPath(); ctx.arc(px + pw / 2 + Math.sin(k * 12) * pw * 0.2, py + ph * 0.55, ph * 0.16, 0, 7); ctx.fill();
    const seg = Math.floor(k * 42); ctx.font = mono(10); ctx.fillStyle = C.suave; ctx.fillText(`00:${String(seg).padStart(2, "0")}`, px + pw + 8, py + 12);
  }

  /* TV das entrevistas: rosto em pontos, "AO VIVO" e a tarja com o tema */
  function tv(ctx, W, H, t, s) {
    ctx.fillStyle = "#0b0b0e"; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W * 0.5, H * 0.45, 10, W * 0.5, H * 0.45, W * 0.6); g.addColorStop(0, "#1d2024"); g.addColorStop(1, "#0b0b0e");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const P = window.RETRATO_PONTOS;
    if (P) {
      const larg = H * 0.95 * P.proporcao, ox = W * 0.5 - larg / 2 + Math.sin(t / 2600) * 4, oy = H * 0.06;
      const ruido = s.m.on && Math.random() < 0.12;
      rosto(ctx, s, ox, oy, larg, {
        desloc: ruido ? (hx, hy) => (Math.abs(hy - (t % 1000) / 1000) < 0.05 ? [rnd(-14, 14), 0] : 0) : null,
        cores: ["#2e3436", "#9aa3a6", "#eef1f1"],
      });
    }
    // linhas de TV
    ctx.fillStyle = "rgba(0,0,0,.22)"; for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
    const sy = (t / 12) % (H + 60) - 30; const sg = ctx.createLinearGradient(0, sy - 30, 0, sy + 30); sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.5, "rgba(255,255,255,.04)"); sg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = sg; ctx.fillRect(0, sy - 30, W, 60);
    // AO VIVO
    const fs = Math.max(10, W / 40);
    roundRect(ctx, 14, 14, fs * 5.6, fs * 1.8, 4); ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fill();
    ctx.fillStyle = Math.floor(t / 600) % 2 ? "#e5484d" : "#7a2a2c"; ctx.beginPath(); ctx.arc(14 + fs * 0.9, 14 + fs * 0.9, fs * 0.33, 0, 7); ctx.fill();
    ctx.font = mono(fs, 700); ctx.fillStyle = C.texto; ctx.fillText("AO VIVO", 14 + fs * 1.6, 14 + fs * 1.25);
    // tarja
    const th = H * 0.2, ty = H - th - H * 0.07, entra = cl((t % 9000) / 700);
    const sub = "Pesquisador em IA e Cibersegurança · " + (s.tema || "");
    ctx.font = mono(Math.round(th * 0.2)); const larg = Math.min(W, Math.max(W * 0.6, W * 0.16 + 24 + ctx.measureText(sub).width));
    const tw = larg * (1 - (1 - entra) ** 3);
    ctx.fillStyle = C.seg; ctx.fillRect(0, ty, Math.min(tw, W * 0.16), th);
    ctx.fillStyle = "rgba(233,231,226,.94)"; ctx.fillRect(W * 0.16, ty, Math.max(0, tw - W * 0.16), th);
    if (entra > 0.6) {
      ctx.font = tit(Math.round(th * 0.36), 800); ctx.fillStyle = "#111"; ctx.fillText(s.veiculo || "SBT", 10, ty + th * 0.62);
      ctx.font = tit(Math.round(th * 0.3), 700); ctx.fillStyle = "#151518"; ctx.fillText("Victor Colombo", W * 0.16 + 12, ty + th * 0.44);
      ctx.font = mono(Math.round(th * 0.2)); ctx.fillStyle = "#4a4a52"; ctx.fillText(sub, W * 0.16 + 12, ty + th * 0.78);
    }
  }


  /* Capa da entrevista 1: óculos inteligentes gravando a urna */
  function capaOculos(ctx, W, H, t, s) {
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#1d1412"); g.addColorStop(1, "#0d0d10");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const px = s.m.on ? (s.m.x / W - 0.5) : Math.sin(t / 2400) * 0.3, py = s.m.on ? (s.m.y / H - 0.5) : Math.cos(t / 3000) * 0.2;
    // urna ao fundo (desfocada): tela + teclado
    const ux = W * 0.68 - px * 10, uy = H * 0.2 - py * 6, uw = W * 0.26, uh = H * 0.62;
    roundRect(ctx, ux, uy, uw, uh, 10); ctx.fillStyle = "#1c1c22"; ctx.fill();
    roundRect(ctx, ux + uw * 0.1, uy + uh * 0.08, uw * 0.8, uh * 0.32, 4); ctx.fillStyle = "#26323a"; ctx.fill();
    ctx.font = mono(Math.max(8, W / 70), 600); ctx.fillStyle = "#8fb3c4"; ctx.fillText("SEU VOTO PARA", ux + uw * 0.16, uy + uh * 0.2);
    ctx.fillStyle = "#cfe3ec"; ctx.font = mono(Math.max(10, W / 45), 700); ctx.fillText("1 3", ux + uw * 0.16, uy + uh * 0.33);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      roundRect(ctx, ux + uw * (0.14 + c * 0.25), uy + uh * (0.48 + r * 0.115), uw * 0.2, uh * 0.085, 3);
      ctx.fillStyle = r === 3 && c === 2 ? "#3f8f5b" : r === 3 && c === 1 ? "#c9893f" : "#2c2c33"; ctx.fill();
    }
    // cone de gravação saindo da câmera dos óculos
    const cx = W * 0.34 + px * 22, cy = H * 0.46 + py * 14, L = W * 0.21;
    const camX = cx + L * 0.95, camY = cy - L * 0.22;
    const pul = 0.5 + 0.5 * Math.sin(t / 300);
    const cg = ctx.createLinearGradient(camX, camY, ux, uy + uh * 0.3);
    cg.addColorStop(0, rgba(C.seg, 0.45)); cg.addColorStop(1, rgba(C.seg, 0));
    ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(camX, camY); ctx.lineTo(ux + uw * 0.05, uy - uh * 0.05); ctx.lineTo(ux + uw * 0.05, uy + uh * 0.95); ctx.closePath(); ctx.fill();
    // linhas de varredura no cone
    ctx.strokeStyle = rgba(C.seg, 0.35); ctx.lineWidth = 1;
    for (let k = 0; k < 4; k++) { const f = ((t / 1400 + k / 4) % 1); const x = lerp(camX, ux + uw * 0.05, f); ctx.beginPath(); ctx.moveTo(x, lerp(camY, uy - uh * 0.05, f)); ctx.lineTo(x, lerp(camY, uy + uh * 0.95, f)); ctx.stroke(); }
    // óculos
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.08 + px * 0.12);
    const lw = L * 0.82, lh = L * 0.58;
    ctx.lineWidth = Math.max(5, L * 0.07); ctx.strokeStyle = "#0a0a0c"; ctx.fillStyle = "rgba(120,140,160,.12)";
    [-1, 1].forEach((sd) => {
      roundRect(ctx, sd * L * 0.08 + (sd < 0 ? -lw : 0), -lh / 2, lw, lh, lh * 0.35); ctx.fill(); ctx.stroke();
      // reflexo que segue o mouse
      ctx.save(); ctx.clip();
      ctx.fillStyle = "rgba(255,255,255,.14)"; ctx.beginPath();
      const rx = sd * L * 0.08 + (sd < 0 ? -lw : 0) + lw * (0.2 + px * 0.6);
      ctx.moveTo(rx, -lh); ctx.lineTo(rx + lw * 0.22, -lh); ctx.lineTo(rx - lw * 0.1, lh); ctx.lineTo(rx - lw * 0.32, lh); ctx.fill(); ctx.restore();
    });
    ctx.strokeStyle = "#0a0a0c"; ctx.beginPath(); ctx.moveTo(-L * 0.08, -lh * 0.15); ctx.quadraticCurveTo(0, -lh * 0.35, L * 0.08, -lh * 0.15); ctx.stroke();
    ctx.strokeStyle = "#3a3a42"; ctx.lineWidth = Math.max(2, L * 0.02);
    roundRect(ctx, -L * 0.08 - lw - 2, -lh / 2 - 2, lw * 2 + L * 0.16 + 4, 3, 2); ctx.stroke();
    // câmera escondida na armação
    ctx.fillStyle = "#16161a"; ctx.beginPath(); ctx.arc(L * 0.95 - cx + cx, -L * 0.22, L * 0.06, 0, 7); ctx.fill();
    ctx.fillStyle = "#2b3a4a"; ctx.beginPath(); ctx.arc(L * 0.95, -L * 0.22, L * 0.035, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(229,72,77,${0.4 + 0.6 * pul})`; ctx.beginPath(); ctx.arc(L * 0.95 - L * 0.1, -L * 0.3, L * 0.018, 0, 7); ctx.fill();
    ctx.restore();
    // REC
    ctx.font = mono(Math.max(10, W / 48), 700); ctx.fillStyle = `rgba(229,72,77,${0.5 + 0.5 * pul})`; ctx.fillText("● REC", W * 0.06, H * 0.88);
    ctx.fillStyle = C.suave; ctx.font = mono(Math.max(9, W / 60)); ctx.fillText("sigilo do voto em risco", W * 0.06 + W / 9, H * 0.88);
  }

  /* Capa da entrevista 2: Moltbook, a rede social só de agentes de IA (os robôs olham para o mouse) */
  function capaMoltbook(ctx, W, H, t, s) {
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#17152a"); g.addColorStop(1, "#0d0d12");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const frases = ["olá, humanos não entram aqui", "acabei de aprender a postar", "concordo com o agente #42", "quem me programou?", "votem no meu prompt", "#agentes #IA", "isso é um teste de segurança?", "replicando post…"];
    const cores = [C.ia, C.menta, C.seg, C.ambar];
    const larg = W * 0.5, x0 = W * 0.44, alt = H * 0.17;
    if (!s.posts) { s.posts = []; s.u = t; s.n = 0; for (let k = 0; k < 4; k++) { s.posts.push({ y: 0, alvo: 0, k: s.n % frases.length, c: cores[s.n % 4], nasce: t - 1000 }); s.n++; } s.posts.forEach((p, i) => { p.y = H * 0.78 - (s.posts.length - 1 - i) * (alt + 10); }); }
    if (t - s.u > 1500) { s.u = t; s.posts.push({ y: H + 4, alvo: 0, k: s.n % frases.length, c: cores[s.n % 4], nasce: t }); s.n++; }
    // empurra o feed para cima
    s.posts.forEach((p, i) => { const pos = s.posts.length - 1 - i; p.alvo = H * 0.78 - pos * (alt + 10); p.y = lerp(p.y, p.alvo, 0.08); });
    s.posts = s.posts.filter((p) => p.y > -alt - 20);
    const mxx = s.m.on ? s.m.x : W * 0.5 + Math.sin(t / 1500) * W * 0.3, myy = s.m.on ? s.m.y : H * 0.5;
    const robo = (x, y, r, c) => {
      roundRect(ctx, x - r, y - r, r * 2, r * 2, r * 0.45); ctx.fillStyle = c; ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x, y - r * 1.4); ctx.stroke();
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y - r * 1.5, r * 0.16, 0, 7); ctx.fill();
      const a = Math.atan2(myy - y, mxx - x), d = r * 0.14;
      [-1, 1].forEach((sd) => {
        ctx.fillStyle = "#0e0e14"; ctx.beginPath(); ctx.arc(x + sd * r * 0.38, y - r * 0.05, r * 0.26, 0, 7); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + sd * r * 0.38 + Math.cos(a) * d, y - r * 0.05 + Math.sin(a) * d, r * 0.11, 0, 7); ctx.fill();
      });
    };
    for (const p of s.posts) {
      const ent = cl((t - p.nasce) / 400);
      ctx.globalAlpha = ent;
      robo(x0 - alt * 0.45, p.y + alt / 2, alt * 0.3, p.c);
      roundRect(ctx, x0, p.y, larg, alt, 10); ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fill(); ctx.strokeStyle = rgba(p.c, 0.35); ctx.lineWidth = 1; ctx.stroke();
      ctx.font = mono(Math.max(8, W / 70), 600); ctx.fillStyle = p.c; ctx.fillText(`agente_${(p.k * 37 + 11) % 97}`, x0 + 12, p.y + alt * 0.38);
      ctx.font = mono(Math.max(9, W / 58)); ctx.fillStyle = C.texto; ctx.fillText(frases[p.k], x0 + 12, p.y + alt * 0.72);
      ctx.globalAlpha = 1;
    }
    // robô grande à esquerda
    const bx = W * 0.2, by = H * 0.52 + Math.sin(t / 500) * 4, br = Math.min(W, H) * 0.17;
    const gg = ctx.createRadialGradient(bx, by, br * 0.5, bx, by, br * 2.4); gg.addColorStop(0, rgba(C.ia, 0.25)); gg.addColorStop(1, rgba(C.ia, 0));
    ctx.fillStyle = gg; ctx.fillRect(0, 0, W * 0.45, H);
    robo(bx, by, br, C.ia);
    ctx.font = mono(Math.max(9, W / 60)); ctx.fillStyle = C.suave; ctx.fillText("humanos: só observam", W * 0.06, H * 0.92);
  }

  /* Capa genérica de artigo (só até o artigo ganhar a capa própria): folha com título, duas colunas e uma figura que se desenha.
     O mouse vira marca-texto na linha embaixo dele; parado, o marca-texto passa sozinho de linha em linha. */
  function capaArtigo(ctx, W, H, t, s) {
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#111a19"); g.addColorStop(1, "#0d0d10");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = rgba(C.menta, 0.07);
    for (let x = 10; x < W; x += 18) for (let y = 10; y < H; y += 18) ctx.fillRect(x, y, 1.4, 1.4);
    const px = s.m.on ? s.m.x / W - 0.5 : Math.sin(t / 2600) * 0.25, py = s.m.on ? s.m.y / H - 0.5 : Math.cos(t / 3100) * 0.2;
    const fw = Math.min(W * 0.42, H * 0.92), fh = H * 1.1, sorte = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
    ctx.save();
    ctx.translate(W * 0.5 + px * 16, H * 0.14 + fh / 2 + py * 8); ctx.rotate(-0.035 + px * 0.05); ctx.translate(-fw / 2, -fh / 2);
    // folha de trás
    ctx.save(); ctx.translate(fw * 0.07, -H * 0.02); ctx.rotate(0.05); roundRect(ctx, 0, 0, fw, fh, 6); ctx.fillStyle = "#1c2123"; ctx.fill(); ctx.restore();
    // folha
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    roundRect(ctx, 0, 0, fw, fh, 6); ctx.fillStyle = "#e9e7e2"; ctx.fill();
    ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    const m = fw * 0.09, lh = Math.max(2.5, fw * 0.021);
    ctx.font = mono(Math.max(7, fw / 30)); ctx.fillStyle = "#7d7d85"; ctx.fillText((s.veiculo || "artigo").toUpperCase(), m, m * 0.95);
    ctx.fillStyle = "#151518"; [0.88, 0.58].forEach((k, i) => { roundRect(ctx, m, m * 1.45 + i * lh * 2.6, (fw - 2 * m) * k, lh * 1.7, 2); ctx.fill(); });
    ctx.fillStyle = "#3f8f78"; roundRect(ctx, m, m * 1.45 + lh * 6, (fw - 2 * m) * 0.36, lh, 2); ctx.fill();
    // duas colunas de texto, com espaço para a figura na segunda
    const topo = m * 1.45 + lh * 8.8, gap = m * 0.6, colW = (fw - 2 * m - gap) / 2, linhas = [];
    for (let c = 0; c < 2; c++) for (let i = 0; i < 26; i++) {
      if (c === 1 && i >= 1 && i < 11) continue;
      const k = i % 7 === 6 ? 0.45 : 0.8 + 0.2 * sorte(i * 3 + c * 41);
      linhas.push({ x: m + c * (colW + gap), y: topo + i * lh * 1.9, w: colW * k });
    }
    // marca-texto: linha embaixo do mouse (mouse levado para o espaço da folha girada) ou varredura automática
    let alvo = -1, prog = 1;
    if (s.m.on) {
      const dpr = ctx.canvas.width / W, q = ctx.getTransform().invertSelf().transformPoint(new DOMPoint(s.m.x * dpr, s.m.y * dpr));
      let melhor = lh * 1.2;
      linhas.forEach((l, i) => { const d = Math.abs(q.y - (l.y + lh / 2)); if (q.x > l.x - gap / 2 && q.x < l.x + colW + gap / 2 && d < melhor) { melhor = d; alvo = i; } });
    } else { const passo = 900, n = Math.floor(t / passo); alvo = (n * 5) % linhas.length; prog = cl((t % passo) / (passo * 0.7)); }
    linhas.forEach((l, i) => {
      if (i === alvo) { ctx.fillStyle = rgba(C.menta, 0.75); roundRect(ctx, l.x - 2, l.y - lh * 0.45, l.w * prog + 4, lh * 1.9, 2); ctx.fill(); }
      ctx.fillStyle = i === alvo ? "#1c3a32" : "#c4c1ba"; roundRect(ctx, l.x, l.y, l.w, lh, 1.5); ctx.fill();
    });
    // figura: curva que se desenha (pontos + ajuste) na segunda coluna
    const gx = m + colW + gap, gy = topo + lh * 1.5, gw = colW, gh = lh * 1.9 * 9 - lh;
    ctx.strokeStyle = "#9a978f"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
    const curva = (u) => 1 / (1 + Math.exp(-(u - 0.45) * 11)), ate = cl(((t % 7000) / 7000) * 1.6);
    ctx.fillStyle = "#7a7770";
    for (let k = 0; k < 12; k++) { const u = (k + 0.5) / 12; if (u > ate) break; const v = cl(curva(u) + (sorte(k + 7) - 0.5) * 0.16); ctx.beginPath(); ctx.arc(gx + u * gw, gy + gh - v * gh * 0.9, Math.max(1.2, lh * 0.45), 0, 7); ctx.fill(); }
    ctx.strokeStyle = "#3f8f78"; ctx.lineWidth = Math.max(1.4, lh * 0.55); ctx.beginPath();
    for (let u = 0; u <= ate + 1e-6; u += 0.02) { const X = gx + u * gw, Y = gy + gh - curva(u) * gh * 0.9; u ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
    ctx.stroke();
    ctx.font = mono(Math.max(6, fw / 40)); ctx.fillStyle = "#7d7d85"; ctx.fillText("fig. 1", gx, gy + gh + lh * 1.8);
    ctx.restore();
    if (s.tema) { ctx.font = mono(Math.max(9, W / 60)); ctx.fillStyle = C.suave; ctx.fillText(s.tema, W * 0.05, H * 0.92); }
  }

  /* Sem-Rastro: uma imagem com rótulos de origem (C2PA, EXIF, software) e marca d'água invisível (grade de bits).
     Uma régua de antes/depois passa pela imagem: à esquerda dela, rótulos riscados e marca apagada. O mouse arrasta a régua. */
  function semRastro(ctx, W, H, t, s) {
    ctx.fillStyle = C.fundo; ctx.fillRect(0, 0, W, H);
    const ih = H * 0.74, iw = Math.min(ih * 1.5, W * 0.46), ix = W * 0.05 + (s.m.on ? (s.m.y / H - 0.5) * 4 : 0), iy = (H - ih) / 2;
    const corte = s.m.on ? cl(s.m.x, ix, ix + iw) : ix + iw * (0.5 + 0.34 * Math.sin(t / 1900));
    // paisagem (a mesma dos dois lados)
    ctx.save(); roundRect(ctx, ix, iy, iw, ih, 6); ctx.clip();
    const ceu = ctx.createLinearGradient(0, iy, 0, iy + ih); ceu.addColorStop(0, "#2b2f45"); ceu.addColorStop(0.6, "#6d5a63"); ceu.addColorStop(1, "#c99a7c");
    ctx.fillStyle = ceu; ctx.fillRect(ix, iy, iw, ih);
    ctx.fillStyle = "#f2d6a8"; ctx.beginPath(); ctx.arc(ix + iw * 0.7, iy + ih * 0.5, ih * 0.12, 0, 7); ctx.fill();
    [["#3a3346", 0.55, 0.18], ["#262433", 0.68, 0.12], ["#17161f", 0.82, 0.08]].forEach(([cor, base, amp], k) => {
      ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(ix, iy + ih);
      for (let u = 0; u <= 1.001; u += 0.05) ctx.lineTo(ix + u * iw, iy + ih * (base - amp * Math.abs(Math.sin(u * (3 + k) + k * 1.7))));
      ctx.lineTo(ix + iw, iy + ih); ctx.fill();
    });
    // marca d'água invisível: só do lado ainda não limpo, como grade de bits que cintila
    ctx.save(); ctx.beginPath(); ctx.rect(corte, iy, ix + iw - corte, ih); ctx.clip();
    const passo = Math.max(6, iw / 26);
    for (let gx = 0; gx * passo < iw; gx++) for (let gy = 0; gy * passo < ih; gy++) {
      const v = Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453;
      if (v - Math.floor(v) < 0.5) continue;
      ctx.fillStyle = rgba(C.seg, 0.12 + 0.1 * Math.sin(t / 420 + gx * 0.7 + gy * 0.4));
      ctx.fillRect(ix + gx * passo + passo * 0.32, iy + gy * passo + passo * 0.32, passo * 0.36, passo * 0.36);
    }
    ctx.restore();
    ctx.font = mono(Math.max(7, Math.min(10, W / 44)), 600);
    ctx.fillStyle = "rgba(10,10,12,.55)"; roundRect(ctx, ix + 5, iy + ih - 17, 38, 13, 3); ctx.fill(); roundRect(ctx, ix + iw - 55, iy + ih - 17, 50, 13, 3); ctx.fill();
    ctx.fillStyle = C.menta; ctx.fillText("limpo", ix + 9, iy + ih - 7.5);
    ctx.fillStyle = C.texto; ctx.textAlign = "right"; ctx.fillText("original", ix + iw - 9, iy + ih - 7.5); ctx.textAlign = "left";
    ctx.restore();
    ctx.strokeStyle = C.linha; ctx.lineWidth = 1; roundRect(ctx, ix, iy, iw, ih, 6); ctx.stroke();
    // régua de antes/depois
    ctx.strokeStyle = C.texto; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(corte, iy - 5); ctx.lineTo(corte, iy + ih + 5); ctx.stroke();
    ctx.fillStyle = C.texto; ctx.beginPath(); ctx.arc(corte, iy + ih / 2, 8, 0, 7); ctx.fill();
    ctx.strokeStyle = C.fundo; ctx.lineWidth = 1.5; ctx.beginPath();
    ctx.moveTo(corte - 2, iy + ih / 2 - 3); ctx.lineTo(corte - 5, iy + ih / 2); ctx.lineTo(corte - 2, iy + ih / 2 + 3);
    ctx.moveTo(corte + 2, iy + ih / 2 - 3); ctx.lineTo(corte + 5, iy + ih / 2); ctx.lineTo(corte + 2, iy + ih / 2 + 3); ctx.stroke();
    // rótulos de origem, presos a um ponto da imagem: riscados e apagados quando a régua passa
    const rot = [["C2PA: gerado por IA", 0.14, 0.22], ["EXIF: GPS", 0.42, 0.34], ["Software: gerador", 0.26, 0.64], ["marca d'água", 0.62, 0.8]];
    const x0 = ix + iw + W * 0.07, th = Math.max(14, Math.min(20, H * 0.12)), dy = (ih + th * 0.6) / 5;
    ctx.font = mono(Math.max(7, Math.min(10, W / 46)), 600);
    rot.forEach(([txt, u, v], k) => {
      const ax = ix + u * iw, ay = iy + v * ih, limpo = ax < corte, tw = ctx.measureText(txt).width + 12, by = iy - th * 0.3 + k * dy;
      ctx.globalAlpha = limpo ? 0.3 : 1;
      ctx.strokeStyle = rgba(limpo ? C.suave : C.seg, 0.55); ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(x0, by + th / 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = limpo ? C.suave : C.seg; ctx.beginPath(); ctx.arc(ax, ay, 2.6, 0, 7); ctx.fill();
      roundRect(ctx, x0, by, tw, th, 4); ctx.fillStyle = limpo ? "#1a1a1f" : rgba(C.seg, 0.14); ctx.fill();
      ctx.strokeStyle = limpo ? C.linha : rgba(C.seg, 0.5); ctx.stroke();
      ctx.fillStyle = limpo ? C.suave : C.texto; ctx.fillText(txt, x0 + 6, by + th * 0.68);
      if (limpo) { ctx.strokeStyle = C.suave; ctx.beginPath(); ctx.moveTo(x0 + 4, by + th / 2); ctx.lineTo(x0 + tw - 4, by + th / 2); ctx.stroke(); }
      ctx.globalAlpha = 1;
    });
    const resto = rot.filter(([, u]) => ix + u * iw >= corte).length;
    ctx.font = mono(Math.max(7, Math.min(10, W / 46))); ctx.fillStyle = resto ? C.suave : C.menta;
    ctx.fillText(resto ? `${resto} rastro${resto > 1 ? "s" : ""} na imagem` : "nenhum rastro", x0, iy - th * 0.3 + 4 * dy + th * 0.68);
  }

  Object.assign(window.VISUAIS || (window.VISUAIS = {}), {
    "Willbert-LAOB": willbert, "Projetor-LAOB": areia, "deepfake-detective-presentation": deepfakeRepo, TheHacker: thehacker,
    Luna: luna, "Porta-LAOB": porta, "Mini-Server-LAOB": miniserver, "centelha-pitch-deck": wifi, "Scanner-LAOB": scanner,
    "antigravity-obsidian-brain": cerebro, "Tela-Boot": boot, Pausa: controle, AgroCao: agrocao, Robo_extrator: robo,
    "editor-de-video": editor, tv, "capa-oculos": capaOculos, "capa-moltbook": capaMoltbook, "capa-artigo": capaArtigo,
    "Sem-Rastro": semRastro,
  });
})();
