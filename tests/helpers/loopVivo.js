// loopVivo.js
// Os timers do motor (GameController, SalaManager) usam `unref()` para não
// segurar o servidor vivo no shutdown. Um teste que espera um desses timers
// disparar fica, então, sem nada que segure o event loop. O node:test do
// Node 22 (o do CI) vê o loop vazio e cancela o teste com "Promise
// resolution is still pending but the event loop has already resolved"; o
// do Node 24 espera.
//
// Chame `manterLoopVivo()` no topo do arquivo de teste: um timer comum fica
// ligado enquanto o arquivo roda e é desligado no `after` da raiz.
import { after } from 'node:test';

export function manterLoopVivo() {
    const timer = setInterval(() => {}, 60_000);
    after(() => clearInterval(timer));
}
