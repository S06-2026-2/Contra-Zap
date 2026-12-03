import { ATRASO_BOT_MS_PADRAO } from '../../../../game/temposPadrao.js';

// O que a página da apresentação (Apresentacao.jsx) e a partida dentro da
// moldura (PartidaLocal.jsx, em iframe na rota /apresentacao/partida)
// combinam entre si. Leve de propósito: a página de fora não carrega o motor.

export const RODADAS = 2;
export const DIVISOR_RITMO = 4;
export const ATRASO_BOT_MS = ATRASO_BOT_MS_PADRAO / DIVISOR_RITMO;

// postMessage da partida (iframe) para a página de fora, mesma origem.
export const MENSAGEM_FIM = 'contrazap:apresentacao-fim';
export const MENSAGEM_PULAR = 'contrazap:apresentacao-pular';
