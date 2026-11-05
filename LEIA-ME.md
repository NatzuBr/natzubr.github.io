# Portfólio — Cauã Ramos de Oliveira

Site estático (HTML + CSS + JavaScript puro). Não precisa instalar nada: abra o `index.html` no navegador.

## Estrutura

```
portfolio/
├── index.html      → todo o conteúdo (textos, seções, links)
├── css/style.css   → visual (cores e fontes no topo, em :root)
├── js/main.js      → interações (frases digitando, menu, QR em tela cheia)
├── js/genesis.js      → o rosto vivo da Genesis (expressões e reações)
├── js/genesis-face.js → a arte original do rosto, embutida
├── css/genesis.css    → visual do rosto no card
└── assets/
    ├── qrcode.png       → QR do cartão de contato
    ├── qr-portfolio.png → QR que abre https://natzubr.github.io/
    └── genesis.png → ícone da aba do navegador
```

## Checklist para hoje à noite

1. ~~QR Code~~ — já incluído: `assets/qrcode.png` é um **cartão de contato** (nome, cargo,
   e-mail, LinkedIn e GitHub). Quem escaneia pode salvar você direto na agenda do celular.
   Para trocar, basta substituir a imagem pelo mesmo nome.
2. ~~LinkedIn~~ — já preenchido: linkedin.com/in/cauaramos
3. ~~E-mail~~ — já preenchido (protegido contra robôs de spam, ver "Segurança")
4. **Datas (opcional)** — na seção Trajetória há linhas comentadas
   `<span class="timeline__date">`. Descomente e coloque os períodos.
5. **Link do Projeto Gênesis (opcional)** — descomente o `project__link` e cole o repositório.

Dica: use Ctrl+F no VS Code procurando por `EDITE`, `SEU-` ou `<!--` para achar os pontos editáveis.

## Mudanças rápidas

| Quero mudar…                     | Onde                                         |
|----------------------------------|----------------------------------------------|
| Cores (ciano/azul da Genesis)    | `css/style.css` → `--c-cyan`, `--c-blue`     |
| Frases que aparecem digitando    | `js/main.js` → `CONFIG.typedPhrases`         |
| Ligar/desligar a tela de boot   | `js/main.js` → `CONFIG.bootScreen`           |
| Tecla de atalho do QR            | `js/main.js` → `CONFIG.qrShortcutKey`        |
| Adicionar projeto                | copie um `<article class="project">` inteiro |
| Adicionar experiência/formação   | copie um `<li class="timeline__item">`       |
| Adicionar habilidade             | adicione um `<li>` dentro de `<ul class="chips">` |

## Os dois QR Codes

No painel da tela inicial e na tela cheia há dois botões: **Salvar contato** e **Abrir portfólio**.
- Tecla **C**: abre o QR do contato em tela cheia. Tecla **P**: abre o QR do portfólio. **Esc** fecha.
- A seção Contato mostra sempre o QR do contato.
- O QR do portfólio aponta para `https://natzubr.github.io/`, então ele só abre o site depois de publicado
  no GitHub Pages num repositório chamado **NatzuBr.github.io**. Se publicar em outro endereço, gere um QR
  novo para ele e salve por cima de `assets/qr-portfolio.png`.

## Dicas para o estande

- Aperte **Q** (ou toque no botão flutuante no canto) para abrir o QR em **tela cheia** —
  fica fácil para os recrutadores escanearem. **Esc** fecha.
- O site funciona **100% offline**: ícones, fontes e imagens estão todos dentro da pasta.
- Para publicar grátis: GitHub Pages (repositório → Settings → Pages → branch `main`).

## Interações do portfólio (todas leves, sem bibliotecas)

- **Barra de progresso** no topo mostra quanto da página já foi lida.
- **Luz que segue o cursor** no fundo (só no computador).
- **Cards inclinam em 3D** na direção do mouse, com reflexo de luz (só no computador).
- **Destaques do topo** (WorldSkills, Google, 3º lugar, Indústria) são atalhos: levam até o item e acendem ele.
- **Habilidades ligadas aos projetos**: passar o mouse numa habilidade mostra onde ela foi usada e acende
  as tags nos projetos; clicar leva até o projeto. Isso é calculado sozinho a partir das tags, então se
  você adicionar uma tag num projeto, a habilidade com o mesmo nome passa a apontar para ele.
- Quem usa "reduzir movimento" no sistema recebe a versão sem animações.

**Leveza:** os efeitos de fundo usam só gradientes e opacidade (nada de blur pesado ou SVG redesenhado a
cada quadro), o rosto da Genesis só é desenhado quando está na tela, e as animações param quando a aba
fica em segundo plano.

## A Genesis no portfólio

