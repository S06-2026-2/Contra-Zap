# Contra ZAP — backlog

Bugs, pendências e ideias em aberto. Guias de desenvolvimento ficam no
`DEV.md`. Parte dos bugs da mesa já foi investigada (causa e correção) em
`docs/relatorio-bugs-dev.md`, de 2026-10-28.

---

## Testes a fazer

Passou: remova daqui e, se for a confirmação de uma correção, o item do bug
também. Falhou: anote no item do bug como reproduzir (ou crie o item). Números
como 4.2 são de `docs/relatorio-bugs-dev.md`.

### Na tela (PC)

- [ ] **Destruição da mesa** — partida longa, 14 manilhas ou mais. Esperado: a
      cratera não cobre a vira, o baralho, as cartas nem os assentos.
- [ ] **Ouros** (4.2) — jogar a manilha de Ouros em janela de 1440×900.
      Esperado: picareta e clarão no lugar, escurecido na tela inteira.
- [ ] **Colisão da manilha** (4.3) — manilha sobre várias cartas. Esperado: todas
      reagem e a manilha pousa por cima.
- [ ] **Animações contra manilha** — manilha contra manilha. Esperado: descrever
      o que sai errado, hoje o item não diz.
- [ ] **Carta na 1ª rodada** (5.3) — rodada cega. Esperado: dá para ler as cartas
      dos outros, sem a barra do nome por cima.
- [ ] **Eliminado** (5.1) — morrer com a partida seguindo. Esperado: seu card fica
      na mesa e algo avisa que você está assistindo.
- [ ] **Vitória** — não ser o adm e não ter convite. Esperado: "Voltar às salas"
      funciona e a Lobby não oferece RECONECTAR.
- [ ] **Revanche** — o adm cria e desfaz a sala antes de você aceitar. Esperado:
      mensagem clara.

### Sala de espera e reconexão (2 navegadores)

- [ ] **Contagem** (3.1) — encher a sala e um sair. Esperado: a contagem para.
- [ ] **Queda de rede na espera** (3.2) — cortar a rede e voltar. Esperado: volta
      ao assento ou é avisado.
- [ ] **F5 na espera** (3.6) — esperado: volta à sala ou é avisado.
- [ ] **F5 no seu turno** (3.4) — esperado: o timer volta com o tempo restante.
- [ ] **Queda no meio da partida** (3.3) — esperado: o pavio e a vez certos.

### No celular

- [ ] **Destruição da mesa** — o mesmo teste do PC.
- [ ] **Deitado** (5.5) — esperado: Apostar e a mão visíveis.
- [ ] **5 e 6 jogadores** (5.4) — esperado: cartas dentro da borda.
- [ ] **Toque na carta** (5.7) — esperado: a carta não fica inflada depois do toque.
- [ ] **Espera** (3.5) — esperado: "SAIR DA FILA" sem cobrir "SALA".

### CI e produção

- [ ] **PR da `NewSkills`** — esperado: `npm test` verde no Linux, Node 22 e
      Python 3.12, com a paridade **executada** (não pulada) e dentro do tempo.
- [ ] **Unitários instáveis** — rodar `npm run test:unit` 10 vezes. Esperado:
      nenhuma falha (`cleanup.test.js` e `loopPartida.test.js` dependem de tempo).
- [ ] **E2E** — `npm run test:e2e` nesta branch.
- [ ] **Socket no Railway** — duas pessoas em redes diferentes, uma partida
      inteira. Passou: sai o item de subir num ambiente de verdade.

### Skills e agentes

- [ ] **`backlog`** — pedir o bug 3.1. Esperado: acha o item, oferece os vizinhos
      sem juntar e só remove com verificação.
- [ ] **`novo-evento`** — pelo mesmo bug, que muda o protocolo. Esperado:
      `PROTOCOLO.md`, `asyncapi.yaml`, testes e front na mesma mudança.
- [ ] **`mudar-regra`** — pedir uma regra pequena e desfazer. Esperado: muda os
      dois motores e a paridade fica verde.
- [ ] **`revisor` em diff grande e misturado** — plantar um erro. Esperado: acha.
- [ ] **Agente sem subagentes** — outra ferramenta seguindo o `AGENTS.md`.
      Esperado: usa o `revisor.md` como checklist.
- [ ] **Apresentações** — abrir `docs/apresentacao-agentes/fluxograma.html` e
      `fluxograma-2.html`: teclas 1 a 3, cliques e celular.

