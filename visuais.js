// Animações dos projetos em destaque. Cada uma recebe (ctx, W, H, t em ms, estado).
window.VISUAIS = (() => {
  const C = { seg: "#d9907f", ia: "#aaa5d6", menta: "#9fd8c4", texto: "#e9e7e2", suave: "#7d7d85", linha: "#26262c", ambar: "#d8c08c" };
  const mono = (px, peso = 400) => `${peso} ${px}px "JetBrains Mono", monospace`;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, k) => a + (b - a) * k;

  /* 1 ─ Envenenamento: documentos fluem para a rede; os vermelhos ativam o backdoor */
  function envenenamento(ctx, W, H, t, s) {
    if (!s.ok) {
      s.ok = true; s.docs = []; s.ult = 0; s.envenenados = 0; s.flash = -1e9; s.caminho = [];
      s.camadas = [4, 6, 6, 3];
    }
    const netX = W * 0.58, netW = W * 0.34;
    const nos = s.camadas.map((n, c) => Array.from({ length: n }, (_, i) => ({
      x: netX + (c / (s.camadas.length - 1)) * netW,
      y: H * 0.5 + (i - (n - 1) / 2) * Math.min(42, H * 0.1),
    })));
    if (t - s.ult > 110) {
      s.ult = t;
      s.docs.push({ x: -10, y: rnd(H * 0.22, H * 0.78), v: rnd(1.4, 2.4), red: Math.random() < 0.09 });
    }
    const ativo = t - s.flash < 1400;
    // arestas
    ctx.lineWidth = 1;
    for (let c = 0; c < nos.length - 1; c++)
      for (const a of nos[c]) for (const b of nos[c + 1]) {
        ctx.strokeStyle = "rgba(165,148,255,.13)";
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    if (ativo) {
      ctx.strokeStyle = C.seg; ctx.lineWidth = 2; ctx.globalAlpha = 1 - (t - s.flash) / 1400;
      ctx.beginPath();
      s.caminho.forEach((i, c) => { const n = nos[c][i]; c ? ctx.lineTo(n.x, n.y) : ctx.moveTo(n.x, n.y); });
      ctx.stroke(); ctx.globalAlpha = 1;
    }
    nos.forEach((col, c) => col.forEach((n, i) => {
      const noCaminho = ativo && s.caminho[c] === i;
      ctx.fillStyle = noCaminho ? C.seg : "#1c1b24";
      ctx.strokeStyle = noCaminho ? C.seg : C.ia; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(n.x, n.y, 7, 0, 7); ctx.fill(); ctx.stroke();
    }));
    // documentos
    s.docs = s.docs.filter((d) => {
      d.x += d.v;
      const alvo = nos[0][Math.min(3, Math.max(0, Math.round((d.y - H * 0.3) / (H * 0.4) * 3)))];
      if (d.x > W * 0.42) d.y = lerp(d.y, alvo.y, 0.08);
      if (d.x >= alvo.x - 8) {
        if (d.red) {
          s.envenenados++; s.flash = t;
          s.caminho = s.camadas.map((n) => (Math.random() * n) | 0);
        }
        return false;
      }
      ctx.fillStyle = d.red ? C.seg : "rgba(242,241,238,.55)";
      ctx.fillRect(d.x, d.y - 5, 8, 10);
      ctx.fillStyle = d.red ? "#3a1410" : "rgba(9,9,11,.6)";
      ctx.fillRect(d.x + 2, d.y - 2, 4, 1); ctx.fillRect(d.x + 2, d.y + 1, 4, 1);
      return true;
    });
    // rótulos
    ctx.font = mono(11); ctx.fillStyle = C.suave;
    ctx.fillText("dados de treino", 16, 24);
    ctx.fillText("modelo de linguagem", netX - 10, 24);
    ctx.font = mono(12, 500);
    ctx.fillStyle = ativo ? C.seg : C.suave;
    ctx.fillText(ativo ? "▲ gatilho detectado → backdoor ativo" : "saída normal", netX - 10, H - 20);
    ctx.fillStyle = C.seg; ctx.fillText(`envenenados: ${s.envenenados}`, 16, H - 20);
  }

  /* 2 ─ Fígado: corte de tomografia, varredura e segmentação da lesão */
  function figado(ctx, W, H, t, s) {
    const cx = W / 2, cy = H / 2 + 6, rx = W * 0.36, ry = H * 0.36;
    if (!s.ok || s.W !== W) {
      s.ok = true; s.W = W;
      s.ruido = Array.from({ length: 900 }, () => [rnd(-1, 1), rnd(-1, 1), Math.random()]);
    }
    const ciclo = 7000, fase = (t % ciclo) / ciclo;
    // corpo
    ctx.fillStyle = "#1a1a1f"; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "#3a3a44"; ctx.lineWidth = 6; ctx.stroke();
    // granulação
    for (const [a, b, k] of s.ruido) {
      if (a * a + b * b > 1) continue;
      ctx.fillStyle = `rgba(242,241,238,${0.03 + k * 0.05})`;
      ctx.fillRect(cx + a * rx, cy + b * ry, 2, 2);
    }
    // coluna e rins
    ctx.fillStyle = "#55555f"; ctx.beginPath(); ctx.arc(cx, cy + ry * 0.62, ry * 0.16, 0, 7); ctx.fill();
    ctx.fillStyle = "#33333b";
    ctx.beginPath(); ctx.ellipse(cx + rx * 0.42, cy + ry * 0.35, rx * 0.12, ry * 0.2, 0.3, 0, 7); ctx.fill();
    // fígado (forma)
    const figadoPath = new Path2D();
    figadoPath.moveTo(cx - rx * 0.82, cy - ry * 0.1);
    figadoPath.bezierCurveTo(cx - rx * 0.85, cy - ry * 0.75, cx - rx * 0.1, cy - ry * 0.8, cx + rx * 0.2, cy - ry * 0.45);
    figadoPath.bezierCurveTo(cx + rx * 0.35, cy - ry * 0.25, cx - rx * 0.05, cy + ry * 0.05, cx - rx * 0.25, cy + ry * 0.35);
    figadoPath.bezierCurveTo(cx - rx * 0.5, cy + ry * 0.6, cx - rx * 0.8, cy + ry * 0.35, cx - rx * 0.82, cy - ry * 0.1);
    ctx.fillStyle = "#4a4a54"; ctx.fill(figadoPath);
    // lesão
    const lx = cx - rx * 0.42, ly = cy - ry * 0.25, lr = Math.min(rx, ry) * 0.17;
    ctx.fillStyle = "#6c6c78"; ctx.beginPath(); ctx.arc(lx, ly, lr, 0, 7); ctx.fill();
    ctx.fillStyle = "#5e5e69"; ctx.beginPath(); ctx.arc(cx - rx * 0.1, cy - ry * 0.42, lr * 0.45, 0, 7); ctx.fill();

    // varredura
    const sy = cy - ry + fase / 0.45 * 2 * ry;
    if (fase < 0.45) {
      const g = ctx.createLinearGradient(0, sy - 40, 0, sy);
      g.addColorStop(0, "rgba(110,242,193,0)"); g.addColorStop(1, "rgba(110,242,193,.18)");
      ctx.fillStyle = g; ctx.fillRect(cx - rx, sy - 40, rx * 2, 40);
      ctx.fillStyle = C.menta; ctx.fillRect(cx - rx, sy, rx * 2, 1.5);
    }
    // segmentação aparece depois da varredura
    const seg = Math.min(1, Math.max(0, (fase - 0.45) / 0.2));
    if (seg > 0) {
      ctx.save(); ctx.setLineDash([]);
      ctx.strokeStyle = C.menta; ctx.lineWidth = 2; ctx.globalAlpha = seg;
      ctx.stroke(figadoPath);
      ctx.fillStyle = "rgba(110,242,193,.08)"; ctx.fill(figadoPath);
      ctx.strokeStyle = C.seg; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(lx, ly, lr + 4, -Math.PI / 2, -Math.PI / 2 + seg * Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    const rotulo = Math.min(1, Math.max(0, (fase - 0.62) / 0.08));
    if (rotulo > 0) {
      ctx.globalAlpha = rotulo;
      ctx.strokeStyle = C.seg; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(lx - lr - 4, ly); ctx.lineTo(16 + 150, ly); ctx.stroke();
      ctx.fillStyle = "rgba(9,9,11,.85)"; ctx.fillRect(12, ly - 34, 158, 46);
      ctx.font = mono(11, 500); ctx.fillStyle = C.seg; ctx.fillText("LESÃO · LI-RADS 4", 20, ly - 16);
      ctx.fillStyle = C.texto; ctx.font = mono(11); ctx.fillText("Ø 2,1 cm · vol 4,8 cm³", 20, ly + 2);
      ctx.globalAlpha = 1;
    }
    ctx.font = mono(11); ctx.fillStyle = C.suave;
    ctx.fillText(fase < 0.45 ? "varrendo tomografia…" : seg < 1 ? "segmentando fígado e lesões…" : "classificação pronta", 16, H - 18);
    ctx.textAlign = "right"; ctx.fillText("ilustração", W - 16, H - 18); ctx.textAlign = "left";
  }

  /* 3 ─ Deepfake: o retrato alterna entre real e manipulado */
  function deepfake(ctx, W, H, t, s) {
    const P = window.RETRATO_PONTOS;
    if (!P) return;
    const ciclo = 6000, fase = (t % ciclo) / ciclo, falso = fase >= 0.5;
    const local = (fase % 0.5) / 0.5;
    const larg = Math.min(W * 0.62, H * 0.86 * P.proporcao);
    const ox = W * 0.08, oy = H - larg / P.proporcao, alt = larg / P.proporcao;
    const raio = Math.max(0.7, larg / Math.sqrt(P.N * 1.3) * 0.6);
    if (!s.ok) { s.ok = true; s.semente = 0; }
    if (falso && Math.floor(t / 120) !== s.semente) { s.semente = Math.floor(t / 120); s.faixa = rnd(0.25, 0.75); s.desl = rnd(-10, 10); }
    const verm = new Path2D(), norm = [new Path2D(), new Path2D(), new Path2D()];
    const regioes = [[0.38, 0.4, 0.09], [0.6, 0.4, 0.09], [0.5, 0.61, 0.1]]; // olhos e boca
    for (let i = 0; i < P.N; i++) {
      let px = ox + P.hx[i] * larg, py = oy + P.hy[i] * alt;
      const k = P.br[i];
      let quente = false;
      if (falso && local > 0.15) {
        for (const [rx, ry, rr] of regioes) {
          const dx = P.hx[i] - rx, dy = P.hy[i] - ry;
          if (dx * dx + dy * dy < rr * rr) { quente = true; break; }
        }
        if (Math.abs(P.hy[i] - s.faixa) < 0.025) px += s.desl;
      }
      const r = raio * (0.35 + k * 0.85);
      const p = quente ? verm : norm[k < 0.33 ? 0 : k < 0.66 ? 1 : 2];
      p.moveTo(px + r, py); p.arc(px, py, r, 0, 6.2832);
    }
    ["#33403d", "#8fa8a0", "#e3ebe7"].forEach((c, j) => { ctx.fillStyle = c; ctx.fill(norm[j]); });
    ctx.fillStyle = C.seg; ctx.fill(verm);

    // caixa de detecção
    const bx = ox + larg * 0.22, by = oy + alt * 0.18, bw = larg * 0.56, bh = alt * 0.6;
    ctx.strokeStyle = falso ? C.seg : C.menta; ctx.lineWidth = 2;
    const q = 16;
    [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]].forEach(([x, y, sx, sy]) => {
      ctx.beginPath(); ctx.moveTo(x + sx * q, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy * q); ctx.stroke();
    });
    // painel do veredito
    const px = W * 0.66, conf = falso ? 0.97 : 0.96;
    const barra = Math.min(1, local / 0.3) * conf;
    ctx.font = mono(11); ctx.fillStyle = C.suave; ctx.fillText("veredito", px, H * 0.34);
    ctx.font = `800 ${Math.round(W * 0.055)}px "Bricolage Grotesque", sans-serif`;
    ctx.fillStyle = falso ? C.seg : C.menta;
    ctx.fillText(falso ? "DEEPFAKE" : "REAL", px, H * 0.34 + W * 0.06);
    ctx.fillStyle = C.linha; ctx.fillRect(px, H * 0.5, W * 0.26, 6);
    ctx.fillStyle = falso ? C.seg : C.menta; ctx.fillRect(px, H * 0.5, W * 0.26 * barra, 6);
    ctx.font = mono(11); ctx.fillStyle = C.texto; ctx.fillText(`confiança ${(barra * 100).toFixed(0)}%`, px, H * 0.5 + 24);
    ctx.fillStyle = C.suave;
    ctx.fillText(falso ? "artefatos em" : "sem artefatos", px, H * 0.5 + 48);
    if (falso) ctx.fillText("olhos e boca", px, H * 0.5 + 64);
  }

  /* 4 ─ Honeypot: atacantes caem na isca, o servidor real fica intocado */
  function honeypot(ctx, W, H, t, s) {
    const TIPOS = [["força bruta SSH", C.seg], ["varredura de portas", C.ambar], ["injeção SQL", C.ia], ["botnet IoT", "#ff9ad5"]];
    if (!s.ok) { s.ok = true; s.at = []; s.ult = 0; s.log = []; s.pulso = -1e9; s.cont = TIPOS.map(() => 0); }
    const hx = W * 0.46, hy = H * 0.42, sx = W * 0.8, sy = H * 0.42;
    if (t - s.ult > 650) {
      s.ult = t;
      const lado = Math.random() * Math.PI * 2, tipo = (Math.random() * TIPOS.length) | 0;
      s.at.push({ x: hx + Math.cos(lado) * W * 0.6, y: hy + Math.sin(lado) * H * 0.7, tipo, rastro: [] });
    }
    // servidor real
    ctx.strokeStyle = C.menta; ctx.lineWidth = 1.5; ctx.fillStyle = "rgba(110,242,193,.06)";
    ctx.beginPath(); ctx.roundRect(sx - 34, sy - 40, 68, 80, 10); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.fillStyle = C.menta; ctx.fillRect(sx - 22, sy - 26 + i * 20, 6, 6); ctx.fillStyle = "#2a3b35"; ctx.fillRect(sx - 10, sy - 25 + i * 20, 30, 4); }
    ctx.font = mono(11); ctx.fillStyle = C.suave; ctx.textAlign = "center";
    ctx.fillText("servidor real", sx, sy + 58); ctx.fillStyle = C.menta; ctx.fillText("0 acessos", sx, sy + 74);
    // honeypot (isca)
    const p = Math.max(0, 1 - (t - s.pulso) / 600);
    ctx.fillStyle = `rgba(255,198,90,${0.1 + p * 0.25})`;
    ctx.beginPath(); ctx.arc(hx, hy, 34 + p * 14, 0, 7); ctx.fill();
    ctx.strokeStyle = C.ambar; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6; ctx[i ? "lineTo" : "moveTo"](hx + Math.cos(a) * 26, hy + Math.sin(a) * 26); }
    ctx.closePath(); ctx.stroke();
    ctx.fillStyle = C.ambar; ctx.font = mono(11, 500); ctx.fillText("isca", hx, hy + 4);
    ctx.fillStyle = C.suave; ctx.font = mono(11); ctx.fillText("honeypot", hx, hy + 52);
    ctx.textAlign = "left";
    // atacantes
    s.at = s.at.filter((a) => {
      const dx = hx - a.x, dy = hy - a.y, d = Math.hypot(dx, dy);
      a.x += dx / d * 2.6 + dy / d * 0.9; a.y += dy / d * 2.6 - dx / d * 0.9;
      a.rastro.push([a.x, a.y]); if (a.rastro.length > 14) a.rastro.shift();
      const cor = TIPOS[a.tipo][1];
      ctx.strokeStyle = cor; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.5; ctx.beginPath();
      a.rastro.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x, y)); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(a.x, a.y, 4, 0, 7); ctx.fill();
      if (d < 26) {
        s.pulso = t; s.cont[a.tipo]++;
        s.log.unshift([`203.0.113.${(Math.random() * 250 + 2) | 0}`, TIPOS[a.tipo][0], cor, (0.88 + Math.random() * 0.11).toFixed(2)]);
        s.log.length = Math.min(s.log.length, 4);
        return false;
      }
      return true;
    });
    // terminal de classificação
    const ty = H - 92;
    ctx.fillStyle = "rgba(9,9,11,.8)"; ctx.fillRect(12, ty, W * 0.62, 82);
    ctx.font = mono(10.5); ctx.fillStyle = C.suave; ctx.fillText("ML · classificação em tempo real", 22, ty + 17);
    s.log.forEach(([ip, tipo, cor, conf], i) => {
      ctx.globalAlpha = 1 - i * 0.2;
      ctx.fillStyle = C.suave; ctx.fillText(ip, 22, ty + 35 + i * 15);
      ctx.fillStyle = cor; ctx.fillText(`${tipo} (${conf})`, 22 + 120, ty + 35 + i * 15);
    });
    ctx.globalAlpha = 1;
  }

  /* 5 ─ Willbert: reconhece pessoas e tira foto pelo gesto */
  function willbert(ctx, W, H, t, s) {
    if (!s.ok) {
      s.ok = true;
      s.p = [
        { nome: "membro 0,98", fase: 0, base: 0.24, cor: C.menta },
        { nome: "membro 0,95", fase: 2, base: 0.52, cor: C.menta },
        { nome: "visitante", fase: 4, base: 0.78, cor: C.suave },
      ];
    }
    const ciclo = 8000, f = (t % ciclo) / ciclo;
    const gesto = f > 0.35 && f < 0.75;
    const conta = f > 0.45 && f < 0.75 ? 3 - Math.floor((f - 0.45) / 0.1) : 0;
    const flash = f > 0.75 && f < 0.82 ? 1 - (f - 0.75) / 0.07 : 0;
    // chão
    ctx.strokeStyle = C.linha; ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) { const y = H * 0.82 + i * i * 2.2; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    s.p.forEach((p, i) => {
      const x = W * p.base + Math.sin(t / 2400 + p.fase) * W * 0.04 * (i === 0 && gesto ? 0 : 1);
      const esc = Math.min(W, H * 1.3) / 560, cabY = H * 0.42, r = 30 * esc;
      // corpo
      ctx.fillStyle = "#24242b";
      ctx.beginPath(); ctx.roundRect(x - 52 * esc, cabY + r + 8 * esc, 104 * esc, 140 * esc, 40 * esc); ctx.fill();
      ctx.fillStyle = "#3a3a44"; ctx.beginPath(); ctx.arc(x, cabY, r, 0, 7); ctx.fill();
      // mãos levantadas
      if (i === 0 && gesto) {
        ctx.fillStyle = C.ambar;
        [-1, 1].forEach((sx) => { ctx.beginPath(); ctx.arc(x + sx * 58 * esc, cabY - 4 * esc, 11 * esc, 0, 7); ctx.fill(); });
        ctx.strokeStyle = C.ambar; ctx.setLineDash([3, 4]);
        ctx.strokeRect(x - 76 * esc, cabY - 22 * esc, 152 * esc, 40 * esc); ctx.setLineDash([]);
      }
      // caixa do rosto
      ctx.strokeStyle = p.cor; ctx.lineWidth = 2;
      const b = r + 10 * esc, q = 10 * esc;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
        ctx.beginPath(); ctx.moveTo(x + sx * b, cabY + sy * b - sy * q); ctx.lineTo(x + sx * b, cabY + sy * b); ctx.lineTo(x + sx * b - sx * q, cabY + sy * b); ctx.stroke();
      });
      ctx.font = mono(Math.min(10.5, W / 36), 500); ctx.fillStyle = p.cor; ctx.textAlign = "center";
      ctx.fillText(p.nome, x, cabY - b - 8); ctx.textAlign = "left";
    });
    ctx.font = mono(11); ctx.fillStyle = C.suave; ctx.fillText("argus · cam 01 · inferência na borda", 16, 24);
    if (gesto) { ctx.fillStyle = C.ambar; ctx.fillText("gesto: duas mãos abertas", 16, H - 18); }
    if (conta) {
      ctx.font = `800 ${Math.round(H * 0.22)}px "Bricolage Grotesque", sans-serif`;
      ctx.fillStyle = "rgba(242,241,238,.9)"; ctx.textAlign = "center";
      ctx.fillText(conta, W / 2, H * 0.3); ctx.textAlign = "left";
    }
    if (flash) { ctx.fillStyle = `rgba(255,255,255,${flash * 0.35})`; ctx.fillRect(0, 0, W, H); }
    if (f > 0.8) { ctx.font = mono(11, 500); ctx.fillStyle = C.menta; ctx.fillText("✓ foto salva · fundo removido", 16, H - 18); }
  }

  /* 6 ─ Caixa de areia: relevo com sombreamento, curvas de nível e água animada (cores do SARndbox).
         O mouse funciona como a mão na areia: levanta um morro onde passa, que desmancha devagar. */
  function areia(ctx, W, H, t, s) {
    const gw = 300, gh = Math.max(60, Math.round(300 * H / W));
    if (!s.ok || s.gh !== gh) {
      s.ok = true; s.gh = gh;
      s.off = document.createElement("canvas"); s.off.width = gw; s.off.height = gh;
      s.octx = s.off.getContext("2d"); s.img = s.octx.createImageData(gw, gh);
      s.h = new Float32Array(gw * gh); s.mao = new Float32Array(gw * gh); s.tAnt = t;
    }
    const dt = Math.min(0.1, Math.max(0, (t - s.tAnt) / 1000)); s.tAnt = t;
    const tt = t / 9000, h = s.h, mao = s.mao, d = s.img.data;
    // mão do visitante: levanta areia em volta do cursor; tudo desmancha devagar
    const m = s.m, mx = m && m.on ? (m.x / W) * gw : -999, my = m && m.on ? (m.y / H) * gh : -999;
    const R = gw * 0.09, dec = Math.exp(-dt * 0.35);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const k = j * gw + i;
      let v = mao[k] * dec;
      if (m && m.on) { const q = ((i - mx) ** 2 + (j - my) ** 2) / (R * R); if (q < 4) v += Math.exp(-q) * dt * 0.5; }
      mao[k] = Math.min(0.3, v);
      const x = i / gw * 5, y = j / gw * 5;
      h[k] = 0.47
        + 0.17 * Math.sin(x * 0.8 + tt) * Math.cos(y * 1.0 - tt * 0.7)
        + 0.09 * Math.sin(x * 1.6 - y * 1.2 + tt * 1.2)
        + 0.14 * Math.cos(x * 0.45 + y * 0.7 - tt * 0.5)
        + 0.035 * Math.sin(x * 3.1 + y * 2.7) + mao[k];
    }
    const NIVEL = 0.4;
    // rampa de cor por altura (água funda → rasa → areia → verdes → terra → pedra → neve)
    const RAMPA = [[0.4, 226, 206, 146], [0.45, 150, 186, 96], [0.54, 84, 152, 74], [0.64, 58, 118, 62], [0.74, 138, 110, 70], [0.84, 152, 138, 124], [0.97, 240, 238, 232]];
    const cor = (v) => {
      if (v <= RAMPA[0][0]) return RAMPA[0];
      for (let n = 1; n < RAMPA.length; n++) if (v <= RAMPA[n][0]) {
        const a = RAMPA[n - 1], b = RAMPA[n], k = (v - a[0]) / (b[0] - a[0]);
        return [v, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k];
      }
      return RAMPA[RAMPA.length - 1];
    };
    const PASSO = 0.03, ondas = t / 1000;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const k = j * gw + i, v = h[k];
      const vx = h[j * gw + Math.min(gw - 1, i + 1)] - h[j * gw + Math.max(0, i - 1)];
      const vy = h[Math.min(gh - 1, j + 1) * gw + i] - h[Math.max(0, j - 1) * gw + i];
      // sombreamento: luz vindo do canto de cima à esquerda
      const luz = Math.max(0.35, Math.min(1.35, 1 - (vx + vy) * 9));
      let r, g, b;
      if (v < NIVEL) {
        const fundo = Math.min(1, (NIVEL - v) / 0.25);
        const brilho = 0.09 * Math.sin(i * 0.11 + Math.sin(j * 0.07 + ondas * 0.8) * 2.4 + ondas * 1.3) + 0.05 * Math.sin(j * 0.09 - Math.sin(i * 0.05 - ondas * 0.6) * 2 - ondas);
        r = 40 - 30 * fundo; g = 140 - 95 * fundo; b = 205 - 85 * fundo;
        const e = 1 + brilho + (NIVEL - v < 0.012 ? 0.5 : 0);   // espuma na beira
        r *= e; g *= e; b *= e;
      } else {
        const c = cor(v); r = c[1] * luz; g = c[2] * luz; b = c[3] * luz;
      }
      // curvas de nível suaves (antisserrilhadas pela inclinação local), mais forte a cada 4
      if (v >= NIVEL) {
        const q = v / PASSO, fr = q - Math.floor(q), dist = Math.min(fr, 1 - fr);
        const incl = Math.max(1e-4, Math.hypot(vx, vy) / 2 / PASSO);
        const forte = Math.round(q) % 4 === 0;
        const lin = Math.max(0, 1 - dist / (incl * (forte ? 1.6 : 0.9)));
        const k2 = 1 - lin * (forte ? 0.6 : 0.42); r *= k2; g *= k2; b *= k2;
      }
      const o = k * 4; d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255;
    }
    s.octx.putImageData(s.img, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.drawImage(s.off, 0, 0, W, H);
    // luz do projetor e moldura da caixa
    const g = ctx.createRadialGradient(W / 2, H * 0.45, 10, W / 2, H / 2, W * 0.75);
    g.addColorStop(0, "rgba(255,250,235,.06)"); g.addColorStop(1, "rgba(0,0,0,.5)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (m && m.on) {   // a "mão"
      ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1.2; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.arc(m.x, m.y, (R / gw) * W, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.font = mono(11); ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.fillText(m && m.on ? "sua mão levanta a areia" : "passe o mouse para mexer na areia", 16, H - 18);
  }

  /* 7 ─ TheHacker: terminal que roda um fluxo de teste */
  function terminal(ctx, W, H, t, s) {
    const L = [
      ["$ thehacker scan --alvo app-de-teste.local", C.texto],
      ["[1/4] reconhecimento · 12 rotas encontradas", C.suave],
      ["[2/4] varredura de portas · 22, 80, 443 abertas", C.suave],
      ["[3/4] testes web · OWASP Top 10", C.suave],
      ["  ✓ cabeçalhos de segurança", C.menta],
      ["  ✓ autenticação", C.menta],
      ["  ! injeção SQL em /busca?q=", C.seg],
      ["  ! cookie sem HttpOnly", C.ambar],
      ["[4/4] relatório gerado · 2 achados", C.texto],
    ];
    const ciclo = 9000, f = (t % ciclo) / ciclo;
    const n = Math.min(L.length, Math.floor(f * 1.35 * L.length));
    const lh = Math.min(24, (H - 70) / L.length), fs = Math.max(10, Math.min(13, W / 42));
    ctx.fillStyle = "#121215"; ctx.fillRect(0, 0, W, 30);
    ["#4a4a52", "#4a4a52", "#4a4a52"].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(18 + i * 16, 15, 5, 0, 7); ctx.fill(); });
    ctx.font = mono(11); ctx.fillStyle = C.suave; ctx.textAlign = "center"; ctx.fillText("thehacker", W / 2, 19); ctx.textAlign = "left";
    ctx.font = mono(fs);
    for (let i = 0; i < n; i++) { ctx.fillStyle = L[i][1]; ctx.fillText(L[i][0], 18, 56 + i * lh); }
    if (n < L.length && Math.floor(t / 450) % 2) { ctx.fillStyle = C.texto; ctx.fillRect(18, 56 + n * lh - fs + 2, fs * 0.6, fs); }
  }

  return { envenenamento, figado, deepfake, honeypot, willbert, areia, terminal };
})();
