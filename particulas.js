// Fundo da página inteira (fixo): partículas nas cores das áreas.
// Sobem devagar, fogem do mouse, ligam-se por linhas finas perto dele e espalham num "estouro"
// (evento window "estouro" com {x, y, cor} em coordenadas da tela, disparado pelo 3D no clique).
(() => {
  "use strict";
  const cv = document.createElement("canvas");
  cv.className = "particulas"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);   // fundo fixo da página inteira
  const ctx = cv.getContext("2d");
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CORES = ["#d9907f", "#aaa5d6", "#9fd8c4", "#e9e7e2"];
  const RAIO = 170;               // alcance do mouse (px)
  const RAIO_BONECO = 330;        // em cima do boneco: alcance maior, senão o efeito fica escondido atrás dele
  let raio = RAIO, raioAlvo = RAIO;
  let W = 0, H = 0, dpr = 1, pts = [];
  const mouse = { x: -1e4, y: -1e4, ativo: false };

  function criar() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(220, Math.max(60, (W * H) / 7500)));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: 0, vy: 0, sobe: 6 + Math.random() * 16, fase: Math.random() * 6.28,
      r: 0.8 + Math.random() * 1.8, cor: CORES[(Math.random() * CORES.length) | 0], a: 0.25 + Math.random() * 0.5,
    }));
  }
  criar();
  new ResizeObserver(criar).observe(cv);

  addEventListener("pointermove", (e) => {
    const r = cv.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.ativo = true;
    const alvo = e.target && e.target.closest ? e.target.closest(".hero-personagem") : null;
    raioAlvo = alvo ? RAIO_BONECO : RAIO;
  }, { passive: true });
  document.addEventListener("pointerleave", () => { mouse.ativo = false; mouse.x = mouse.y = -1e4; });
  addEventListener("estouro", (e) => {
    const r = cv.getBoundingClientRect(), d = e.detail || {};
    const ex = d.x - r.left, ey = d.y - r.top;
    for (const p of pts) {
      const dx = p.x - ex, dy = p.y - ey, dist = Math.hypot(dx, dy) || 1;
      if (dist < 320) {
        const f = (1 - dist / 320) * 520;
        p.vx += (dx / dist) * f; p.vy += (dy / dist) * f;
        if (d.cor && Math.random() < 0.5) p.cor = d.cor;
      }
    }
  });

  let visivel = true, ultimo = performance.now();
  new IntersectionObserver(([e]) => {
    const a = visivel; visivel = e.isIntersecting;
    if (visivel && !a) { ultimo = performance.now(); requestAnimationFrame(quadro); }
  }).observe(cv);

  const inicio = performance.now();
  function quadro(agora) {
    const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
    const t = agora / 1000;
    ctx.clearRect(0, 0, W, H);
    const surge = semMovimento ? 1 : Math.min(1, (agora - inicio) / 1200);
    raio += (raioAlvo - raio) * Math.min(1, 4 * dt);
    const RAIO = raio;
    // linhas finas entre partículas perto do mouse (constelação)
    if (mouse.ativo) {
      const perto = pts.filter((p) => Math.hypot(p.x - mouse.x, p.y - mouse.y) < RAIO * 1.6);
      ctx.lineWidth = 0.6;
      for (let i = 0; i < perto.length; i++) for (let j = i + 1; j < perto.length; j++) {
        const a = perto[i], b = perto[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 85) {
          ctx.strokeStyle = `rgba(233,231,226,${(1 - d / 85) * 0.22})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const p of pts) {
      {
        // fuga do mouse (vale também com "reduzir movimento": só mexe quando a pessoa mexe o mouse)
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < RAIO && d > 0.1) { const k = 1 - d / RAIO, f = k * k * 2400 * dt, g = k * 700 * dt; p.vx += (dx / d) * f - (dy / d) * g; p.vy += (dy / d) * f + (dx / d) * g; }
        p.vx *= 1 - Math.min(1, 2.2 * dt); p.vy *= 1 - Math.min(1, 2.2 * dt);
        const deriva = semMovimento ? 0 : 1;   // subida lenta e balanço só sem "reduzir movimento"
        p.x += (p.vx + Math.sin(t * 0.6 + p.fase) * 6 * deriva) * dt;
        p.y += (p.vy - p.sobe * deriva) * dt;
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.y > H + 12) p.y = -8;
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
      }
      const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      const brilho = d < RAIO * 1.6 ? 1 + (1 - d / (RAIO * 1.6)) * 1.2 : 1;
      ctx.globalAlpha = Math.min(1, p.a * brilho) * surge;
      ctx.fillStyle = p.cor;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (brilho > 1 ? 1 + (brilho - 1) * 0.4 : 1), 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (visivel) requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
})();
