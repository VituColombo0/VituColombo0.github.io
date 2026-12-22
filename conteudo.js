/*
  TODO o texto do site fica aqui. Edite à vontade.
  Fonte principal: repositório privado VituColombo0/curriculo (dados/*.yaml) + repositórios públicos do GitHub.
  Áreas: "seg" (Segurança), "ia" (IA), "dados" (Dados), "outros".
*/
window.CONTEUDO = {
  nome: "Victor Vieira Colombo",
  primeiro: "Victor Colombo",   // nome grande da capa
  papel: "Pesquisador em IA e Cibersegurança",

  // "Sobre mim": parágrafos em primeira pessoa (só fatos do currículo), com foco em pesquisa.
  sobreMim: [
    "Curso Ciência e Tecnologia na UFABC, atuo profissionalmente como consultor de cibersegurança e faço pesquisa em inteligência artificial e dados.",
    "Essa jornada tripla me permite levar o conhecimento de cada área para desafios reais do mercado e, ao mesmo tempo, usar esses mesmos problemas como ponto de partida para a pesquisa e para aprofundar o que sei.",
    "Minha experiência se constrói na prática do dia a dia. Na consultoria e nos projetos de extensão universitária, trabalho diretamente com casos de pessoas e empresas, aplicando metodologias ágeis para analisar vulnerabilidades e responder a incidentes.",
  ],
  // Três áreas (texto do Victor), mostradas depois do "Sobre mim".
  areas: [
    { area: "seg", titulo: "Segurança da informação", texto: "Especialista em pentest, auditoria e resposta a incidentes, com experiência em identificar e explorar vulnerabilidades, avaliar riscos e conter ataques." },
    { area: "ia", titulo: "Inteligência artificial", texto: "Trabalho com LLMs, redes neurais e modelos de linguagem, desde o treinamento e a avaliação até a análise de comportamento e segurança dos modelos." },
    { area: "dados", titulo: "Dados", texto: "Domino o tratamento de dados ponta a ponta, da coleta e limpeza à análise e transformação, com foco em extrair valor e sustentar decisões." },
  ],
  fatos: [
    { rotulo: "Graduação", valor: "Engenharia da Informação · UFABC" },
    { rotulo: "Pesquisa", valor: "LAOB · Projeto FAPESP" },
    { rotulo: "Segurança", valor: "Consultor desde 2022" },
    { rotulo: "Extensão", valor: "Capitão de Segurança e de IA" },
  ],

  // Entrevistas (vídeos no YouTube). capa = chave de uma capa DESENHADA em visuais-repos.js (nunca frame do vídeo).
  // cv = id do mesmo item em VituColombo0/curriculo (dados/eventos.yaml): liga os dois e evita cadastrar duas vezes.
  // Sem vídeo (matéria escrita, podcast): tire "video" e "duracao" e use link: "https://..." + acao: "Ler a matéria" (ou "Ouvir o episódio").
  // Mais nova primeiro.
  entrevistas: [
    {
      cv: "entrevista-sbt-seguranca-eleitoral", video: "NNNfsS4aJac", capa: "capa-oculos", veiculo: "SBT Brasil", quando: "set. 2026", duracao: "2:40", tema: "Segurança eleitoral",
      titulo: "Óculos inteligentes são proibidos na votação",
      texto: "Como especialista em segurança digital, explico por que óculos com câmera foram proibidos na cabine de votação e como eles ameaçam o sigilo do voto.",
    },
    {
      cv: "entrevista-sbt-moltbook", video: "6ogdYKswxwU", capa: "capa-moltbook", veiculo: "SBT Brasil", quando: "fev. 2026", duracao: "3:12", tema: "Agentes de IA",
      titulo: "Moltbook: a rede social feita para robôs",
      texto: "Reportagem gravada no LAOB sobre a Moltbook, a rede social em que só agentes de IA publicam e conversam entre si, e o que isso significa para a segurança.",
    },
  ],

  // Artigos publicados (científicos, preprints, capítulos, artigos de opinião). A seção "Artigos" só aparece quando houver pelo menos um.
  // capa = chave de uma capa desenhada em visuais-repos.js (cada artigo ganha a sua; "capa-artigo" é a genérica, só para emergência).
  // cv = id em VituColombo0/curriculo (dados/publicacoes.yaml). Mais novo primeiro.
  // Modelo:
  // { cv: "id-no-curriculo", capa: "capa-artigo", tipo: "Preprint", veiculo: "arXiv", quando: "dez. 2026", tema: "Segurança de LLMs",
  //   titulo: "Título do artigo", texto: "Uma ou duas frases, em primeira pessoa e tom técnico, sobre o que o artigo mostra.",
  //   link: "https://..." },
  artigos: [],

  // Os melhores projetos públicos: aparecem grandes, com animação.
  destaques: [
    {
      titulo: "Argus",
      sub: "Sistema autônomo de percepção do laboratório",
      area: ["ia", "seg"],
      visual: "willbert",
      texto:
        "Plataforma de visão computacional que opera o LAOB sem intervenção humana. Integra várias câmeras IP (RTSP/ONVIF) num pipeline contínuo de detecção, reconhecimento facial com aprendizado incremental e interpretação de gestos, que aciona capturas, segmentação com U²-Net e a caixa de areia. Roda inteiramente na borda, como serviços isolados, sem enviar nenhuma imagem para a nuvem.",
      stack: ["Python", "OpenCV", "U²-Net", "go2rtc", "RTSP/ONVIF", "systemd"],
      link: "https://github.com/VituColombo0/Willbert-LAOB",
    },
    {
      titulo: "Caixa de areia aumentada",
      sub: "Relevo e água projetados em tempo real",
      area: ["ia", "dados"],
      visual: "areia",
      texto:
        "Um sensor de profundidade lê a areia e um projetor pinta o relevo com curvas de nível. A água é simulada na GPU, com jogos de labirinto, caça ao tesouro e fósseis.",
      stack: ["C++", "GLSL", "Kinect", "Python"],
      link: "https://github.com/VituColombo0/Projetor-LAOB",
    },
    {
      titulo: "Detector de deepfakes",
      sub: "Da iniciação científica a uma apresentação interativa",
      area: ["seg", "ia"],
      visual: "deepfake",
      texto:
        "Redes convolucionais que identificam manipulação em rostos de fotos e vídeos. Virou uma apresentação interativa que ensina a reconhecer imagens geradas por IA.",
      stack: ["CNNs", "Visão computacional", "JavaScript"],
      link: "https://github.com/VituColombo0/deepfake-detective-presentation",
    },
    {
      titulo: "TheHacker",
      sub: "Orquestrador de testes de segurança",
      area: ["seg"],
      visual: "terminal",
      texto:
        "Junta ferramentas de teste de intrusão num fluxo só, para aplicações web, mobile e locais: reconhecimento, varredura e relatório.",
      stack: ["Python", "Pentest", "Automação"],
      link: "https://github.com/VituColombo0/TheHacker",
    },
  ],

  // Todos os repositórios públicos que valem a pena abrir.
  repositorios: [
    { nome: "Willbert-LAOB", titulo: "Argus", area: "ia", lang: "Python", desc: "Percepção autônoma do laboratório: câmeras, rostos e gestos na borda." },
    { nome: "Projetor-LAOB", titulo: "Caixa de areia", area: "ia", lang: "Python", desc: "Caixa de areia com realidade aumentada e modo foto." },
    { nome: "deepfake-detective-presentation", titulo: "Detetive de deepfakes", area: "seg", lang: "JavaScript", desc: "Apresentação interativa sobre detecção de deepfakes." },
    { nome: "TheHacker", titulo: "TheHacker", area: "seg", lang: "Python", desc: "Orquestrador de testes de segurança para web, mobile e local." },
    { nome: "Sem-Rastro", titulo: "Sem-Rastro", area: "seg", lang: "Python", desc: "Remove metadados, C2PA e marcas d'água invisíveis de imagens geradas por IA." },
    { nome: "Luna", titulo: "Luna", area: "ia", lang: "Python", desc: "Assistente pessoal de IA que roda no seu computador." },
    { nome: "Porta-LAOB", titulo: "Porta do LAOB", area: "seg", lang: "Python", desc: "Controle de acesso da porta do laboratório com RFID." },
    { nome: "Mini-Server-LAOB", titulo: "Mini servidor", area: "dados", lang: "Python", desc: "TV Box como servidor: AdGuard, NAS, Docker e VPN." },
    { nome: "centelha-pitch-deck", titulo: "Wi-Fi Fingerprinting", area: "seg", lang: "HTML", desc: "Pitch interativo de Wi-Fi Fingerprinting (Programa Centelha)." },
    { nome: "Scanner-LAOB", titulo: "Scanner 3D", area: "dados", lang: "Docs", desc: "Documentação do scanner corporal 3D do laboratório." },
    { nome: "antigravity-obsidian-brain", titulo: "Memória para agentes", area: "ia", lang: "Python", desc: "Memória de longo prazo para agente de IA no Obsidian." },
    { nome: "Tela-Boot", titulo: "Tela de boot", area: "outros", lang: "Python", desc: "Tela de escolha Ubuntu/Windows com Secure Boot." },
    { nome: "Pausa", titulo: "Pausa", area: "outros", lang: "Kotlin", desc: "App Android que faz você respirar antes de abrir os apps que mais tomam seu tempo." },
    { nome: "AgroCao", titulo: "AgroCão", area: "dados", lang: "JavaScript", desc: "Gestão para pet shops: PDV, estoque, CRM e backup." },
    { nome: "Robo_extrator", titulo: "Robô extrator", area: "dados", lang: "Python", desc: "Robô de extração de dados." },
    { nome: "editor-de-video", titulo: "Editor de vídeo", area: "outros", lang: "HTML", desc: "Editor de vídeo que roda no navegador." },
  ],


  carreira: {
    profissional: [
      {
        quando: "2022 — hoje",
        cargo: "Consultor de Segurança em TI",
        onde: "Autônomo",
        itens: [
          "Auditorias de sistemas e análise de infraestrutura para prevenir ataques",
          "Investigação de incidentes de segurança corporativos e pessoais",
          "Atendimento a organizações e nomes da mídia",
        ],
      },
      {
        quando: "2024 — 2026",
        cargo: "Técnico e Pesquisador em Segurança",
        onde: "LAOB · Projeto FAPESP",
        itens: [
          "Projeto de pesquisa em blockchain financiado pela FAPESP",
          "Responsável pela segurança do sistema: modelagem de ameaças, testes e boas práticas",
        ],
      },
      {
        quando: "2023 — 2024",
        cargo: "Estagiário Técnico",
        onde: "TI Security · Proteção e Controle de Dados",
        itens: [
          "Testes de intrusão em servidores e mitigação de vulnerabilidades",
          "Automação e software de gestão de dados e segurança",
          "Innovation Award da empresa",
        ],
      },
    ],
    academica: [
      {
        quando: "2024 — 2029",
        cargo: "Bacharelado em Engenharia da Informação",
        onde: "UFABC",
        itens: [],
      },
      {
        quando: "2024 — 2027",
        cargo: "Bacharelado em Ciência e Tecnologia",
        onde: "UFABC",
        itens: [],
      },
      {
        quando: "2025 — 2026",
        cargo: "Iniciação científica · Detecção de deepfakes",
        onde: "UFABC",
        itens: [],
      },
      {
        quando: "2024 — 2025",
        cargo: "Iniciação científica · Criptografia quântica",
        onde: "UFABC",
        itens: [],
      },
      {
        quando: "hoje",
        cargo: "Capitão das Capitanias de Segurança e de IA",
        onde: "Grupos de extensão · UFABC",
        itens: ["Aulas, treinamentos e testes práticos de segurança e de IA"],
      },
      {
        quando: "2020 — 2022",
        cargo: "Técnico em Informática",
        onde: "IFSULDEMINAS",
        itens: ["Projeto final: jogo usado como ambiente para treinar um agente de IA"],
      },
    ],
  },


  email: "victorvcolombo0@gmail.com",
  links: [
    { rotulo: "LinkedIn", link: "https://www.linkedin.com/in/victor-vieira-colombo-061008258" },
    { rotulo: "GitHub", link: "https://github.com/VituColombo0" },
  ],
};
