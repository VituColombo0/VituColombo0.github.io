# VituColombo0.github.io

> Site pessoal de Victor Colombo, pesquisador em IA e cibersegurança, com um personagem 3D interativo na capa.

![Status](https://img.shields.io/badge/status-ativo-brightgreen) ![three.js](https://img.shields.io/badge/three.js-0.170-black) ![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)

![Capa do site com o personagem 3D](docs/img/capa.png)

## Sobre

Portfólio estático publicado pelo GitHub Pages em <https://vitucolombo0.github.io>. Reúne quem eu sou,
entrevistas na imprensa, projetos e carreira. Não tem etapa de build: é HTML, CSS e JavaScript puros,
com o three.js carregado por CDN.

## Funcionalidades

- Mostra um personagem 3D que segue o mouse, pisca, acena ao abrir a página, no clique e no botão do vídeo, e tem ícones de segurança, IA e dados ao redor.
- Toca um vídeo de apresentação de 1 min 40 s, com legendas, numa janela sobre a página.
- Anima um fundo de partículas que foge do mouse e forma constelações perto dele.
- Abre as entrevistas em vídeo no próprio site, com player sem cookies.
- Desenha uma capa animada para cada repositório e filtra os projetos por área.
- Troca o 3D por um retrato de pontos quando o navegador não tem WebGL, e respeita "reduzir movimento".

## Requisitos

- Navegador atual com WebGL (o site funciona sem ele, com o retrato de pontos).
- Para rodar localmente: Python 3 (só para servir os arquivos).

## Instalação

1. Clone o repositório:

```bash
git clone https://github.com/VituColombo0/VituColombo0.github.io.git
```

2. Entre na pasta:

```bash
cd VituColombo0.github.io
```

## Uso

Sirva a pasta e abra <http://127.0.0.1:8765> no navegador:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Para publicar, faça push na branch `main`: o GitHub Pages atualiza o site sozinho.

## Configuração

Todo o texto do site fica em `conteudo.js`. Depois de mudar um arquivo, suba o número `?v=N` nos links
de `index.html` para o navegador não usar a versão antiga em cache.

## Estrutura do projeto

```text
index.html          página única
estilo.css          visual
conteudo.js         todo o texto (sobre, mídia, projetos, carreira, contato)
site.js             menu, filtros, vídeos e animações ao rolar
avatar3d.js         personagem 3D (three.js)
modelos/victor.glb  modelo do personagem
video/              vídeo de apresentação (720p) e a capa dele
particulas.js       fundo de partículas
visuais.js          animações dos projetos em destaque
visuais-repos.js    capas animadas dos repositórios e das entrevistas
retrato.js          retrato de pontos (plano B sem WebGL)
retrato-dados.js    pontos do retrato
```

## Solução de problemas

| Sintoma | Causa | Correção |
|---|---|---|
| Aparece um retrato de pontos no lugar do boneco | Navegador sem WebGL | Ative a aceleração de hardware ou use outro navegador |
| Nada se mexe | Sistema com "reduzir movimento" ligado | Desligue a opção de acessibilidade |
| Mudança não aparece | Cache do navegador | Suba o `?v=N` em `index.html` |

## Equipe

Desenvolvido por Victor Colombo.

## Licença

[MIT](LICENSE)
