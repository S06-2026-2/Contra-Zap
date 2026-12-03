import { GameController } from '../../../../game/GameController.js';
import { proximoIdEfemero } from '../../../../game/idEfemero.js';
import { Bot } from '../../../../bots/Bot.js';
import { visualAleatorio } from '../../../../conexao/loja.js';
import { EventosCliente, EventosServidor } from '../../../../conexao/eventos.js';
import { ATRASO_BOT_MS, RODADAS } from './abertura.js';

// Uma partida de verdade dentro do navegador, para a rota /apresentacao: o
// GameController real (regra, bots, ritmo, espera pelas animações) e, no
// lugar do socket.io, um socket local que entrega à Partida real os mesmos
// eventos que o conexao/socketServer.js entregaria — broadcast para a sala,
// suaMao e maosReveladas recortados para quem assiste.
//
// Quem assiste ocupa um assento humano: o servidor espera a mesa terminar de
// animar (animacoesConcluidas), e se ninguém clicar, o automático joga por
// ele no mesmo ritmo dos bots. Depois de `rodadas` rodadas a sala para e
// chama `aoTerminar`, sem deixar a rodada seguinte começar na tela.

export const MEU_NOME = 'Você';

const SALA_ID = 'apresentacao';

const BROADCAST = [
    EventosServidor.NOVA_RODADA_INICIADA,
    EventosServidor.MANILHA_VIRADA,
    EventosServidor.DISTRIBUICAO_CONCLUIDA,
    EventosServidor.TURNO_APOSTA,
    EventosServidor.APOSTA_FEITA,
    EventosServidor.TURNO_JOGADOR,
    EventosServidor.TIMER_TURNO,
    EventosServidor.CARTA_JOGADA,
    EventosServidor.VAZA_FINALIZADA,
    EventosServidor.RODADA_FINALIZADA,
    EventosServidor.JOGADORES_ELIMINADOS,
    EventosServidor.JOGO_FINALIZADO,
    EventosServidor.PARTIDA_ABORTADA,
    EventosServidor.JOGADA_AUTOMATICA,
];

export function criarSalaLocal({ rodadas = RODADAS, aoTerminar }) {
    const ouvintes = new Map();
    let encerrada = false;
    let ultimaRodada = false;

    // Entrega assíncrona, como pela rede: nunca dentro da chamada que gerou o evento.
    const entregar = (evento, dados) => {
        queueMicrotask(() => {
            if (encerrada) return;
            for (const ouvinte of [...(ouvintes.get(evento) ?? [])]) ouvinte(dados);
        });
    };

    const eu = { id: proximoIdEfemero(), nome: MEU_NOME, bot: false, ...visualAleatorio() };
    const controller = new GameController({
        numberPlayers: 4,
        roundStart: 1,
        randomShuffle: true,
        atrasoBotMs: ATRASO_BOT_MS,
        tempoTurnoMs: ATRASO_BOT_MS,
    });
    controller.entrarNaSala(eu);
    for (let i = 1; i <= 3; i++) controller.entrarNaSala(new Bot(`Bot ${i}`));

    const encerrar = () => {
        if (encerrada) return;
        encerrada = true;
        controller.destruir();
    };

    for (const evento of BROADCAST) {
        controller.on(evento, (dados) => {
            if (ultimaRodada && evento !== EventosServidor.RODADA_FINALIZADA) {
                // A rodada pedida acabou: o próximo passo do motor (rodada
                // nova ou fim de jogo) já não aparece.
                encerrar();
                aoTerminar?.();
                return;
            }
            if (evento === EventosServidor.RODADA_FINALIZADA && dados.numero >= rodadas) ultimaRodada = true;
            entregar(evento, { salaId: SALA_ID, ...dados });
        });
    }
    controller.on('cartasDistribuidas', (maos) => {
        const minha = maos.find((m) => m.id === eu.id);
        if (minha) entregar(EventosServidor.SUA_MAO, { salaId: SALA_ID, mao: minha.mao });
    });
    controller.on(EventosServidor.MAOS_REVELADAS, ({ maos, ocultarProprio }) => {
        const visiveis = (ocultarProprio ? maos.filter((m) => m.id !== eu.id) : maos)
            .map((m) => ({ jogador: m.nome, mao: m.mao }));
        entregar(EventosServidor.MAOS_REVELADAS, { salaId: SALA_ID, maos: visiveis });
    });

    const socket = {
        connected: true,
        on(evento, ouvinte) {
            if (!ouvintes.has(evento)) ouvintes.set(evento, new Set());
            ouvintes.get(evento).add(ouvinte);
        },
        off(evento, ouvinte) {
            ouvintes.get(evento)?.delete(ouvinte);
        },
        emit(evento, dados = {}) {
            if (encerrada) return;
            if (evento === EventosCliente.ANIMACOES_CONCLUIDAS) controller.registrarAnimacoes(eu.id, dados.seq ?? null);
            else if (evento === EventosCliente.AINDA_ANIMANDO) controller.registrarAnimando(eu.id);
        },
    };

    // Mesmo contrato do chamar() de src/socket.js: resolve o ack ou lança com `.codigo`.
    const chamar = async (evento, dados = {}) => {
        let resposta = { ok: true };
        if (evento === EventosCliente.APOSTAR) resposta = controller.apostar(eu.id, dados.valor);
        else if (evento === EventosCliente.JOGAR_CARTA) resposta = controller.jogarCarta(eu.id, dados.indice);
        if (!resposta.ok) {
            const erro = new Error(resposta.motivo);
            erro.codigo = resposta.motivo;
            erro.resposta = resposta;
            throw erro;
        }
        return resposta;
    };

    return {
        chave: eu.id,
        conexao: { socket, chamar },
        salaId: SALA_ID,
        meuNome: MEU_NOME,
        jogadoresIniciais: controller.jogadores.map((j) => ({ nome: j.nome, adm: j.id === eu.id, cor: j.cor, chapeu: j.chapeu })),
        iniciar: () => controller.iniciarPartida(),
        encerrar,
    };
}
