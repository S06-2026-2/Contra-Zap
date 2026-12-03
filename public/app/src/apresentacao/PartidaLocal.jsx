import { useEffect, useState } from 'react';
import Partida from '../components/meetfront2/Partida.jsx';
import { criarSalaLocal } from './salaLocal.js';
import { MENSAGEM_FIM, MENSAGEM_PULAR } from './abertura.js';

// Rota /apresentacao/partida: a partida local (salaLocal.js) com a Partida e
// a mesa reais, em tela cheia. A apresentação abre esta rota num iframe do
// tamanho da janela e reduz o iframe para caber na moldura: aqui dentro a
// mesa vê uma janela normal, então as posições medidas com
// getBoundingClientRect (fichas, cartas voando) batem com as desenhadas.
// Avisa a página de fora quando as rodadas acabam ou quando apertam Esc.
// Aberta direto no navegador, também funciona sozinha.

const INICIO_MS = 400;
const nada = () => {};

function avisarApresentacao(tipo) {
    if (window.parent !== window) window.parent.postMessage({ tipo }, window.location.origin);
}

export default function PartidaLocal() {
    const [sala, setSala] = useState(null);

    useEffect(() => {
        const nova = criarSalaLocal({ aoTerminar: () => avisarApresentacao(MENSAGEM_FIM) });
        setSala(nova);
        const timer = setTimeout(nova.iniciar, INICIO_MS);
        const teclar = (ev) => { if (ev.key === 'Escape') avisarApresentacao(MENSAGEM_PULAR); };
        window.addEventListener('keydown', teclar);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('keydown', teclar);
            nova.encerrar();
            setSala(null);
        };
    }, []);

    if (!sala) return null;
    return (
        <Partida
            key={sala.chave}
            salaId={sala.salaId}
            jogadoresIniciais={sala.jogadoresIniciais}
            segundosIniciais={null}
            reconexao={null}
            chatAberto={false}
            senha={null}
            meuNome={sala.meuNome}
            onSairDaSala={nada}
            onSairDaPartida={nada}
            onEntrouNaSala={nada}
            conexao={sala.conexao}
        />
    );
}
