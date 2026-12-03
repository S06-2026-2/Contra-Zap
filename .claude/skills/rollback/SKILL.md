---
name: rollback
description: Desfazer em produção (Railway) o último deploy do Contra ZAP — publica de novo a versão anterior pelo workflow rollback.yml e abre o PR de revert na main para a mudança não voltar no próximo deploy. Use quando pedirem rollback, "voltar a versão", "desfazer o deploy" ou quando o que acabou de ir ao ar quebrou. Não use para desfazer commit que ainda não foi deployado (aí é só um revert comum).
---

# Rollback da produção

Funcionamento dos workflows e das tags: "Deploy" e "Rollback" em
`docs/projeto/infra.md`. Resumo:

| Tag | Aponta para |
|---|---|
| `ultimo-deploy` | o que está no ar |
| `deploy-anterior` | o que estava no ar antes do último deploy (alvo padrão) |
| `rollback-de` / `rollback-para` | intervalo desfeito; enquanto existirem, o `deploy.yml` fica travado até a `main` ter revert de cada merge do intervalo |

Rollback mexe em produção: confirme com a pessoa antes do passo 2, a menos que
o pedido já diga o que voltar.

## 1. Ver o que está no ar

```bash
git fetch origin --tags --force
git log -1 --oneline ultimo-deploy
git log -1 --oneline deploy-anterior
git log --first-parent --oneline deploy-anterior..ultimo-deploy   # o que será desfeito
git tag -l 'rollback-*'                                          # rollback em aberto?
gh run list --workflow deploy.yml --limit 3                      # deploy rodando?
```

- Sem `deploy-anterior` (só existe depois do primeiro deploy com o workflow
  novo): pergunte o commit e passe como `alvo`.
- Deploy rodando: o rollback espera na fila (mesmo grupo de concorrência).
  Avise; se o deploy em curso é justamente o que deve ser desfeito, deixe
  terminar e então rode o rollback.
- Mostre à pessoa os commits do intervalo e confirme.

## 2. Publicar a versão anterior

```bash
gh workflow run rollback.yml                    # volta para deploy-anterior
gh workflow run rollback.yml -f alvo=<sha|tag>  # ou para um commit escolhido
gh run list --workflow rollback.yml --limit 1 --json databaseId,status,url
gh run watch <id> --exit-status                 # em segundo plano; ~1 min
```

Falhou? Leia `gh run view <id> --log-failed`; os gotchas do Railway estão na
skill `devops`. Não repita às cegas.

## 3. Abrir o PR de revert

Sem ele o deploy fica travado (ou, forçado, publica de novo o que foi
desfeito). Parta da `main` atualizada, numa branch:

```bash
git switch -c revert/<assunto> origin/main
git rev-list --first-parent rollback-para..rollback-de   # do mais novo pro mais velho
git revert -m 1 --no-edit <merge>   # merge de PR
git revert --no-edit <commit>       # commit direto na main
```

- **Não edite a mensagem** a ponto de perder "This reverts commit <sha>": é
  por ela que o `deploy.yml` destrava. Se for mergear com squash, confira que
  essa linha ficou na mensagem final.
- Conflito: pare e mostre à pessoa; não resolva escolhendo um lado sem ok.
- A doc mudada pelo PR original volta junto no revert. Confira se outro merge
  posterior não dependia dela.
- `git push -u origin HEAD` e `gh pr create` com o motivo do rollback e o link
  do run.

## 4. Depois do merge do revert

O CI roda na `main`; verde, o `deploy.yml` vê os reverts, publica e apaga
`rollback-de`/`rollback-para`. Confira em `gh run list --workflow deploy.yml`.
Diga à pessoa o que voltou e o que ficou travado, se ficou.

Só rode `gh workflow run deploy.yml -f forcar=true` (ignora a trava) se a
pessoa pedir: publica a `main` como está, com o que foi desfeito.
