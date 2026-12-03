import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ATRASO_BOT_MS_PADRAO } from '../../../../game/temposPadrao.js';
import Fantasminha from '../components/meetfront1/Fantasminha.jsx';
import Carta from '../components/meetfront1/Carta.jsx';
import { ATRASO_BOT_MS, DIVISOR_RITMO, MENSAGEM_FIM, MENSAGEM_PULAR } from './abertura.js';
import fluxogramaHtml from '../../../../docs/apresentacao-agentes/fluxograma.html?raw';
import './apresentacao.css';

// Rota /apresentacao: abertura da apresentação sobre skills e agentes.
// Capa (fantasminha com 3 cartas + nome) → uma tecla joga a carta do meio,
// que gira e cresce até cobrir a tela → a carta fica de moldura e, dentro
// dela, roda uma partida de verdade por 2 rodadas (PartidaLocal.jsx, em
// iframe: o GameController real no navegador e a Partida + mesa reais) → a
// cena sai pela esquerda e o fluxograma (docs/apresentacao-agentes/
// fluxograma.html, importado sem cópia) entra. /apresentacao/fluxo abre
// direto no fluxograma. Esc pula para ele.
//
// Tudo que aparece é o jogo: o verso é o .carta-exp-verso da Carta, a mesa é
// a da partida e o ritmo dos bots é o ATRASO_BOT_MS_PADRAO do servidor,
// dividido por DIVISOR_RITMO para a abertura ficar curta.

const VOO_MS = 1300;
const SAIDA_MS = 450;
const HUE_CAPA = 200;

function Capa({ cartaRef, jogada }) {
    return (
        <div className="apr-capa">
            <div className="apr-heroi">
                <div className="apr-heroi-fantasma">
                    <div className="apr-escala">
                        {/* A mão é filha do fantasminha: flutua junto com ele. */}
                        <Fantasminha hue={HUE_CAPA} monitor={false}>
                            <div className="apr-mao">
                                {[0, 1, 2].map((i) => (
                                    <div
                                        key={i}
                                        ref={i === 1 ? cartaRef : null}
                                        className={`apr-mao-carta apr-mao-carta-${i}`}
                                        style={i === 1 && jogada ? { visibility: 'hidden' } : undefined}
                                    >
                                        <Carta virada />
                                    </div>
                                ))}
                            </div>
                        </Fantasminha>
                    </div>
                </div>
            </div>
            <div className="apr-titulo-bloco">
                <h1 className="apr-titulo">CONTRA<br />ZAP</h1>
                <p className="apr-dica">aperte qualquer tecla</p>
            </div>
        </div>
    );
}

// A partida (rota /apresentacao/partida) num iframe do tamanho da janela,
// reduzido para caber no miolo da moldura. Dentro do iframe a mesa vê uma
// janela normal; reduzir só a <div> quebraria as posições que ela mede com
// getBoundingClientRect (fichas, cartas voando).
function PartidaNaMoldura() {
    const caixaRef = useRef(null);
    const [encaixe, setEncaixe] = useState(null);

    useLayoutEffect(() => {
        const medir = () => {
            const caixa = caixaRef.current?.getBoundingClientRect();
            if (!caixa) return;
            const largura = window.innerWidth;
            const altura = window.innerHeight;
            const escala = Math.min(caixa.width / largura, caixa.height / altura);
            setEncaixe({
                largura,
                altura,
                escala,
                x: (caixa.width - largura * escala) / 2,
                y: (caixa.height - altura * escala) / 2,
            });
        };
        medir();
        window.addEventListener('resize', medir);
        return () => window.removeEventListener('resize', medir);
    }, []);

    return (
        <div ref={caixaRef} className="apr-partida-caixa">
            {encaixe && (
                <iframe
                    className="apr-partida-quadro"
                    title="Partida de demonstração"
                    src="/apresentacao/partida"
                    style={{
                        width: encaixe.largura,
                        height: encaixe.altura,
                        transform: `translate(${encaixe.x}px, ${encaixe.y}px) scale(${encaixe.escala})`,
                    }}
                />
            )}
        </div>
    );
}

