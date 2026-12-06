// Boneco 3D do Victor em estilo de animação (cabeça grande, olhos ovais), modelado por script no Blender.
// Cabeça e olhos seguem o mouse com mola amortecida; ele pisca, respira, balança o corpo, acena ao abrir a página
// e no clique (com pulinho). Em volta orbitam três ícones das áreas (cadeado = segurança, chip = IA, banco = dados)
// num anel inclinado, com brilho. Mouse sobre um ícone: a órbita para e ele cresce; clique: ele pula, gira e solta
// partículas da cor dele no fundo (evento "estouro" para particulas.js).
// Gerador do modelo: ferramentas/personagem/boneco.py (não publicado).
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const MODELO = new URL("modelos/victor.glb?v=8", import.meta.url).href;
// enquadramento (metros, coordenadas do modelo): corpo inteiro, do tênis até um pouco acima do capuz
const BAIXO = 0.52, CIMA = 1.97, MEIA_LARGURA = 0.3;
const AREAS = [
  { area: "seg", nome: "Segurança", cor: 0xd9907f, css: "#d9907f" },
  { area: "ia", nome: "IA", cor: 0xaaa5d6, css: "#aaa5d6" },
  { area: "dados", nome: "Dados", cor: 0x9fd8c4, css: "#9fd8c4" },
];
// anel das órbitas: na frente passa na altura da barriga, atrás some atrás da cabeça
const ANEL = { y: 1.24, incl: 0.3, rz: 0.36 };

const palco = document.getElementById("avatar");
const balao = document.getElementById("balao");
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

function semWebGL(motivo) {
  console.warn("avatar3d:", motivo);
  document.documentElement.classList.add("sem-3d");
  window.iniciarRetrato && window.iniciarRetrato();
}

let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
catch (e) { semWebGL(e); }
if (renderer) montar().catch(semWebGL);

/* ---------- texturas e materiais ---------- */
function texturaBrilho() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,.55)");
  r.addColorStop(0.6, "rgba(255,255,255,.12)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const BRILHO = texturaBrilho();
const verniz = (cor) => new THREE.MeshPhysicalMaterial({
  color: cor, roughness: 0.3, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.12, emissive: cor, emissiveIntensity: 0.14,
});
const metal = new THREE.MeshStandardMaterial({ color: 0xdedee4, metalness: 0.85, roughness: 0.22 });
const escuro = new THREE.MeshStandardMaterial({ color: 0x141419, roughness: 0.5 });
const luzinha = (cor) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(1.6) });

/* ---------- ícones das áreas ---------- */
function cadeado(cor) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.095, 0.056, 4, 0.02), verniz(cor)));
  const arco = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.0105, 12, 32, Math.PI), metal);
  arco.position.y = 0.07;
  g.add(arco);
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0105, 0.03, 12), metal);
    p.position.set(s * 0.035, 0.055, 0); g.add(p);
  }
  const furo = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 16), escuro);
  furo.rotation.x = Math.PI / 2; furo.position.set(0, 0.008, 0.028);
  const fenda = new THREE.Mesh(new RoundedBoxGeometry(0.008, 0.026, 0.012, 2, 0.003), escuro); fenda.position.set(0, -0.01, 0.028);
  g.add(furo, fenda);
  return g;
}
function chip(cor) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(0.115, 0.115, 0.026, 3, 0.012), verniz(cor)));
  const miolo = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.06, 0.03, 2, 0.008), escuro); g.add(miolo);
  const nucleo = new THREE.Mesh(new RoundedBoxGeometry(0.026, 0.026, 0.034, 2, 0.005), luzinha(cor));
  nucleo.name = "pulsa"; g.add(nucleo);
  const pino = new RoundedBoxGeometry(0.012, 0.03, 0.009, 2, 0.003);
  for (let i = -1; i <= 1; i++) for (const lado of [0, 1, 2, 3]) {
    const p = new THREE.Mesh(pino, metal), a = (lado * Math.PI) / 2;
    p.position.set(Math.cos(a) * 0.07 - Math.sin(a) * i * 0.032, Math.sin(a) * 0.07 + Math.cos(a) * i * 0.032, 0);
    p.rotation.z = a + Math.PI / 2; g.add(p);
  }
  return g;
}
function banco(cor) {
  const g = new THREE.Group(), m = verniz(cor);
  for (let i = 0; i < 3; i++) {
    const y = (i - 1) * 0.042;
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.034, 36), m); c.position.y = y; g.add(c);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 8), luzinha(cor));
    led.position.set(0.026, y, 0.043); led.name = "pulsa"; g.add(led);
    if (i < 2) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.008, 36), escuro); f.position.y = y + 0.021; g.add(f); }
  }
  return g;
}

