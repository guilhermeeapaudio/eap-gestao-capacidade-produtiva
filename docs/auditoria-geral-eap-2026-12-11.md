# Auditoria geral do EAP — 11/12/2026

## Escopo executado

Auditoria técnica, visual, cadastral, operacional, de segurança, integração, desempenho e experiência de uso do EAP — Capacidade Produtiva. A validação cobriu as 19 visualizações implementadas, os oito temas disponíveis, os estados consolidados do DataHub/Nomus e as regras do Worker/D1.

## Correções aplicadas

1. Corrigida a expectativa obsoleta do teste do recurso GLR-02. A suíte agora valida a descrição oficial consolidada `Router glue dispenser (capa)` e o estado `Consolidada do Nomus`.
2. Corrigidos os contadores de confiança de dados. Produtos elegíveis e operações válidas agora são derivados do estado operacional recalculado, depois das políticas de exclusão e elegibilidade, e não de um resumo histórico anterior.
3. Corrigido o contador informativo da tela de Produtos e Semiacabados pelo mesmo critério operacional atual.
4. Corrigido o painel técnico de coerência em Configurações para exibir as operações válidas atuais depois de todas as políticas de escopo, em vez do número histórico anterior às exclusões.
5. Padronizado o atalho do Atlas Quantum para `Quantidades pendentes`, coerente com a referência única de Quantidade Planejada.
6. Criada uma auditoria automática permanente de integridade estrutural, referencial, operacional, de segurança, sincronização, navegação e descrição de recursos.
7. A auditoria permanente foi incluída na suíte principal de testes do projeto.

## Evidências automatizadas

- 4.201 produtos analisados.
- 1.407 roteiros preservados e auditados.
- 2.035 operações preservadas após as políticas de escopo.
- 69 produtos acabados ou semiacabados elegíveis no estado consolidado de teste.
- 69 roteiros produtivos efetivamente válidos e 310 operações válidas associadas nesse mesmo estado.
- 80 recursos oficiais ativos, todos com descrição consolidada.
- 92 operadores ativos e vinculados a ES, VRA ou FAM.
- Zero identificadores duplicados nas oito coleções estruturais.
- Zero recursos ativos com prefixo CN/EC, nome apenas numérico ou `MONTADOR DO REPARO 03`.
- Zero descrições oficiais pendentes.
- Zero telas declaradas sem renderizador.
- Proteções confirmadas: mesma origem, sessão, permissões por ação, controle otimista de versão e bloqueio de ciclo de vida não autorizado.
- A sincronização periódica não executa recarregamento de página; recargas permanecem somente no logout e na expiração de sessão.
- Contraste mínimo automatizado de 4,5:1 aprovado nas 15 combinações de tema/modo testadas pela suíte de tokens.
- Benchmark do motor: consulta indexada de roteiros cerca de 414 vezes mais rápida e projeção indexada de chamados históricos cerca de 19 mil vezes mais rápida no conjunto de referência desta execução.

## Inspeção visual e funcional

Foram percorridas as telas principais Painel Executivo, Estrutura Produtiva, Empresas, Produtos e Semiacabados, Recursos, Operadores, Produção e Roteiros, Planejamento e Capacidade, Simulações, Gêmeo Digital, Desempenho e Relatórios e Central de Procedimentos. Também foram abertas as telas complementares Operações, Matriz de Habilidades, Planejamento e Demanda, Estudos, Simulador, Relatórios e Configurações/Histórico.

Em todas elas foram verificados: título e contexto, renderização, estouro horizontal global, imagens, identificadores duplicados, valores inválidos (`undefined`, `NaN`, objetos serializados), acesso às abas consolidadas e legibilidade dos temas. Não foram encontrados erros bloqueadores, páginas inexistentes, imagens quebradas ou estouro horizontal da aplicação.

## Classificação final

- Críticos: nenhum pendente.
- Altos: nenhum pendente.
- Médios: divergência de contadores operacionais corrigida; teste obsoleto corrigido.
- Baixos: nomenclatura do atalho de quantidade planejada padronizada.
- Riscos residuais: registros históricos inválidos continuam preservados no banco por decisão de rastreabilidade, mas as políticas e consultas impedem sua participação em capacidade, planejamento, simulação e indicadores.

## Critério de aprovação

O sistema está aprovado quando a compilação, a suíte integral, a auditoria estrutural, o teste de contraste, a política de roteiros e a validação do artefato final concluírem sem falhas, seguidos da publicação no Site existente e da verificação dos logs do Worker.
