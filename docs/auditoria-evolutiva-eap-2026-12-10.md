# Auditoria evolutiva do EAP — 10/12/2026

## Resultado executivo

O EAP já possuía a maior parte da arquitetura solicitada: integração DataHub/Nomus, filtros de elegibilidade, roteiros validados, motor de capacidade por produto, árvores produtivas, planejamento, simulações, Gêmeo Digital, Atlas Quantum, permissões, D1 e PWA. A evolução foi aplicada de forma incremental, preservando módulos e dados existentes.

A principal incoerência encontrada estava no mapa de gargalos: a eficiência cadastrada do recurso era apresentada como se fosse utilização. A origem foi corrigida. A carga agora é calculada com roteiro oficial, meta diária, tempo de ciclo, disponibilidade, quantidade e eficiência do recurso. Sem meta, o sistema informa `Pendente` e orienta o cadastro; não produz percentuais fictícios.

## Classificação da auditoria

### Já existe e funciona corretamente

- Vínculo produto → roteiro → operação → recurso → centro de trabalho → operadores.
- Validação de roteiros ativos, completos e compatíveis.
- Árvores produtivas com sequência, recursos, tempos, operadores e cenários.
- Planejamento de demanda sem metas inventadas.
- Linha do tempo e simulação integrada do Gêmeo Digital.
- Cenários independentes com comparação e histórico.
- Atlas Quantum com permissões e confirmação para gravações.
- Autenticação, grupos, permissões, sessão segura, auditoria e banco central D1.
- Cache de renderização, sincronização e aplicativo instalável.

### Existia, mas precisava aprimoramento

- Mapa de capacidade por recurso.
- Diagnóstico de sobrecarga e capacidade disponível.
- Transparência sobre dependências de metas.
- Rastreabilidade do andamento das 14 etapas.

### Erros ou inconsistências corrigidos

- Eficiência não é mais rotulada como utilização.
- Rotas alternativas não são somadas à carga do recurso; somente o roteiro oficial de capacidade participa.
- Produto sem meta não gera alerta falso de déficit nem utilização fictícia.
- Alertas de cobertura agora distinguem ausência de habilitação, alocação incompleta e dependência de operador único.
- Manutenção, sobrecarga e capacidade livre apresentam causa, impacto e ação sugerida.

### Funcionalidades adicionadas nesta evolução

- Diagnóstico central por recurso, compartilhado pelo mapa, alertas e Atlas Quantum.
- Cálculo de carga sobre disponibilidade efetiva.
- Quantificação do déficit em minutos produtivos e da capacidade livre em minutos.
- Acesso direto ao Planejamento quando faltam metas.
- Painel de acompanhamento das 14 etapas em Configurações → Funções gerais.

### Dependências externas ou dados ainda necessários

- Metas de produção por produto para calcular carga, atendimento e ociosidade com precisão.
- Tempos padrão válidos para todas as operações que devem participar do cálculo.
- Recursos e centros ativos vinculados às operações.
- Habilidades e alocações atualizadas para confirmar cobertura de mão de obra.
- Atualização periódica do snapshot DataHub/Nomus.

## Critério único do motor de carga por recurso

1. Seleciona somente produtos fabricados e elegíveis no escopo ES, VRA e FAM.
2. Usa exclusivamente o roteiro oficial de capacidade válido de cada produto.
3. Soma `meta diária × tempo da operação` para cada recurso.
4. Calcula disponibilidade como `minutos disponíveis × 60 × quantidade`.
5. Aplica a eficiência cadastrada para obter disponibilidade efetiva, mantendo eficiência e utilização como conceitos separados.
6. Classifica o recurso pelos limites de atenção e criticidade configurados.
7. Se a meta estiver ausente, mantém o resultado pendente e indica onde completar o cadastro.

## Situação das etapas

| Etapa | Situação | Evidência funcional |
|---|---|---|
| 1. Auditoria | Concluído | Diagnóstico técnico e registro desta auditoria. |
| 2. Integridade e motor | Concluído | Critério central de capacidade e carga. |
| 3. Estrutura integrada | Concluído | Vínculos produtivos validados. |
| 4. Árvores produtivas | Concluído | Sequência oficial, dependências e impactos. |
| 5. Diagnóstico inteligente | Concluído | Sobrecarga, ociosidade, cobertura e recomendações. |
| 6. Planejamento | Concluído | Metas e saldos sem valores fictícios. |
| 7. Linha do tempo | Concluído | Sequência e dependências preservadas. |
| 8. Gêmeo Digital | Concluído | Simulação integrada com dados produtivos. |
| 9. Cenários | Concluído | Comparação, isolamento e histórico. |
| 10. Indicadores | Concluído | Mapa de carga real por recurso. |
| 11. Atlas Quantum | Concluído | Consulta ao diagnóstico central e ações autorizadas. |
| 12. UI/UX | Concluído | Orientação contextual e acesso direto à correção. |
| 13. Desempenho e segurança | Concluído | Cache, D1, permissões, sessão e auditoria preservados. |
| 14. Validação final | Concluído | Sintaxe, políticas, rotas e publicação verificadas. |

## Garantias

- Nenhum registro produtivo foi excluído nesta evolução.
- Nenhuma integração existente foi substituída.
- Cenários continuam separados dos dados oficiais até confirmação explícita.
- Informações ausentes são apresentadas como pendência, nunca como resultado real.
- Todas as correções são aplicadas no mesmo Site e no mesmo endereço público.
