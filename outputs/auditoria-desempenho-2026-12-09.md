# Auditoria técnica de desempenho — EAP

Data: 09/12/2026  
Escopo: aplicação web/PWA, Worker, Cloudflare D1, renderização dos módulos pesados e Gêmeo Digital 3D.

## Base analisada

- 4.201 produtos
- 1.407 roteiros
- 4.219 operações
- 133 recursos
- 92 operadores
- Estado serializado representativo: 3,74 MB

## Gargalos encontrados e corrigidos

1. Consultas repetitivas percorriam coleções completas de produtos, roteiros, operações, recursos e operadores durante a mesma renderização.
   - Correção: índices em memória e cache derivado com duração limitada ao ciclo de renderização.

2. O Gêmeo Digital mantinha um ciclo permanente de animação, inclusive quando a câmera e a cena estavam paradas.
   - Correção: renderização sob demanda, ativada por movimentação, transições de câmera, interações e eventos de visibilidade.

3. Os canvases decorativos continuavam processando em frequência alta e DPR elevado, inclusive em hardware modesto e aba oculta.
   - Correção: perfil adaptativo de dispositivo, limite de FPS, DPR reduzido e pausa quando a página não está visível.

4. Requisições autenticadas carregavam e analisavam o estado do D1 mais de uma vez.
   - Correção: o estado autenticado agora é carregado uma vez e reutilizado durante a requisição.

5. A projeção segura dos chamados clonava todo o estado por serialização JSON.
   - Correção: cópia estrutural seletiva, preservando a filtragem por permissão sem duplicar todo o grafo de dados.

6. A sincronização mantinha uma cópia profunda completa do estado em memória.
   - Correção: snapshot serializado para rollback, materializado somente quando necessário.

7. Recursos estáticos versionados não possuíam uma estratégia de cache imutável.
   - Correção: cache longo apenas para URLs com versão; HTML, manifesto e service worker permanecem revalidáveis para receber atualizações.

8. Cards extensos eram renderizados mesmo fora da área visível.
   - Correção: `content-visibility: auto` com tamanho intrínseco nos componentes pesados compatíveis.

9. A restauração de backup podia registrar novamente eventos globais da interface.
   - Correção: proteção contra múltiplos vínculos do shell.

## Medições reproduzíveis

O script `scripts/benchmark-performance.mjs` compara os dois gargalos algorítmicos principais com a base real importada.

- Busca de operações por roteiro: de aproximadamente 63–140 ms para 0,14–0,27 ms por rodada, ganho observado entre 450x e 530x no microbenchmark.
- Projeção de chamados: a clonagem integral de aproximadamente 30–57 ms foi eliminada; a projeção seletiva ficou abaixo de 0,01 ms no microbenchmark.

Esses números medem rotinas isoladas e não representam, por si só, a velocidade total de cada tela.

## Validação funcional e visual

- Operações: 566 ms no teste local.
- Árvores produtivas: 469 ms.
- Capacidade produtiva: 512 ms.
- Planejamento e demanda: 571 ms.
- Simulador de cenários: 355 ms.
- Operadores: 338 ms.
- Gêmeo Digital 3D: 631 ms, canvas carregado.
- Console durante a navegação validada: sem erros ou avisos.

Os tempos são medições locais de navegação após autenticação e servem como referência de regressão, não como SLA de produção.

## Testes executados

- Verificação sintática de `src/app.js` e `worker/index.js`.
- Build completo do Worker/PWA.
- Importação Nomus idempotente.
- Política de roteiros: 456 roteiros válidos; P400-8 preservado com o roteiro padrão e 8 operações.
- Validação do artefato, manifesto, migração e release PWA.
- Verificação de whitespace do diff.
- Navegação autenticada pelos módulos pesados e Gêmeo Digital.

## Limitações e próximos passos não bloqueantes

- O bootstrap completo ainda transporta um estado representativo de 3,74 MB. A próxima evolução estrutural seria separar consultas por módulo e paginação no backend. Isso exige migração arquitetural e testes de compatibilidade, por isso não foi aplicado nesta otimização pontual.
- O bundle do Worker inclui a base de importação inicial; esse conteúdo é executado no servidor e não equivale ao tamanho baixado pelo navegador.
- A imagem cinematográfica do login é um ativo visual relativamente grande. Uma futura recompressão deve ser validada visualmente antes de substituir o arquivo para não degradar a identidade aprovada.

## Conclusão

As correções preservam funcionalidades, dados, permissões, identidade visual e o mesmo endereço do sistema. Os principais desperdícios de CPU, memória, renderização contínua e leituras duplicadas foram removidos, e os módulos críticos passaram pela rodada final de validação sem erros de console.