async function montar() {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  palco.appendChild(renderer.domElement);
  // chegou atrasado (rede lenta) depois do plano B do site.js: o 3D volta a ocupar o lugar do retrato
  document.documentElement.classList.remove("sem-3d");

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.5, 12);
  cena.add(new THREE.HemisphereLight(0xf1f4ff, 0x26262c, 0.85));
  const chave = new THREE.DirectionalLight(0xfff4ea, 2.2); chave.position.set(4, 4.5, 5); cena.add(chave);
  const contorno = new THREE.DirectionalLight(0xc9e6dc, 1.6); contorno.position.set(-2.5, 3, -6); cena.add(contorno);
  const preench = new THREE.DirectionalLight(0xffe0cc, 0.4); preench.position.set(-4, 1, 4); cena.add(preench);

  const gltf = await new GLTFLoader().loadAsync(MODELO);
  const modelo = gltf.scene;
  const no = (nome) => {
    const o = modelo.getObjectByName(nome);
    if (!o) throw new Error("modelo sem o nó " + nome);
    return o;
  };
  const cabeca = no("Cabeca");
  const olhos = [no("Olho_E"), no("Olho_D")];
  const pupilas = [no("Pupila_E"), no("Pupila_D")];
  const sobrancelhas = [no("Sobrancelha_E"), no("Sobrancelha_D")];
  const sobrY = sobrancelhas.map((s) => s.position.y);
  const bracos = [no("Braco_E"), no("Braco_D")];
  modelo.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
  const corpo = new THREE.Group(); corpo.add(modelo); cena.add(corpo);

  /* ---------- ícones em órbita ---------- */
  const fabrica = { seg: cadeado, ia: chip, dados: banco };
  const icones = AREAS.map((a, k) => {
    const o = fabrica[a.area](a.cor);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: BRILHO, color: a.cor, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.setScalar(0.34);
    halo.visible = false;   // em placa de vídeo real o brilho virava um disco escuro (parecia bolinha de notificação)
    const g = new THREE.Group(); g.add(halo, o); cena.add(g);
    o.traverse((m) => { m.userData.icone = k; });
    const pulsa = []; o.traverse((m) => { if (m.name === "pulsa") pulsa.push(m); });
    return { ...a, g, o, halo, pulsa, ang: [-1.5, 0.2, 1.65][k] ?? 0, base: [-1.5, 0.2, 1.65][k] ?? 0, escala: 0.001, foco: 0, volta: 0, pop: -1e9 };
  });
  // trilha do anel (bem discreta)
  const pts = [];
  for (let i = 0; i <= 128; i++) { const a = (i / 128) * Math.PI * 2; pts.push(new THREE.Vector3(Math.sin(a), -Math.cos(a), Math.cos(a))); }
  const anelGeo = new THREE.BufferGeometry().setFromPoints(pts);
  const anel = new THREE.LineLoop(anelGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
  cena.add(anel);

  /* ---------- câmera: corpo inteiro ---------- */
  const tan = (fov) => Math.tan(THREE.MathUtils.degToRad(fov / 2));
  let raioX = 0.55;
  function medir() {
    const r = palco.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    const meio = tan(camera.fov);
    const d = Math.max(((CIMA - BAIXO) / 2) / meio, MEIA_LARGURA / (meio * camera.aspect));
    const y = (CIMA + BAIXO) / 2;
    camera.position.set(0, y + 0.08, d);
    camera.lookAt(0, y, 0);
    camera.updateProjectionMatrix();
    raioX = Math.min(0.58, d * meio * camera.aspect - 0.12);   // o anel cabe na largura da tela
    anel.scale.set(raioX, ANEL.incl, ANEL.rz); anel.position.y = ANEL.y;
  }
  new ResizeObserver(medir).observe(palco); medir();

  /* ---------- interação ---------- */
  const alvo = { x: 0, y: 0 }, atual = { x: 0, y: 0, vx: 0, vy: 0 };
  const inicio = performance.now();
  let ultimoMov = -1e9, aceno = inicio + 900, pulo = -1e9, proxPiscar = 1.8, inicioPiscar = -10;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), mouse3 = new THREE.Vector3(9, 9, 0);
  const plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  let sobre = -1, dentro = false;

  function dizerOi() {
    if (!balao) return;
    balao.classList.remove("mostra"); void balao.offsetWidth; balao.classList.add("mostra");
  }
  setTimeout(dizerOi, 1100);

  function apontar(e) {
    const r = renderer.domElement.getBoundingClientRect();
    dentro = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (!ray.ray.intersectPlane(plano, mouse3)) mouse3.set(9, 9, 0);
    sobre = -1;
    if (dentro) {
      // o boneco entra no teste: ícone escondido atrás dele não reage
      const hit = ray.intersectObjects([modelo, ...icones.map((i) => i.o)], true)[0];
      if (hit && hit.object.userData.icone !== undefined) sobre = hit.object.userData.icone;
    }
    renderer.domElement.style.cursor = sobre >= 0 ? "pointer" : "";
  }
  addEventListener("pointermove", (e) => {
    const r = palco.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.3;
    alvo.x = THREE.MathUtils.clamp((e.clientX - cx) / (innerWidth * 0.55), -1, 1);
    alvo.y = THREE.MathUtils.clamp((e.clientY - cy) / (innerHeight * 0.6), -1, 1);
    ultimoMov = performance.now();
    apontar(e);
  }, { passive: true });
  palco.addEventListener("pointerleave", () => { sobre = -1; mouse3.set(9, 9, 0); });
  // estouro de partículas no fundo (particulas.js), saindo de um ponto 3D
  function estouro(p3, cor) {
    const r = renderer.domElement.getBoundingClientRect(), v = p3.clone().project(camera);
    dispatchEvent(new CustomEvent("estouro", { detail: { x: r.left + (v.x * 0.5 + 0.5) * r.width, y: r.top + (-v.y * 0.5 + 0.5) * r.height, cor } }));
  }
  palco.addEventListener("click", (e) => {
    apontar(e);
    const agora = performance.now();
    if (sobre >= 0) {   // ícone: dá um pulo, gira e solta partículas da cor dele
      const ic = icones[sobre];
      ic.volta = agora; ic.pop = agora;
      estouro(ic.g.position, ic.css);
      return;
    }
    estouro(new THREE.Vector3(0, 1.35, 0));
    acenar(true);
  });
  // aceno: ao abrir, no clique e quando o mouse passa no botão do vídeo (site.js chama window.acenar)
  function acenar(pula) {
    const agora = performance.now();
    if (agora - aceno < 2200) return;   // termina o aceno antes de começar outro
    aceno = agora;
    if (pula) { pulo = agora; icones.forEach((i) => { i.volta = agora; }); }
    dizerOi();
  }
  window.acenar = () => acenar(false);

  let visivel = true, ultimo = performance.now();
  new IntersectionObserver(([e]) => {
    const a = visivel; visivel = e.isIntersecting;
    if (visivel && !a) { ultimo = performance.now(); requestAnimationFrame(quadro); }
  }).observe(palco);

  const suave = (x) => x * x * (3 - 2 * x);
  const tela = new THREE.Vector3();
  let velOrbita = 1, faseOrbita = 0;
  function quadro(agora) {
    const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
    const t = agora / 1000;
    const mov = semMovimento ? 0 : 1;
    if (mov && agora - ultimoMov > 4000) { alvo.x = Math.sin(t * 0.35) * 0.3; alvo.y = Math.sin(t * 0.23) * 0.1; }
    // mola amortecida: segue o mouse sem tranco, independente da taxa de quadros
    if (!mov) { atual.x = alvo.x; atual.y = alvo.y; }
    else {
      const rig = 38, amort = 11;
      atual.vx += ((alvo.x - atual.x) * rig - atual.vx * amort) * dt;
      atual.vy += ((alvo.y - atual.y) * rig - atual.vy * amort) * dt;
      atual.x += atual.vx * dt; atual.y += atual.vy * dt;
    }

    // entrada: cresce com um quique
    const de = Math.min(1, (agora - inicio) / 700);
    const entra = mov ? 0.75 + 0.25 * suave(de) + Math.sin(de * Math.PI) * 0.06 : 1;

    // aceno: ergue o braço da direita (da tela), abana e baixa; vale também com "reduzir movimento"
    // (é curto e só acontece na chegada ou quando a pessoa interage)
    const da = (agora - aceno) / 1000;
    let ergue = 0, abana = 0;
    if (da > 0 && da < 2.2) {
      ergue = da < 0.35 ? suave(da / 0.35) : da > 1.8 ? 1 - suave((da - 1.8) / 0.4) : 1;
      abana = Math.sin(Math.max(0, da - 0.35) * 14) * 0.28 * ergue;
    }
    // pulinho no clique
    const dp = (agora - pulo) / 1000;
    const altura = dp > 0 && dp < 0.45 ? Math.sin((dp / 0.45) * Math.PI) * 0.09 : 0;

    corpo.scale.setScalar(entra);
    corpo.position.y = altura;
    // balanço parado: troca o peso de perna
    const balanca = Math.sin(t * 0.9) * mov;
    modelo.rotation.set(0, atual.x * 0.14, balanca * 0.012);
    modelo.position.x = balanca * 0.006;

    cabeca.rotation.set(atual.y * 0.22, atual.x * 0.48, -atual.x * 0.04 - ergue * 0.08, "YXZ");
    olhos.forEach((o) => o.rotation.set(atual.y * 0.1, atual.x * 0.14, 0, "YXZ"));
    const bb = Math.sin(t * 1.6) * 0.025 * mov;
    bracos[0].rotation.set(bb, 0, -0.04 - bb * 0.5 - altura * 2);
    // braço erguido ao lado da cabeça e um pouco à frente (X positivo leva a mão para a câmera depois do giro em Z)
    bracos[1].rotation.set(-bb + ergue * 0.45, 0, 0.04 + bb * 0.5 + altura * 2 + ergue * 2.15 + abana * 0.8);

    // piscar
    if (mov && t > proxPiscar) { inicioPiscar = t; proxPiscar = t + 2.5 + Math.random() * 3; }
    const dpi = t - inicioPiscar;
    const fechado = dpi < 0.16 ? 1 - Math.abs(dpi - 0.08) / 0.08 : 0;
    pupilas.forEach((p) => p.scale.set(1, Math.max(0.08, 1 - fechado), 1));
    sobrancelhas.forEach((s, i) => { s.position.y = sobrY[i] + ergue * 0.007 + (sobre >= 0 ? 0.004 : 0); });
    modelo.scale.y = 1 + Math.sin(t * 1.6) * 0.003 * mov;

    // órbita: desacelera até parar quando o mouse está num ícone
    velOrbita += ((sobre >= 0 ? 0 : 1) - velOrbita) * Math.min(1, dt * 6);
    anel.material.opacity = (mov ? suave(THREE.MathUtils.clamp((agora - inicio - 400) / 900, 0, 1)) : 1) * (0.07 + (sobre >= 0 ? 0.08 : 0));
    faseOrbita += dt * 0.45 * velOrbita * mov;
    icones.forEach((i, k) => {
      // balança só na frente e nas laterais: nunca passa atrás do boneco
      i.ang = i.base + 0.42 * Math.sin(faseOrbita + k * 0.6);
      const ap = mov ? suave(THREE.MathUtils.clamp((agora - inicio - 500 - k * 200) / 700, 0, 1)) : 1;
      const foco = sobre === k ? 1 : 0;
      i.foco += (foco - i.foco) * Math.min(1, dt * 10);
      const f = t * 0.9 + k * 2;
      i.g.position.set(Math.sin(i.ang) * raioX,
        ANEL.y - Math.cos(i.ang) * ANEL.incl + Math.sin(f) * 0.02 * mov,
        Math.cos(i.ang) * ANEL.rz + i.foco * 0.12);
      // clique: cresce de um pulo e volta com um quique
      const dpop = (agora - i.pop) / 1000;
      const pop = mov && dpop > 0 && dpop < 0.7 ? Math.sin((dpop / 0.7) * Math.PI) * 0.6 * (1 - dpop / 0.7 * 0.5) : 0;
      i.g.scale.setScalar(Math.max(0.001, ap * (1.25 + i.foco * 0.55 + pop)));
      const dv = (agora - i.volta) / 1000;
      const giro = dv > 0 && dv < 0.9 ? suave(dv / 0.9) * Math.PI * 2 : 0;
      i.o.rotation.set(Math.sin(f * 0.6) * 0.2 * mov + atual.y * 0.25 * (1 - i.foco),
        Math.sin(f * 0.5) * 0.45 * mov * (1 - i.foco) + atual.x * 0.4 + giro + i.foco * Math.sin(t * 3) * 0.25,
        Math.sin(f * 0.4) * 0.08 * mov);
      i.halo.material.opacity = (0.22 + 0.08 * Math.sin(t * 2 + k)) * (1 + i.foco * 1.6) * ap;
      i.halo.scale.setScalar(0.32 + i.foco * 0.12);
      const p = 1.4 + Math.sin(t * 3 + k) * 0.5 * mov + i.foco;
      i.pulsa.forEach((m) => m.material.color.setHex(i.cor).multiplyScalar(p));
    });

    renderer.render(cena, camera);
    if (visivel) requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
}
