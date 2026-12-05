// Retrato de pontos (plano B quando o navegador não tem WebGL): os pontos se montam no rosto e fogem do cursor.
// Decodifica os pontos já ao carregar (a animação de deepfake também usa).
(() => {
  const R = window.RETRATO;
  if (!R) return;
  const bin = atob(R.dados), N = R.pontos;
  const hx = new Float32Array(N), hy = new Float32Array(N), br = new Float32Array(N);
  for (let i = 0, o = 0; i < N; i++, o += 5) {
    hx[i] = (bin.charCodeAt(o) | (bin.charCodeAt(o + 1) << 8)) / 65535;
    hy[i] = (bin.charCodeAt(o + 2) | (bin.charCodeAt(o + 3) << 8)) / 65535;
    br[i] = Math.pow(bin.charCodeAt(o + 4) / 255, 1.6);
  }
  window.RETRATO_PONTOS = { hx, hy, br, N, proporcao: R.proporcao };
})();

window.iniciarRetrato = () => {
  "use strict";
  const R = window.RETRATO;
  const cv = document.getElementById("retrato");
  if (!R || !cv) return;
  const ctx = cv.getContext("2d");
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // decodifica: x,y uint16 LE + brilho uint8
  const bin = atob(R.dados);
  const N = R.pontos;
  const hx = new Float32Array(N), hy = new Float32Array(N), br = new Float32Array(N);
  for (let i = 0, o = 0; i < N; i++, o += 5) {
    hx[i] = (bin.charCodeAt(o) | (bin.charCodeAt(o + 1) << 8)) / 65535;
    hy[i] = (bin.charCodeAt(o + 2) | (bin.charCodeAt(o + 3) << 8)) / 65535;
    br[i] = Math.pow(bin.charCodeAt(o + 4) / 255, 1.6);
  }
  window.RETRATO_PONTOS = { hx, hy, br, N, proporcao: R.proporcao };

  const x = new Float32Array(N), y = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
  const atraso = new Float32Array(N);
  let W = 0, H = 0, ox = 0, oy = 0, esc = 1, raio = 1.6, dpr = 1;

  function medir() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // encaixa o retrato (largura/altura = proporcao)
    const larg = Math.min(W * 0.98, H * 0.98 * R.proporcao);
    esc = larg; // hx * esc = px
    ox = (W - larg) / 2;
    oy = H - larg / R.proporcao; // encosta embaixo
    raio = Math.max(0.9, (larg / Math.sqrt(N * 1.3)) * 0.62);
  }

  function espalhar(forte) {
    for (let i = 0; i < N; i++) {
      if (forte) {
        const a = Math.random() * Math.PI * 2, f = 6 + Math.random() * 22;
        vx[i] += Math.cos(a) * f; vy[i] += Math.sin(a) * f;
        atraso[i] = 0;
      } else {
        x[i] = Math.random() * W; y[i] = Math.random() * H;
        vx[i] = vy[i] = 0;
        atraso[i] = hy[i] * 1100 + Math.random() * 350; // monta de cima para baixo
      }
    }
  }

  const rato = { x: -1e4, y: -1e4, ativo: false };
  cv.addEventListener("pointermove", (e) => {
    const r = cv.getBoundingClientRect();
    rato.x = e.clientX - r.left; rato.y = e.clientY - r.top; rato.ativo = true;
  });
  cv.addEventListener("pointerleave", () => { rato.ativo = false; rato.x = rato.y = -1e4; });
  cv.addEventListener("click", () => { if (!semMovimento) espalhar(true); });

  // cores por nível de brilho (8 baldes = 8 fills por quadro)
  const NIV = 9;
  const corNivel = (k, scan) => {
    const a = [22, 60, 56], b = [236, 255, 246], m = [110, 242, 193];
    const t = Math.min(1, k);
    let c = a.map((v, j) => v + (b[j] - v) * t);
    if (scan) c = c.map((v, j) => v + (m[j] - v) * 0.55);
    return `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  };
  const cores = [[], []];
  for (let n = 0; n < NIV; n++) { cores[0].push(corNivel(n / (NIV - 1), false)); cores[1].push(corNivel(Math.min(1, n / (NIV - 1) + 0.35), true)); }

  let t0 = performance.now(), visivel = true;

  function quadro(agora) {
    const t = agora - t0;
    ctx.clearRect(0, 0, W, H);

    // faixa de varredura: desce a cada 5 s
    const ciclo = (t % 5000) / 1600;
    const scanY = -1e4; // sem varredura: visual mais calmo
    const R2 = 95, R2q = R2 * R2;

    const paths = [[], []];
    for (let n = 0; n < NIV; n++) { paths[0].push(new Path2D()); paths[1].push(new Path2D()); }

    for (let i = 0; i < N; i++) {
      const tx = ox + hx[i] * esc + (semMovimento ? 0 : Math.sin(t / 900 + hy[i] * 9) * 0.5);
      const ty = oy + hy[i] * (esc / R.proporcao);
      if (semMovimento) { x[i] = tx; y[i] = ty; }
      else if (t > atraso[i]) {
        // mola até a posição do rosto
        vx[i] += (tx - x[i]) * 0.045; vy[i] += (ty - y[i]) * 0.045;
        // repulsão do cursor
        if (rato.ativo) {
          const dx = x[i] - rato.x, dy = y[i] - rato.y, d2 = dx * dx + dy * dy;
          if (d2 < R2q && d2 > 0.01) {
            const d = Math.sqrt(d2), f = (1 - d / R2) ** 2 * 7;
            vx[i] += (dx / d) * f; vy[i] += (dy / d) * f;
          }
        }
        vx[i] *= 0.8; vy[i] *= 0.8;
        x[i] += vx[i]; y[i] += vy[i];
      }
      const noScan = Math.abs(y[i] - scanY) < 14 ? 1 : 0;
      const k = br[i];
      const nivel = Math.min(NIV - 1, Math.round(Math.min(1, k + (noScan ? 0.35 : 0)) * (NIV - 1)));
      const r = raio * (0.28 + k * 0.72) * (noScan ? 1.2 : 1);
      paths[noScan][nivel].moveTo(x[i] + r, y[i]);
      paths[noScan][nivel].arc(x[i], y[i], r, 0, 6.2832);
    }
    for (let s = 0; s < 2; s++) for (let n = 0; n < NIV; n++) { ctx.fillStyle = cores[s][n]; ctx.fill(paths[s][n]); }

    // linha do scan
    if (scanY > 0) {
      const g = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 2);
      g.addColorStop(0, "rgba(110,242,193,0)"); g.addColorStop(1, "rgba(110,242,193,.16)");
      ctx.fillStyle = g; ctx.fillRect(ox, scanY - 30, esc, 32);
      ctx.fillStyle = "rgba(110,242,193,.7)"; ctx.fillRect(ox, scanY, esc, 1);
    }

    if (!semMovimento && visivel) requestAnimationFrame(quadro);
  }

  medir();
  espalhar(false);
  new ResizeObserver(() => { medir(); if (semMovimento) requestAnimationFrame(quadro); }).observe(cv);
  new IntersectionObserver(([e]) => {
    const antes = visivel; visivel = e.isIntersecting;
    if (visivel && !antes && !semMovimento) requestAnimationFrame(quadro);
  }).observe(cv);
  requestAnimationFrame(quadro);
};
