# Publicação do EAP

Ao concluir cada alteração solicitada no sistema, siga este fluxo automaticamente, salvo orientação diferente do usuário.

1. Confira o estado do Git e o diff. Separe apenas os arquivos ou trechos da tarefa. Preserve alterações alheias e não inclua credenciais, bases locais ou artefatos temporários.
2. Para alterações de código ou configuração, execute os testes pertinentes e `node scripts/vercel-build.mjs`. Corrija falhas antes de publicar. Para documentação, confira o conteúdo e o diff.
3. Crie um commit descritivo e envie à branch `main` de `guilhermeeapaudio/eap-gestao-capacidade-produtiva` no GitHub. Confira a URL do remoto (aqui, `github`) e o SHA enviado. Não use push forçado.
4. O push na main dispara a publicação automática do projeto `eap-gestao-capacidade-produtiva` na equipe EAP - Planejamento da Vercel. Confirme o commit em produção, confira https://eap-gestao-capacidade-produtiva.vercel.app e teste a funcionalidade alterada. Evite disparar uma segunda publicação do mesmo commit.
5. A API em `api/relay.js` encaminha chamadas ao servidor externo. Alterações nesse servidor exigem validação separada. O deploy da Vercel sozinho não atualiza o Worker nem o banco.
6. Informe o commit e o resultado da publicação. Se houver conflito, falha ou impedimento de acesso, sinalize com precisão a etapa pendente e não declare a atualização publicada sem verificação.