export default function Apresentacao({ inicio = 'capa' }) {
    // capa → voo → mesa → saida → fluxo
    const [estagio, setEstagio] = useState(inicio);
    const cartaRef = useRef(null);
    const vooRef = useRef(null);
    const inicioVooRef = useRef(null);

    // Posição final da carta que voou: centrada e grande o bastante para
    // cobrir a tela inteira.
    const transformCobrindo = () => {
        const escala = Math.max(window.innerWidth / 110, window.innerHeight / 154) * 1.12;
        return `translate(${window.innerWidth / 2 - 55}px, ${window.innerHeight / 2 - 77}px) rotate(720deg) scale(${escala})`;
    };

    const jogarCarta = useCallback(() => {
        const origem = cartaRef.current?.getBoundingClientRect();
        if (!origem) return;
        inicioVooRef.current = `translate(${origem.left + origem.width / 2 - 55}px, ${origem.top + origem.height / 2 - 77}px) rotate(0deg) scale(${origem.width / 110})`;
        setEstagio('voo');
    }, []);

    useLayoutEffect(() => {
        if (estagio !== 'voo' || !vooRef.current) return;
        vooRef.current.style.transform = inicioVooRef.current;
        const animacao = vooRef.current.animate(
            [{ transform: inicioVooRef.current }, { transform: transformCobrindo() }],
            { duration: VOO_MS, easing: 'cubic-bezier(.55, 0, .85, .45)', fill: 'forwards' },
        );
        animacao.onfinish = () => {
            animacao.commitStyles?.();
            animacao.cancel();
            setEstagio('mesa');
        };
        return () => animacao.cancel();
    }, [estagio]);

    // O transform da carta que voou é só do ref (o React não gerencia esse
    // style): fora do voo ela fica cobrindo a tela, mesmo pulando com Esc.
    useLayoutEffect(() => {
        if (estagio === 'capa' || estagio === 'voo') return;
        const ajustar = () => { if (vooRef.current) vooRef.current.style.transform = transformCobrindo(); };
        ajustar();
        window.addEventListener('resize', ajustar);
        return () => window.removeEventListener('resize', ajustar);
    }, [estagio]);

    // A partida (no iframe) avisa quando acabou ou quando apertaram Esc lá dentro.
    const mesaNaTela = estagio === 'mesa' || estagio === 'saida';
    useEffect(() => {
        if (!mesaNaTela) return;
        const receber = (ev) => {
            if (ev.origin !== window.location.origin) return;
            if (ev.data?.tipo === MENSAGEM_FIM) setEstagio((atual) => (atual === 'mesa' ? 'saida' : atual));
            if (ev.data?.tipo === MENSAGEM_PULAR) setEstagio('fluxo');
        };
        window.addEventListener('message', receber);
        return () => window.removeEventListener('message', receber);
    }, [mesaNaTela]);

    useEffect(() => {
        if (estagio !== 'saida') return;
        const timer = setTimeout(() => setEstagio('fluxo'), SAIDA_MS);
        return () => clearTimeout(timer);
    }, [estagio]);

    useEffect(() => {
        const teclar = (ev) => {
            if (ev.key === 'Escape' && estagio !== 'fluxo') {
                setEstagio('fluxo');
                return;
            }
            if (estagio === 'capa' && !['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(ev.key)) {
                ev.preventDefault();
                jogarCarta();
            }
        };
        window.addEventListener('keydown', teclar);
        return () => window.removeEventListener('keydown', teclar);
    }, [estagio, jogarCarta]);

    const fluxograma = (
        <iframe
            className="apr-fluxo"
            title="Fluxograma: como a IA trabalha no projeto"
            srcDoc={fluxogramaHtml}
            onLoad={(e) => e.currentTarget.contentWindow?.focus()}
        />
    );

    if (inicio === 'fluxo') return <div className="apr-raiz apr-so-fluxo">{fluxograma}</div>;

    return (
        <div className="apr-raiz" onClick={estagio === 'capa' ? jogarCarta : undefined}>
            {(estagio === 'capa' || estagio === 'voo') && <Capa cartaRef={cartaRef} jogada={estagio === 'voo'} />}
            {estagio !== 'capa' && (
                <div ref={vooRef} className="apr-voo">
                    <Carta virada />
                </div>
            )}
            {estagio !== 'capa' && estagio !== 'voo' && (
                <div className="apr-miolo">
                    {estagio === 'fluxo' ? (
                        <div className="apr-entrando">{fluxograma}</div>
                    ) : (
                        <div className={estagio === 'saida' ? 'apr-saindo' : 'apr-cena'}>
                            <PartidaNaMoldura />
                        </div>
                    )}
                </div>
            )}
            {mesaNaTela && (
                <div className="apr-ritmo">
                    bots: {ATRASO_BOT_MS_PADRAO} ms ÷ {DIVISOR_RITMO} = {ATRASO_BOT_MS} ms
                </div>
            )}
        </div>
    );
}