---

## O que falta fazer

Legenda: 🔴 atrapalha jogar / bug · 🟡 falta informação, robustez · 🟢 polimento.

### Prioridade — fazer primeiro

- [ ] 🔴 **Treino com a regra errada na rodada de 1 carta** (`training/env_bridge.js`,
      `harness_nativo.py`, `harness_round1.py`) — as máscaras proíbem o último
      de fechar a soma; o jogo permite (`GameController.apostar`). A rede
      `round1.json` nunca treinou essa aposta. Corrigir, testar e retreinar.

### Mobile (meetfront1)

- [ ] 🟡 Animações contra manilha.
- [ ] 🔴 **Destruição da mesa em partida longa** (`public/app/src/index.css`) —
      correção em `e2c0d27` (z-index isolado). Falta confirmar na tela, no PC e
      no celular; confirmado, remover.
- [ ] 🟡 **Cartas para fora da borda com 5–6 jogadores** (`zonasPouso.js`) —
      relatório 5.4; os números da zona não mudaram desde então. Ver na tela.
- [ ] 🟡 **Celular deitado cai no layout de PC** (`modoMobile.js`) — o corte é só
      `max-width: 639px`. Relatório 5.5: a caixa cobre o Apostar e a mão.
- [ ] 🟢 **Hover preso no toque** (`meetfront1.css`, `.mesa-exp-sua-mao-carta:hover`)
      — sem `@media (hover: hover)`. Relatório 5.7; ver no aparelho.

### Desempenho

- [ ] 🟢 Colocar skills relevantes de otimização (sem critério de pronto: definir
      quais).
- [ ] 🟢 **Zap mede o DOM em `zapCanvas.js`** — `getBoundingClientRect` e
      `getComputedStyle` (relatório 4.4: por quadro). A classe
      `mf1-choque-franjas-N` (`FiltroTela.jsx`) não tem CSS. Medir no aparelho.

### Motor, bots e produção

- [ ] 🟡 **Rede de RL só treinou com 4 assentos** (`bots/BotBrain.js`,
      `training/`) — `ajustarParaModelo()` encaixa/corta assentos: 2–3 vai bem,
      5–6 fica fora do treino (jogada coerente, mas fraca). Falta treinar com
      nº de assentos variável ou uma rede dedicada a 5–6.
- [ ] 🟡 Subir o servidor num ambiente de verdade, com sockets web
      funcionando fora da rede local (hoje só foi testado em `localhost`).
- [ ] 🟡 Banco de testes em produção.

### Código

- [ ] 🟢 **Nome das pastas** — `components/arcade/` e `components/meetfront1/`
      viraram só peças usadas pelo meetfront2; dá pra juntar/renomear quando
      for mexer no front de novo.

### PIN — só mexer se alguém reclamar

Fica pra depois de propósito: pro escopo e tipo de sistema, o custo de fazer
não parece compensar o ganho agora.

- 🟢 `Player.rate` / ranking: existe desde sempre (banco, classe,
  getter/setter) mas nunca é lido nem atualizado. No melhor caso é a última
  coisa que fazemos; no pior, nunca usamos. Salas ranqueadas (juntar gente
  de nível parecido) dependem disso e caem na mesma categoria.
- 🟡 Placar/histórico entre partidas (não só o hp da partida atual) e persistir
  qualquer coisa além de conta de usuário (`banco.sqlite` só guarda nome +
  hash de senha hoje — salas, placar, quem jogou o quê vivem só na memória e
  somem num restart).
- 🟡 Desempate quando **todos** morrem na mesma rodada: hoje é "hp mais perto de
  0, empate → quem chegou primeiro" (`GameController._resolverFimDeJogo`),
  marcado como provisório. O time ainda vai decidir o critério definitivo.
- 🟢 `jwt.secret` gerado sem flag `wx` (`jwt.js`) — só dá problema se duas
    instâncias subirem pela primeira vez ao mesmo tempo, sem o arquivo ainda
    existir.
- 🟡 Sem HTTPS/wss — item de produção puro, sem efeito nenhum em `localhost`.
- 🟡 `retomarSessao` não confere se a conta ainda existe (`retomarSessao.js`)
    — inofensivo porque não existe NENHUMA forma de apagar/renomear/banir
    conta no sistema ainda; some da lista de "de boas" no dia que isso mudar.