Ela aparece só no card do **Projeto Gênesis**, sem chat. É o mesmo rosto e o mesmo motor de expressões
da página original da Genesis: arte em 760 px, olhos com íris e pálpebras, sobrancelhas que se mexem
e boca que sorri, entristece e abre. Funciona sem internet e abrindo o arquivo direto do computador.

Ela é **simpática com os visitantes**: nunca fica irritada nem triste por causa deles.

| O visitante…                                 | A Genesis…                                         |
|----------------------------------------------|----------------------------------------------------|
| só olha a página                             | olhar acolhedor e sorriso leve ("SIMPÁTICA")       |
| move o mouse (ou o dedo)                     | vira a cabeça e acompanha com os olhos             |
| chega na seção pela primeira vez             | fica surpresa, sorri e dá uma piscadinha           |
| fica por perto                               | dá uma piscadinha de vez em quando                 |
| entra com o mouse no card                    | fica curiosa                                       |
| aproxima o cursor do rosto                   | fica surpresa                                      |
| deixa o cursor em cima do rosto              | fica divertida                                     |
| passa o mouse nas tags                       | fica pensativa                                     |
| clica / toca no rosto                        | ri                                                 |
| clica 5 vezes seguidas                       | cai na risada e pisca                              |
| sai do card depois de brincar com ela        | se despede com uma piscadinha                      |
| para de mexer por 25 s                       | fica serena e cochila (olhos fechados, "z")        |
| digita ↑ ↑ ↓ ↓ ← → ← → B A                   | modo deus: olhos dourados                          |

A emoção atual aparece embaixo dela ("GENESIS // CURIOSA") e muda a cor dos anéis.

**Ajustes:** em `js/genesis.js`, o bloco `CFG` no topo controla o tempo até cochilar e quantos
cliques até ela cair na risada e de quanto em quanto tempo ela pisca (`winkEvery`). As 9 expressões ficam em `const EM`, iguais às da página original, mais a `simpatica` (o rosto de repouso).

**Testar no console do navegador (F12):** `genesis.wink()`, `genesis.emo('curtindo')`, `genesis.sleep()`, `genesis.wake()`.

## Segurança

O que já está feito no site:

| Proteção | O que faz |
|---|---|
| **E-mail escondido dos robôs** | No HTML o e-mail fica escrito ao contrário (atributo `data-m`) e o `js/main.js` monta o endereço no navegador do visitante. Pessoas veem e clicam normalmente; robôs que caçam e-mails no código não acham. Para trocar o e-mail, escreva o novo **de trás para frente** no `data-m`. |
| **Política de segurança (CSP)** | Uma `<meta>` no `index.html` só deixa o site carregar arquivos dele mesmo. Mesmo que alguém consiga injetar um script de fora, o navegador bloqueia. |
| **Nada de serviços de terceiros** | Fontes, imagens e scripts estão na pasta do site. Nenhum dado do visitante vai para o Google ou outro serviço, e o site não depende de nada externo para funcionar. |
| **Links externos protegidos** | `rel="noopener noreferrer"` nos links do LinkedIn e do GitHub: a página aberta não consegue mexer na sua aba e não recebe o endereço de onde veio. |
| **Sem formulários nem chaves** | O site não coleta dados de ninguém e não tem chave de API, senha ou token. |
| **`.gitignore`** | Impede que o Git envie por engano chaves (`.env`, `*.key`), arquivos com "senha" ou "token" no nome, documentos (PDF, Word), a Genesis MK1 do seu computador e arquivos `.zip`. |
| **Sem metadados nas imagens** | Os PNGs não têm localização nem dados da câmera. |

O que **você** deve fazer na conta do GitHub (uma vez só):

1. **Ative a verificação em duas etapas (2FA)**: github.com → foto do perfil → Settings → Password and authentication.
   É a proteção mais importante: sem ela, quem descobrir sua senha controla o site.
2. **Confira a proteção contra segredos**: no repositório → Settings → Advanced Security (ou Code security) →
   deixe ligadas *Secret scanning* e *Push protection*. Em repositório público elas são grátis e bloqueiam
   o envio se você tentar subir uma chave por engano.
3. **Nunca suba** chave de API, senha, `.env`, documentos pessoais ou a Genesis MK1.
4. **Se subir algo sensível por engano**: apagar o arquivo não basta, porque o GitHub guarda o histórico.
   Troque a senha ou chave **na hora** (a antiga deve ser considerada vazada) e só depois limpe o repositório.
5. **Atenção:** o `.gitignore` só protege quando você usa o Git (GitHub Desktop, VS Code ou terminal).
   No **upload pelo site do GitHub** (arrastar arquivos) ele não filtra nada, então arraste só o conteúdo
   da pasta `portfolio` e **revise a lista de arquivos** antes de clicar em *Commit changes*.
