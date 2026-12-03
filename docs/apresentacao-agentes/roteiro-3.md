# Roteiro 3 — skills e agentes, 4 pessoas e demo ao vivo

Versão do `roteiro.md` para 4 pessoas, cerca de 2 min cada, com a demonstração
rodando **durante** a fala: o pedido sai logo depois da mini partida, o Claude
trabalha (~10 min) enquanto o grupo explica como ele trabalha, e o resultado
aparece no fim.

Tela: `/apresentacao` no jogo. O fluxograma abre uma fase por vez (teclas
**1 a 6** ou setas) e clicar numa caixa mostra o exemplo dela.

## Antes de começar

- `npm start` rodando na raiz e o front buildado (`npm run build` em `public/app`).
- Claude Code aberto na raiz, numa branch só da demo (`git switch -c demo/apresentacao`),
  com o `git status` limpo e em modo automático, para não parar pedindo permissão.
- O pedido abaixo copiado, pronto para colar.
- Terminal do Claude numa segunda tela ou num atalho de alternar janela.

## Abertura — quem pilota (~1 min)

1. Abre `/apresentacao` e aperta uma tecla. Enquanto a carta voa:

   > "O Contra ZAP vocês já conhecem: o nosso jogo de cartas multiplayer, com
   > bots treinados por reforço. Isso aqui dentro da carta não é vídeo: é o motor
   > do servidor rodando de verdade, com a mesa do jogo."

2. Na mini partida, aponta o selo da moldura (`bots: 2000 ms ÷ 4`) e o verso
   vermelho das cartas.
3. Quando entrar o fluxograma, cola o pedido no Claude Code:

   ```
   Muda a cor do verso das cartas para azul e aumenta em 2 segundos o tempo que os bots levam para jogar. Faz direto, sem registrar no backlog. No fim, roda o build do front, faz o commit nesta branch e abre o PR para a main, sem fazer merge.
   ```

   > "Pedimos duas coisas sem dizer onde ficam no código. Enquanto ele trabalha,
   > a gente explica como ele sabe o que fazer."

O pedido não cita arquivo de propósito: o que acha o caminho é a documentação e
as skills. O resto só responde de antemão as perguntas que o `AGENTS.md` manda o
agente fazer (registrar no backlog? commitar?), para ele não parar no meio da
fala. **Sem merge** é obrigatório: merge na `main` vai para produção em ~5 min.

## Pessoa 1 — Pedido e contexto (fases 1 e 2)

> "Antes, cada um explicava o projeto para a IA do zero, e cada IA trabalhava de
> um jeito. Agora esse conhecimento está no Git, igual para todo mundo."

- **Fase 1, Pedido**: uma pessoa pede e continua responsável pelo resultado.
- **Fase 2, Contexto**:
  - **`AGENTS.md`**: regras que todo agente lê primeiro; o `CLAUDE.md` só aponta para ele.
  - **Ler antes de editar**: o índice, o `convencoes.md` e a doc da área, mesmo
    em mudança de uma linha, anunciando o que vai ler.
  - **`docs/projeto/`**: um arquivo por área. **`docs/backlog.md`**: o que falta.

**Ao vivo:** mostrar no terminal a linha em que o Claude diz quais arquivos vai
ler. Esperado: `docs/projeto/README.md`, `convencoes.md`, `front-end.md` (verso)
e `motor.md` (tempo dos bots).

**Passagem:** "Ele sabe onde mexer. Agora: como fazer cada tipo de mudança?"

## Pessoa 2 — Skills: como fazer (fase 3)

> "Skill é um passo a passo que só entra na conversa quando a tarefa pede."

- **O que é**: uma pasta em `.claude/skills/<nome>/` com um `SKILL.md`. A
  descrição diz quando usar; o corpo só carrega nessa hora, então não pesa em
  toda conversa como o `AGENTS.md`.
- **As nossas**:
  - `testes`: escrever e depurar testes do jeito do projeto;
  - `devops`: Docker, CI e deploy;
  - `novo-evento`: evento do protocolo sem esquecer nenhuma parte;
  - `mudar-regra`: regra do jogo nos dois motores, JS e Python;
  - `backlog`: consultar e manter a lista do que falta;
  - `rollback`: desfazer um deploy em produção.
- **De fora**: `find-skills` procura outras. Lemos antes, instalamos no projeto e
  travamos a versão no `skills-lock.json`.
- **Prova de que é usada**: a `rollback` desfez um deploy de verdade no dia 03/12
  (preço da cor no ar → `rollback.yml` → revert → deploy destravado).