- 🟡 Contador de `idEfemero.js` reinicia em -1 a cada restart, mas token de
    convidado vale 6h → risco de colisão de id — só bate numa sessão longa
    com restart no meio e convidado com token ainda válido rondando; uma
    demo curta sem restart não passa perto disso.
- 🟡 **Pódio** — arcade mostra a ordem de eliminação (2º, 3º... "eliminado
  na rodada N"). Precisa guardar `ordemEliminacao` a partir de
  `jogadoresEliminados` (com o `numeroRodada` da hora).

---

## Front da mesa — o que falta na Partida

Números como 3.1 são de `docs/relatorio-bugs-dev.md`, onde estão a causa e a
correção sugerida. Nos itens numerados, o código foi relido em 2026-11-24 e
não se achou correção; o sintoma não foi reproduzido de novo.

### Sala de espera

Relatos: "tela de espera de sala às vezes bugado", "sala de espera meio bugada".

- [ ] 🔴 **Contagem não para quando alguém sai da sala cheia** (3.1) —
      `removerJogador` (`game/GameController.js`) cancela sem avisar; a tela só
      olha `segundosParaIniciar`.
- [ ] 🔴 **Queda de rede na espera deixa a tela surda** (3.2) — o servidor tira o
      jogador (`conexao/socketServer.js`); `Partida.jsx` só ressincroniza com a
      partida iniciada.
- [ ] 🟡 **"SAIR DA FILA" por cima de "SALA" no celular** (3.5) — a raiz da espera
      em `MesaExperimento.jsx` não recebe `mf1-mobile`.
- [ ] 🟡 **F5 na espera tira da sala sem aviso** (3.6) — o front não guarda a sala;
      `minhaSalaAtiva` só cobre partida em andamento.
- [ ] 🟢 **Contagem só local** (3.7) — `setTimeout` de 1 s encadeado em
      `Partida.jsx`; atrasa em aba travada.

### Timer

Relato: "timer bugado".

- [ ] 🟡 **Pavio parado em 0 depois de queda no meio da partida** (3.3) —
      `ressincronizar` (`Partida.jsx`) não mexe em `prazoTurno`.
- [ ] 🟡 **Seu timer não aparece depois de F5 no seu turno** (3.4) —
      `estadoDeReconexao` (`game/GameController.js`) não devolve o prazo.
- [ ] 🟢 **Erro `null.setAttribute/style` no console** (1.7) — `TimerNome` e
      o pavio (`MesaExperimento.jsx`) usam o ref no `passo` sem checar.

### Mesa e cartas

- [ ] 🔴 **Ouros muito bugado no PC** (4.2) — suspeito: o `translate` em
      `.mesa-exp-mesa` (`meetfront2.css`) desloca os `position: fixed` de dentro.
- [ ] 🟡 **Card some quando você morre (web)** (5.1) — `SeuFantasminha`
      (`MesaExperimento.jsx`) devolve `null` em `'morto'`.
- [ ] 🟡 **Colisão da manilha só na carta de baixo** (4.3) — não reproduzido;
      suspeito: `Z_CARTA_SIMULADA_POUSADA = 1` (`MesaDanificada.jsx`). Confirmar
      com quem reportou.
- [ ] 🟡 **Tamanho da carta na 1ª rodada (web)** (5.3) — provável: cartas
      reveladas dos outros, `scale: 1.35` em `meetfront2.css`. Confirmar qual
      carta era.
- [ ] 🟡 **Mão fantasma** (1.6) — carta na mão local que o servidor não tem:
      `jogarCartaClicada` (`Partida.jsx`) falha em silêncio. Causa da dessincronia
      não encontrada.

### Comparação com o arcade

Comparação da tela de partida atual com a do **arcade**
(`components/arcade/Partida.jsx`, na branch `StashedFronts`). Só entra aqui
o que o arcade mostrava e a mesa não.

Legenda: 🔴 falta e atrapalha jogar · 🟡 falta informação/feedback · 🟢 extra/polimento.

### Já coberto (não precisa mexer)

Mão, mão dos outros em leque, rodada cega (sua virada + dos outros
revelada), vira/manilha (animação + hover com os naipes), destaque de
manilha em qualquer carta, carta mais forte/melada na mesa, revelação de
vaza e "MELOU!", aposta com popup (e bloqueio do valor que fecha a mesa),
fichas + vazas ganhas pousadas, vida (medalhão + corações no hover),
dano/eliminação dos fantasminhas, timer do turno (anel + pizza no nome),
banner de vez, indicador de bot/automático, chat (prontas, livre, balão,
histórico), cabeçalho (sala, senha, rodada, nome, sair), tela de vitória
com "Jogar de novo" (só adm) e convite de revanche, ressincronizar depois
de queda de rede, banner global de conexão perdida. Tela de espera inteira
(contagem regressiva, forçar início só pro dono, vagas, dono/bots, chips de
regra, visual ardósia). Layout de celular (`meetfront1/modoMobile.js`).

### Durante a partida

- [ ] 🔴 **Erros de ação invisíveis** — o `erro` da Partida (falha no
      `jogarCarta`, no `jogarDeNovo`, no aceitar revanche) só aparece na tela
      de espera; durante a partida e no fim ninguém vê. Precisa de um aviso
      na tela (toast/faixa no estilo arcade).
- [ ] 🔴 **Partida abortada** (`partidaAbortada`) — só vira `erro`, que não
      aparece: a mesa trava sem explicação. Arcade tem tela "PARTIDA
      INTERROMPIDA" com o motivo + "Voltar às salas". Sair dela ainda oferece
      RECONECTAR numa sala encerrada (`sair` em `Partida.jsx` só olha `vencedor`).
- [ ] 🟡 **Você eliminado / assistindo** — nenhum sinal de que você está
      fora (arcade troca a dica por "VOCÊ ESTÁ FORA — ASSISTINDO").
- [ ] 🟡 **Vazas feitas x aposta legível de relance** — as cartas pousadas
      em cima das fichas mostram isso, mas sem número. Arcade mostra
      "APOSTA n · FEZ n" por jogador.
- [ ] 🟡 **Manilha fixa no cabeçalho** — arcade tem a pílula "MANILHA
      [rank]" sempre visível; aqui só no hover da vira.
- [ ] 🟡 **Cooldown do chat** — os botões travam sem dizer por quanto tempo,
      e as mensagens prontas nem aparecem desabilitadas (o clique só é
      ignorado; só o campo livre usa `chatEmCooldown`).
- [ ] 🟡 **Expulso por inatividade** — manda direto pra Lobby. Arcade abre
      modal "VOCÊ SAIU DA MESA" com RECONECTAR ali mesmo.
- [ ] 🟡 **Jogada automática por timeout** (`jogadaAutomatica`) — só vai pro
      histórico; nenhum aviso na mesa. O timeout de **aposta** nem emite o evento
      (`_aguardarApostaOuTimeout`).
- [ ] 🟢 **Dica do bot** — arcade tem (`sugestaoBot` + `dicaBot.js`, na `StashedFronts`); aqui
      entraria como contorno na carta da mão e no número do popup de aposta.
- [ ] 🟢 **Sons** — só o tique da contagem toca; arcade toca `somArcade.js`
      em carta, sua vez, aposta, vaza, eliminado, vitória, erro e chat.

### Fim de partida

- [ ] 🟢 "Agora não" no convite: arcade só fecha o convite e continua na
      tela; aqui "Não" já sai da sala.
- [ ] 🟡 **Aceitar revanche de sala já desfeita** (`aceitarConviteRevanche`,
      `Partida.jsx`) — sai da sala antiga antes de entrar na nova; se falhar,
      cai na Lobby e o erro se perde. Lido no código, não reproduzido.

---

## Backlog de operação / produção (DevOps) — em aberto
 
Itens levantados na fase de containerização que ainda não foram resolvidos.
Numeração mantida pra rastreabilidade com discussões/commits anteriores.
🔴 crítico, 🟡 médio, 🟢 baixo.
 
- [ ] 🟡 **46** — Logs ainda em `console.*` puro, sem nível/timestamp/JSON/
  request-id.
- [ ] 🟡 **48** — Arquitetura single-process em memória + Socket.IO sem
  adapter (Redis, por exemplo) → não escala horizontalmente. Fora de escopo
  por ora; documentado como limitação conhecida.
- [ ] 🟢 **56** — `GameStart.js` roda `npm install` toda vez sem checar
  `node_modules`, e não repassa `SIGINT` pro processo filho (causa direta
  da porta 3000 ficando presa depois de um Ctrl+C mal-sucedido).

46 (observabilidade básica) é o mais barato de resolver a seguir. 48 é
decisão de arquitetura maior, fica documentado como débito técnico
consciente.
