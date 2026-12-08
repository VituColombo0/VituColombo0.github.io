(() => {
  "use strict";
  const C = window.CONTEUDO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const AREA = { seg: "Segurança", ia: "IA", dados: "Dados", outros: "Outros" };
  const ponto = (a) => `<span class="area-ponto c-${a}">${AREA[a]}</span>`;
  const GH = "https://github.com/VituColombo0/";
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- textos ---------- */
  // textos: elemento que não existir é só ignorado (não trava o resto da página)
  const txt = (sel, v) => { const el = $(sel); if (el && v != null) el.textContent = v; };
  txt("#primeiro", C.primeiro);
  txt("#papel", C.papel);

  txt("#ano", new Date().getFullYear());
  if ($("#sobre-mim")) $("#sobre-mim").innerHTML = (C.sobreMim || []).map((p) => `<p>${esc(p)}</p>`).join("");
  if ($("#fatos")) $("#fatos").innerHTML = (C.fatos || []).map((f) => `<li><span>${esc(f.rotulo)}</span>${esc(f.valor)}</li>`).join("");
  if ($("#areas")) $("#areas").innerHTML = (C.areas || []).map((a) => `<li class="c-${esc(a.area)}"><strong>${esc(a.titulo)}.</strong> ${esc(a.texto)}</li>`).join("");

  /* ---------- entrevistas: capa do vídeo; no clique vira o player do YouTube ali mesmo ---------- */
  if ($("#lista-entrevistas")) {
    // sem "video" (matéria escrita, podcast, rádio): o cartão inteiro vira link para "link", com o texto de "acao"
    const semVideo = (e, i) => `
      <a class="entrevista surge" href="${esc(e.link || "#")}" target="_blank" rel="noopener" style="--sd:${i * 0.08}s">
        <div class="video">
          <canvas class="video-capa" data-visual="${esc(e.capa || "tv")}" data-tema="${esc(e.tema || "")}" data-veiculo="${esc(e.veiculo || "")}"></canvas>
          <span class="video-veu"></span>
          <span class="video-selo"><i></i>${esc(e.veiculo || "")}</span>
        </div>
        <div class="entrevista-corpo">
          <span class="entrevista-meta">${[e.quando, e.tema].filter(Boolean).map(esc).join(" · ")}</span>
          <h3>${esc(e.titulo || "")}</h3>
          <p>${esc(e.texto || "")}</p>
          <span class="entrevista-ver">${esc(e.acao || "Ler a matéria")} ↗</span>
        </div>
      </a>`;
    $("#lista-entrevistas").innerHTML = (C.entrevistas || []).map((e, i) => !e.video ? semVideo(e, i) : `
      <article class="entrevista surge" style="--sd:${i * 0.08}s">
        <button type="button" class="video" data-id="${esc(e.video)}" aria-label="Assistir: ${esc(e.titulo)}">
          <canvas class="video-capa" data-visual="${esc(e.capa)}"></canvas>
          <span class="video-veu"></span>
          <span class="video-selo"><i></i>${esc(e.veiculo)}</span>
          <span class="video-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></span>
          <span class="video-tempo">▶ ${esc(e.duracao)}</span>
        </button>
        <div class="entrevista-corpo">
          <span class="entrevista-meta">${esc(e.quando)} · ${esc(e.tema)}</span>
          <h3>${esc(e.titulo)}</h3>
          <p>${esc(e.texto)}</p>
          <a class="entrevista-ver" href="https://youtu.be/${esc(e.video)}" target="_blank" rel="noopener">Abrir no YouTube ↗</a>
        </div>
      </article>`).join("");
    $$(".video").forEach((b) => b.addEventListener("click", () => {
      const f = document.createElement("iframe");
      f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.id)}?autoplay=1&rel=0`;
      f.title = b.getAttribute("aria-label"); f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
      f.className = "video-player"; b.parentNode.insertBefore(f, b); b.remove();
    }));
  }

  /* ---------- artigos: mesmo cartão das entrevistas; seção e link do menu só aparecem quando há algum ---------- */
  const artigos = C.artigos || [];
  if ($("#lista-artigos") && artigos.length) {
    $("#artigos").hidden = false;
    $$('.topo nav a[href="#artigos"]').forEach((a) => { a.hidden = false; });
    $("#lista-artigos").innerHTML = artigos.map((a, i) => `
      <a class="entrevista artigo surge" href="${esc(a.link || "#")}" target="_blank" rel="noopener" style="--sd:${i * 0.08}s">
        <div class="video">
          <canvas class="video-capa" data-visual="${esc(a.capa || "capa-artigo")}" data-tema="${esc(a.tema || "")}" data-veiculo="${esc(a.veiculo || "")}"></canvas>
          <span class="video-veu"></span>
          <span class="video-selo"><i></i>${esc(a.tipo || "Artigo")}</span>
        </div>
        <div class="entrevista-corpo">
          <span class="entrevista-meta">${[a.veiculo, a.quando, a.tema].filter(Boolean).map(esc).join(" · ")}</span>
          <h3>${esc(a.titulo || "")}</h3>
          <p>${esc(a.texto || "")}</p>
          <span class="entrevista-ver">Ler o artigo ↗</span>
        </div>
      </a>`).join("");
  }

  /* ---------- destaques ---------- */
  $("#lista-destaques").innerHTML = C.destaques
    .map((p, i) => `
      <a class="dest surge" href="${esc(p.link)}" target="_blank" rel="noopener" style="--sd:${(i % 2) * 0.08}s">
        <div class="dest-visual"><canvas data-visual="${esc(p.visual)}"></canvas></div>
        <div class="dest-corpo">
          <div class="dest-meta">${p.area.map(ponto).join("")}</div>
          <h3>${esc(p.titulo)}</h3>
          <p class="sub">${esc(p.sub)}</p>
          <p class="txt">${esc(p.texto)}</p>
          <div class="stack">${p.stack.map((s) => `<span>${esc(s)}</span>`).join("")}</div>
          <span class="abrir">Abrir no GitHub →</span>
        </div>
      </a>`)
    .join("");

  /* ---------- todos os repositórios ---------- */
  const LANG = { Python: "#3572A5", JavaScript: "#f1e05a", HTML: "#e34c26", Kotlin: "#A97BFF", TypeScript: "#3178c6", Docs: "#8a8a92" };
  const CORA = { seg: "#d9907f", ia: "#aaa5d6", dados: "#9fd8c4", outros: "#8a8a92" };
  // capa gerada a partir do nome: mesmo repositório, mesma arte
  function capa(nome, cor) {
    let h = 2166136261;
    for (const ch of nome) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const r = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
    const tipo = Math.floor(r() * 3);
    let arte = "";
    if (tipo === 0) { // ondas
      for (let k = 0; k < 7; k++) {
        const y = 20 + k * 11, a = 6 + r() * 10, f = 0.02 + r() * 0.03, fase = r() * 6;
        let d = `M0 ${y}`;
        for (let x = 0; x <= 320; x += 10) d += ` L${x} ${(y + Math.sin(x * f + fase) * a).toFixed(1)}`;
        arte += `<path d="${d}" fill="none" stroke="${cor}" stroke-opacity="${(0.15 + k * 0.06).toFixed(2)}" stroke-width="1.2"/>`;
      }
    } else if (tipo === 1) { // anéis
      const cx = 60 + r() * 200, cy = 20 + r() * 60;
      for (let k = 1; k < 9; k++) arte += `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${k * 14}" fill="none" stroke="${cor}" stroke-opacity="${(0.5 - k * 0.05).toFixed(2)}"/>`;
    } else { // grade de pontos com destaques
      for (let x = 12; x < 320; x += 16) for (let y = 10; y < 100; y += 16) {
        const on = r() < 0.18;
        arte += `<circle cx="${x}" cy="${y}" r="${on ? 2.6 : 1.2}" fill="${cor}" fill-opacity="${on ? 0.75 : 0.18}"/>`;
      }
    }
    return `<svg viewBox="0 0 320 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${arte}</svg>`;
  }
  $("#lista-repos").innerHTML = C.repositorios
    .map((r, i) => `
      <a class="repo surge" data-area="${esc(r.area)}" href="${GH}${encodeURIComponent(r.nome)}" target="_blank" rel="noopener" style="--c:${CORA[r.area]};--sd:${(i % 3) * 0.05}s">
        <div class="repo-capa">${window.VISUAIS && window.VISUAIS[r.nome] ? `<canvas data-visual="${esc(r.nome)}" data-cor="${CORA[r.area]}"></canvas>` : capa(r.nome, CORA[r.area])}</div>
        <div class="repo-corpo">
          <div class="repo-topo"><h4>${esc(r.titulo || r.nome)}</h4><span class="seta">↗</span></div>
          <p>${esc(r.desc)}</p>
          <span class="repo-area">${AREA[r.area]}</span>
        </div>
      </a>`)
    .join("");
  const filtros = $$(".filtro");
  filtros.forEach((b) => b.addEventListener("click", () => {
    const f = b.dataset.f;
    filtros.forEach((x) => x.classList.toggle("ativo", x === b));
    $$(".repo").forEach((r) => r.classList.toggle("oculto", f !== "todos" && r.dataset.area !== f));
  }));

  /* ---------- carreira ---------- */
  const tempo = (lista) => lista
    .map((c) => `
      <li class="surge">
        <span class="q">${esc(c.quando)}</span>
        <h4>${esc(c.cargo)}</h4>
        <span class="o">${esc(c.onde)}</span>
        ${c.itens.length ? `<ul>${c.itens.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}
      </li>`)
    .join("");
  $("#lista-prof").innerHTML = tempo(C.carreira.profissional);
  $("#lista-acad").innerHTML = tempo(C.carreira.academica);

  /* ---------- contato ---------- */
  const email = $("#email");
  email.textContent = C.email;
  email.href = "mailto:" + C.email;
  $("#links").innerHTML = C.links.map((l) => `<a href="${esc(l.link)}" target="_blank" rel="noopener">${esc(l.rotulo)} ↗</a>`).join("");

  /* ---------- topo ---------- */
  const topo = $(".topo");
  const aoRolar = () => topo.classList.toggle("rolado", scrollY > 30);
  // nome pequeno no canto do menu: aparece quando o nome grande (h1) sai da tela, para não repetir
  const nomeGrande = $(".hero h1");
  if (nomeGrande) new IntersectionObserver(([e]) => topo.classList.toggle("com-nome", !e.isIntersecting && e.boundingClientRect.top < 0),
    { rootMargin: "-60px 0px 0px 0px" }).observe(nomeGrande);
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  /* ---------- aparições ---------- */
  const alvos = $$(".surge");
  if (semMovimento || !("IntersectionObserver" in window)) alvos.forEach((el) => el.classList.add("visto"));
  else {
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    alvos.forEach((el) => io.observe(el));
  }

  /* ---------- plano B do personagem: se o 3D não subir em 8 s (se ele chegar depois, toma o lugar), mostra o retrato de pontos ---------- */
  setTimeout(() => {
    if (!$("#avatar canvas") && !document.documentElement.classList.contains("sem-3d")) {
      document.documentElement.classList.add("sem-3d");
      window.iniciarRetrato && window.iniciarRetrato();
    }
  }, 8000);

  /* ---------- animações dos destaques ---------- */
  $$("canvas[data-visual]").forEach((cv) => {
    const fn = window.VISUAIS && window.VISUAIS[cv.dataset.visual];
    if (!fn) return;
    const ctx = cv.getContext("2d");
    const estado = { m: { x: 0, y: 0, on: false, cliques: 0 }, cor: cv.dataset.cor, tema: cv.dataset.tema, veiculo: cv.dataset.veiculo };
    const alvo = cv.closest("a, article, .destaque") || cv;
    alvo.addEventListener("pointermove", (e) => {
      const r = cv.getBoundingClientRect(); estado.m.x = e.clientX - r.left; estado.m.y = e.clientY - r.top;
      // com "reduzir movimento" a animação só anda enquanto a pessoa mexe nela
      if (semMovimento && !estado.m.on && visivel) { estado.m.on = true; requestAnimationFrame(laco); }
      estado.m.on = true;
    });
    alvo.addEventListener("pointerleave", () => { estado.m.on = false; });
    let W = 0, H = 0, visivel = false;
    const t0 = performance.now();
    const medir = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    let tParado = 4200, ultimoQ = 0;   // com "reduzir movimento": relógio só anda durante a interação
    const desenhar = (agora) => {
      if (semMovimento) { if (estado.m.on && ultimoQ) tParado += Math.min(50, agora - ultimoQ); ultimoQ = agora; }
      ctx.clearRect(0, 0, W, H); fn(ctx, W, H, semMovimento ? tParado : agora - t0, estado);
    };
    const laco = (agora) => { if (!visivel) return; desenhar(agora); if (!semMovimento || estado.m.on) requestAnimationFrame(laco); else ultimoQ = 0; };
    new ResizeObserver(() => { medir(); if (semMovimento) desenhar(0); }).observe(cv);
    new IntersectionObserver(([e]) => {
      const antes = visivel; visivel = e.isIntersecting;
      if (visivel && !antes) requestAnimationFrame(laco);
    }).observe(cv);
  });
})();
