// Substitui observabilidade/metricas.js (prom-client, só Node) quando o
// motor roda no navegador, na rota /apresentacao. Mesmas funções, sem efeito.
// Quem troca o import é o plugin motorNoNavegador do public/app/vite.config.js.
const nada = () => {};

export const registrarPartidaIniciada = nada;
export const registrarPartidaFinalizada = nada;
export const registrarJogadorConectado = nada;
export const registrarJogadorDesconectado = nada;
export const registrarSalaCriada = nada;
export const cronometrarDecisaoBot = () => nada;
