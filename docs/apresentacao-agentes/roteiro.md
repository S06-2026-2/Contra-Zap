# Roteiro — skills e agentes no Contra ZAP

Continuação, com o que mudou e o roadmap: `roteiro-2.md`. Versão para 4 pessoas,
com a demo ao vivo rodando durante a fala: `roteiro-3.md`.

3 pessoas, cerca de 2 min cada. Abra `/apresentacao` no jogo (local ou no
deploy). `/apresentacao/fluxo` pula direto para o fluxograma, e Esc também.

## Abertura (antes da Pessoa 1, ~40 s)

> "Para quem chegou agora: o Contra ZAP é o nosso jogo de cartas multiplayer,
> com bots treinados por reforço. Vocês já viram ele crescer o semestre inteiro."

- Capa: o fantasminha com 3 cartas e o nome. Qualquer tecla joga a carta do meio.
- A carta gira, cresce até cobrir a tela e vira moldura. Dentro dela roda uma
  partida de verdade por 2 rodadas: o motor do servidor (`GameController`, bots
  e regras) no navegador e a mesa do jogo. "Você" é o assento de baixo: se
  ninguém clicar, o automático joga por ele; dá para clicar e jogar.
- A cena sai pela esquerda e entra o fluxograma.

Tudo na abertura é o código do jogo: o verso é o da `Carta.jsx`, a mesa é a da
partida e o ritmo é o `ATRASO_BOT_MS_PADRAO` do servidor (÷ 4, no selo da moldura).

## O fluxograma

O fluxo abre de cima para baixo, **uma fase por vez**: teclas **1 a 6** ou as
setas (→ e ↓ avançam, ← e ↑ voltam). Clicar numa caixa mostra o exemplo dela.
Tudo no fluxograma já está no repositório. Retrato de 2026-12-03, `main` em
`7feb4e2`.

## Pessoa 1 — Do pedido às skills (fases 1 a 3)

> "Antes, cada um explicava o projeto para a IA do zero, e cada IA trabalhava
> de um jeito. Agora esse conhecimento está no Git, igual para todo mundo."

- **Fase 1, Pedido**: uma pessoa pede e continua responsável pelo resultado.
- **Fase 2, Contexto**:
  - **`AGENTS.md`**: as regras que o agente lê primeiro. O `CLAUDE.md` só aponta para ele.
  - Desde 03/12, ler o índice, o `convencoes.md` e a doc da área **antes da
    primeira edição** é obrigatório, e o resumo final lista as docs alteradas.
  - **`docs/projeto/`**: um arquivo por área; **`docs/backlog.md`**: o que falta.
- **Fase 3, Skills**: passo a passo que só carrega quando a tarefa pede.
  - Nossas: `testes`, `devops`, `novo-evento`, `mudar-regra`, `backlog` e `rollback`.
  - `find-skills`: externa, procura outras skills.

**Exemplo:** "cria um teste de reconexão". A skill `testes` avisa o agente de que
não temos API REST, é socket.io com ack, e que nome de evento vem de `eventos.js`.

**Passagem:** "Saber como fazer não basta: alguém tem que fazer e alguém tem que conferir."

## Pessoa 2 — Quem faz e quem confere (fases 4 e 5)

> "Skill é como código: precisa de padrão, dono e revisão."

- **Fase 4, Agentes**:
  - **Agente principal**: faz a tarefa, roda os testes e chama o revisor.
  - **`revisor`**: só lê e compara a mudança com o `convencoes.md`.
- **Fase 5, Conferência**: o CI roda `npm test` (com a paridade JS × Python),
  E2E no container e as specs. Skills externas ficam travadas no
  `skills-lock.json`.

**Exemplo:** mudou uma regra em `game/`, o motor Python de treino tem que mudar
junto. A tabela de pares do `convencoes.md` avisa, a skill `mudar-regra` guia, o
`revisor` confere e a paridade no CI joga as mesmas partidas nos dois motores.

**Passagem:** "Conferido, falta chegar ao ar, e poder voltar se quebrar."

## Pessoa 3 — Entrega e melhoria contínua (fase 6)

> "Vamos sair de explicar o projeto para a IA e passar a padronizar como ela trabalha nele."

- **Revisão humana** no PR: a IA propõe, uma pessoa decide.
- **Deploy logo após o CI**: merge com CI verde vai ao ar em ~5 min. O noturno
  ficou como reserva.
- **Rollback com trava**: em 03/12, o preço da cor (#109) foi ao ar, o
  `rollback.yml` voltou a versão em 45 s, o revert (#110) entrou e o deploy
  seguinte tirou a trava.
- **Melhoria contínua** (a seta de volta): num teste da demo, o agente editou sem
  ler a doc. Virou regra no `AGENTS.md` no mesmo dia.

**Exemplo ponta a ponta:** "cria um evento para reagir na mesa":

1. O agente lê o `AGENTS.md`, o `convencoes.md` e a doc do servidor.
2. A skill `novo-evento` guia: `eventos.js`, `PROTOCOLO.md`, `asyncapi.yaml`, testes e front.
3. O agente roda os testes e o `revisor` confere as convenções.
4. O CI valida, uma pessoa revisa o PR e o deploy sai em ~5 min.

**Fechamento:** "Skill é *como fazer*, agente é *quem faz*, CI é *quem confere*,
e a decisão final continua sendo nossa."

## Demonstração ao vivo (depois do fechamento)

Pedir ao Claude, em voz alta, e rodar `/apresentacao` de novo depois do build:

1. **"Deixa o verso da carta azul."** Esperado: muda o `.carta-exp-verso` em
   `public/app/src/index.css`, roda o build e diz que a documentação não precisou
   mudar (e por quê). Na abertura, a mão do fantasminha e a moldura ficam azuis.
2. **"Aumenta em 2 segundos o tempo dos bots para jogar."** Esperado: anuncia que vai
   ler `docs/projeto/README.md`, `convencoes.md` e `motor.md`; muda o
   `ATRASO_BOT_MS_PADRAO` em `game/temposPadrao.js`; acha pelo `convencoes.md` o
   "2s por padrão" do `conexao/PROTOCOLO.md` e a tabela do `motor.md`; usa a skill
   `testes`, roda o `npm test` e chama o `revisor`. Na abertura, o selo da
   moldura mostra o valor novo e os bots da partida jogam mais devagar.

Não é regra de jogo (o resultado da partida não muda), então a `mudar-regra` não
deve ser chamada. Se for, é um achado: vale contar.

## Se perguntarem

- **Skill x `AGENTS.md`?** O `AGENTS.md` entra em toda conversa; a skill, só quando a tarefa pede.
- **Skill x subagente?** Skill é instrução. Subagente executa, com contexto e permissões próprios.
- **Quantos subagentes temos?** Um, o `revisor`, só de leitura. Cada subagente
  custa contexto e manutenção; só entra outro quando um erro repetido pedir.
- **É seguro instalar skill de fora?** Ela influencia um agente que tem acesso ao
  projeto. Por isso lemos antes e fixamos a versão.
- **Rollback não é perigoso?** Mexe em produção, então a skill confirma o alvo
  antes. A trava impede que o próximo deploy publique de novo o que foi desfeito.