**Ao vivo:** o tempo dos bots fica em `game/`, então o esperado é a skill
`testes`. A `mudar-regra` **não** deve ser chamada: o tempo não muda o resultado
de uma partida, e a própria skill diz para não usar nesse caso. Se for chamada,
vale comentar: é um achado.

**Passagem:** "Saber como fazer não basta: alguém faz e alguém confere."

## Pessoa 3 — Quem faz e quem confere (fases 4 e 5)

> "Skill é *como fazer*. Agente é *quem faz*."

- **Fase 4, Agentes**:
  - **Agente principal**: faz a tarefa e roda os testes.
  - **`revisor`**: subagente só de leitura, com contexto próprio. Recebe o pedido,
    o diff e os testes rodados, **não** a justificativa de quem fez, e compara
    com o `convencoes.md`.
- **Fase 5, Conferência**:
  - **Pares que andam juntos** (`convencoes.md`): mudou um arquivo, muda o outro.
  - **Paridade JS × Python**: as mesmas partidas nos dois motores; pegou 15 de 15
    regras erradas plantadas.
  - **Docs como teste**: caminho citado que não existe quebra o `npm test`.
  - **CI** em todo PR, para código de pessoa ou de IA.

**Ao vivo:** o tempo padrão está em `game/temposPadrao.js`, e o `convencoes.md`
diz que ele anda junto com o "2s por padrão" do `conexao/PROTOCOLO.md` e com a
tabela do `motor.md`. Esperado: o Claude corrige os dois e chama o `revisor`,
porque mexeu em `game/`.

**Passagem:** "Conferido. Falta chegar ao ar, e poder voltar se quebrar."

## Pessoa 4 — Entrega, melhoria contínua e resultado (fase 6)

> "A IA propõe, o CI confere e uma pessoa decide."

- **Revisão humana** no PR.
- **Deploy logo após o CI**: merge com CI verde vai ao ar em ~5 min (~3 do CI e
  ~1 do deploy). O deploy noturno ficou de reserva.
- **Rollback com trava**: volta a versão em ~1 min e impede que o próximo deploy
  publique de novo o que foi desfeito.
- **Melhoria contínua** (a seta de volta): num teste, o agente editou sem ler a
  doc; no mesmo dia virou regra no `AGENTS.md`.

**Ao vivo, o resultado:**

1. Mostrar o resumo final do Claude. Esperado: os arquivos que mudaram, as docs
   alteradas (`PROTOCOLO.md`, `motor.md` e talvez `asyncapi.yaml`), o `npm test`
   passando, o resultado do `revisor` e o link do PR. Abrir o PR: o CI já está
   rodando (~3 min) sobre o código que a IA escreveu.
2. Ctrl+F5 em `/apresentacao`: verso **azul** na mão do fantasminha e na
   moldura, selo `4000 ms ÷ 4 = 1000 ms` e bots visivelmente mais lentos.

**Fechamento:** "Skill é *como fazer*, agente é *quem faz*, CI é *quem confere*, e
a decisão final continua sendo nossa."

## Se o Claude não terminou a tempo

- **Ainda trabalhando**: mostrar onde ele está (lendo doc, testando, revisor) e
  seguir para as perguntas. O resultado entra quando terminar.
- **Parou numa pergunta**: responder em voz alta. É o comportamento que o
  `AGENTS.md` pede, e vale comentar.
- **O build não rodou**: `npm run build` em `public/app` e Ctrl+F5.

## Depois da apresentação

Fechar o PR da demo **sem merge** (`gh pr close <número> --delete-branch`) e
voltar para a `main` (`git switch main`, `git branch -D demo/apresentacao`). No
jogo de verdade, o tempo dos bots continua 2 s.

## Se perguntarem

- **Skill x `AGENTS.md`?** O `AGENTS.md` entra em toda conversa; a skill, só quando a tarefa pede.
- **Skill x subagente?** Skill é instrução. Subagente executa, com contexto e permissões próprios.
- **Quantos subagentes temos?** Um, o `revisor`. Cada um custa contexto e
  manutenção; só entra outro quando um erro repetido pedir.
- **O revisor substitui a revisão humana?** Não. Ele lê o diff; uma pessoa aprova.
- **É seguro instalar skill de fora?** Ela influencia um agente com acesso ao
  projeto. Por isso lemos antes e fixamos a versão.
- **A partida da abertura é gravada?** Não: é o `GameController` do servidor
  rodando no navegador, com a mesa do jogo. Cada vez sai uma partida diferente.
