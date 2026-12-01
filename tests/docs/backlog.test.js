// O docs/backlog.md segue o formato da skill `backlog`?
//
// A skill (.claude/skills/backlog/SKILL.md) é instrução para o agente, e o
// agente pode não carregá-la. Este teste confere o resultado, venha a edição
// de quem vier: item com até 4 linhas, prioridade marcada fora de "Testes a
// fazer" e caminhos citados que existem.
//
// Só confere a forma. Se o item tem evidência, se já foi resolvido ou se é
// vizinho de outro continua sendo trabalho da skill e da revisão.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const linhas = readFileSync(path.join(RAIZ, 'docs', 'backlog.md'), 'utf-8').split(/\r?\n/);

const MAX_LINHAS = 4;
const PRIORIDADE = /^- (?:\[[ x]\] )?(?:🔴|🟡|🟢)/u;
const TESTE_A_FAZER = /^- \[[ x]\] \*\*/;
const CAMINHO = /`((?:[\w@.-]+\/)*[\w@.-]+\.(?:jsx?|md|py|json|ya?ml|sh|css|csv|html|txt)|(?:[\w@.-]+\/)+)`/g;

// Item: linha que começa com "- " na coluna 0, mais as linhas recuadas logo
// abaixo. Cada item guarda a seção de nível 2 em que está.
const itens = [];
let secao = '';
let atual = null;
linhas.forEach((linha, i) => {
    if (/^## /.test(linha)) secao = linha.slice(3).trim();
    if (/^#/.test(linha)) { atual = null; return; }
    if (/^- /.test(linha)) {
        atual = { secao, numero: i + 1, linhas: [linha] };
        itens.push(atual);
    } else if (atual && /^\s+\S/.test(linha)) {
        atual.linhas.push(linha);
    } else {
        atual = null;
    }
});
const nome = (item) => `linha ${item.numero}: ${item.linhas[0].slice(0, 60)}`;

// Arquivos e pastas do repositório, incluindo os não commitados.
const arquivos = execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { cwd: RAIZ, encoding: 'utf-8' },
).split('\0').filter((arquivo) => arquivo && existsSync(path.join(RAIZ, arquivo)));
const pastas = new Set(arquivos.flatMap((arquivo) => {
    const partes = arquivo.split('/').slice(0, -1);
    return partes.map((_, i) => `${partes.slice(0, i + 1).join('/')}/`);
}));
const caminhosReais = [...arquivos, ...pastas];
// O caminho pode ser completo ou só o final (`Partida.jsx`, `lab/simulador.js`).
const existe = (caminho) => caminhosReais.some((a) => a === caminho || a.endsWith(`/${caminho}`));

test('docs/backlog.md segue o formato da skill backlog', async (t) => {
    await t.test('achou itens nas duas partes', () => {
        assert.ok(itens.filter((item) => item.secao === 'Testes a fazer').length > 0);
        assert.ok(itens.filter((item) => item.secao !== 'Testes a fazer').length > 10);
    });

    await t.test(`item com até ${MAX_LINHAS} linhas`, () => {
        const longos = itens.filter((item) => item.linhas.length > MAX_LINHAS)
            .map((item) => `${nome(item)} (${item.linhas.length} linhas)`);
        assert.deepEqual(longos, []);
    });

    await t.test('"Testes a fazer": caixa e nome em negrito, sem prioridade', () => {
        const fora = itens.filter((item) => item.secao === 'Testes a fazer')
            .filter((item) => !TESTE_A_FAZER.test(item.linhas[0]) || PRIORIDADE.test(item.linhas[0]))
            .map(nome);
        assert.deepEqual(fora, []);
    });

    await t.test('demais itens começam com 🔴, 🟡 ou 🟢', () => {
        const semPrioridade = itens.filter((item) => item.secao !== 'Testes a fazer')
            .filter((item) => !PRIORIDADE.test(item.linhas[0]))
            .map(nome);
        assert.deepEqual(semPrioridade, []);
    });

    // Item que fala do que só existe noutra branch (ex.: o arcade, na
    // StashedFronts) diz o nome da branch e fica fora desta conferência.
    await t.test('caminhos citados existem', () => {
        const inexistentes = itens
            .filter((item) => !/StashedFronts/.test(item.linhas.join(' ')))
            .flatMap((item) => [...item.linhas.join(' ').matchAll(CAMINHO)]
                .map((m) => m[1])
                .filter((caminho) => !existe(caminho))
                .map((caminho) => `${nome(item)} → ${caminho}`));
        assert.deepEqual(inexistentes, []);
    });
});
