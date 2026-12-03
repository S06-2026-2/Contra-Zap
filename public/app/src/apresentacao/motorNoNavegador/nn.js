// Substitui bots/nn.js (lê os pesos com node:fs) quando bots/BotBrain.js roda
// no navegador, na rota /apresentacao. Os pesos de bots/models/ entram no
// pacote dessa rota (carregada sob demanda) e `carregar` lê daqui, síncrono
// como no servidor. Quem troca o import é o plugin motorNoNavegador do
// public/app/vite.config.js.
import { RedeAtorCritico as RedeBase } from '../../../../../bots/rede.js';

export { argmaxMascarado } from '../../../../../bots/rede.js';

const MODELOS = Object.fromEntries(
    Object.entries(import.meta.glob('../../../../../bots/models/*.json', { eager: true, import: 'default' }))
        .map(([caminho, dados]) => [caminho.split('/').pop(), dados]),
);

export class RedeAtorCritico extends RedeBase {
    static carregar(nomeArquivo) {
        const dados = MODELOS[nomeArquivo];
        if (!dados) throw new Error(`modelo ${nomeArquivo} não está no pacote do navegador`);
        return new RedeAtorCritico(dados);
    }
}
