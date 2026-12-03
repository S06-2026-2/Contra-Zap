// Tempos padrão do GameController que o front também lê. Módulo puro (sem
// node:*): o GameController importa node:events e não roda no navegador, e a
// rota /apresentacao do front simula bots no ritmo do jogo de verdade.

// Pausa antes de cada aposta ou jogada decidida por bots/BotBrain.js (ver
// atrasoBotMs no GameController). Também citado em conexao/PROTOCOLO.md.
export const ATRASO_BOT_MS_PADRAO = 2_000;
