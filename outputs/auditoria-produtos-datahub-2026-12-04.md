# Auditoria integral de produtos e vínculos empresariais — EAP

Data da auditoria: 04/12/2026  
Fonte: EAP DataHub / Nomus e estado importado do EAP  
Escopo: 100% dos produtos cadastrados no EAP

## Resultado executivo

| Indicador | Resultado |
|---|---:|
| Produtos do EAP analisados | 4.201 |
| Registros lidos no DataHub | 4.718 |
| Produtos ativos em ambos | 3.990 |
| Produtos inativos preservados para histórico | 211 |
| Produtos ativos do DataHub ausentes no EAP | 0 |
| Produtos sem divergência empresarial detectada antes da correção | 4.176 |
| Inconsistências empresariais confirmadas | 25 |
| Inconsistências empresariais corrigidas | 25 |
| Associações empresariais sem divergência conhecida após a correção | 4.201 |
| Atualizações do cadastro mestre aplicadas | 229 |
| Novos roteiros ativos incorporados | 4 |
| Recursos importados agora inativos | 14 |
| Roteiros importados agora inativos | 103 |

## Causa principal

O EAP preservava o valor `companyId` já existente quando um produto do DataHub coincidia pelo código com um produto legado. Assim, o cadastro local podia prevalecer sobre a associação oficial importada. O P400-8 era um desses casos. A regra foi invertida: o vínculo auditado do DataHub agora prevalece, e registros Nomus com códigos iguais continuam separados pelo identificador oficial para não perder rastreabilidade.

A associação empresarial foi determinada primeiro pelo centro de custo do roteiro padrão ou operacional ativo. Na ausência de um roteiro conclusivo, foi usado o único grupo empresarial operacional habilitado no cadastro do produto. O array `empresasSetoresEstoque` não foi tratado como “empresa proprietária”, pois ele representa habilitação e estoque em várias empresas.

## Produtos corrigidos

| Código | Descrição | Alteração | Evidência |
|---|---|---|---|
| P400-8 | DRIVER POLIIMIDA EAP P400 8 OHMS | VRA Audio → Estranho Audio Parts | cadastro legado sobrepunha a importação oficial |
| 0802036 | TAMPA DRIVER P400 | FAM Audio → Estranho Audio Parts | cadastro legado sobrepunha a importação oficial |
| 1902017 | KIT PARAFUSOS DRIVER - P400, P400ND e P400L | FAM Audio → Estranho Audio Parts | cadastro legado sobrepunha a importação oficial |
| RPL220-8 GARANTIA | REPARO POLIIMIDA EAP RPL220 8 OHMS - GARANTIA | Estranho Audio Parts → FAM Audio | roteiro 3731 (Padrão 11/26.) |
| P450-8-AE | DRIVER POLIIMIDA EAP P450 8 OHMS AE | VRA Audio → Estranho Audio Parts | roteiro 3184 (Padrão 08/25) |
| RPL220-8 | REPARO POLIIMIDA EAP RPL220 8 OHMS | Estranho Audio Parts → FAM Audio | roteiro 3621 (Padrão reparo fabricado) |
| 1602035 | MEMBRANA RPL COLADA | Estranho Audio Parts → FAM Audio | roteiro 3447 (Padrão 04/26.2) |
| 3603079 | FRAME 220 TI | Estranho Audio Parts → FAM Audio | roteiro 2637 (Padrão retrabalho) |
| MO-PIN-TY400L-0.02 | MO PINTURA - P400L - T-YOKE - 0.02 - INATIVO | VRA Audio → Estranho Audio Parts | vínculo empresarial exclusivo |
| MO-PIN-AS400L-0.02 | MO PINTURA - P400L- ARRUELA SUPERIOR 86MM - 0.02 | FAM Audio → Estranho Audio Parts | vínculo empresarial exclusivo |
| 1602032 | MEMBRANA FABRICADA COM ANEL DE ALUMINIO | Estranho Audio Parts → FAM Audio | roteiro 3362 (Padrão 04/26) |
| 1802031 | FRAME COM BORNE DE PRESSAO - TERMINAL | Estranho Audio Parts → FAM Audio | roteiro 3426 (Padrão 04/26 ) |
| M6S | MICROFONE EAP M6S | Estranho Audio Parts → FAM Audio | roteiro 3243 (Padrão 11/25) |
| 3215002 | BOBINA 44.4MM - 0,05X0,25 - 16 OHMS | Estranho Audio Parts → FAM Audio | roteiro 3597 (Padrão Revisão - 02/09) |
| 2703129 | PLACA DE SOLDAGEM - RPL220 | Estranho Audio Parts → FAM Audio | roteiro 2919 (Padrão) |
| 1502069 | REPARO POLIIMIDA PARA  NEODIMIO  8 OHMS FABRICADO | Estranho Audio Parts → FAM Audio | roteiro 3373 (Padrão - 03/26) |
| PIN-AS400L-0.03 | P400L -  ARRUELA SUPERIOR 86MM - 0.03 (mão-de-obra e insumos aplicados) - INATIVO | VRA Audio → Estranho Audio Parts | vínculo empresarial exclusivo |
| MO-PIN-AS400-0.03 | MO PINTURA - P400FE - ARRUELA SUPERIOR 108MM  - 0.03 - INATIVO | VRA Audio → Estranho Audio Parts | vínculo empresarial exclusivo |
| MO-PIN-AS400L-0.03 | MO PINTURA - P400L- ARRUELA SUPERIOR 86MM - 0.03 - INATIVO | VRA Audio → Estranho Audio Parts | vínculo empresarial exclusivo |
| MO-PIN-AS400ND-0.03 | MO PINTURA - P400ND- ARRUELA SUPERIOR 85MM - 0.03 - INATIVO | VRA Audio → Estranho Audio Parts | vínculo empresarial exclusivo |
| 1102092 | P450 - T-YOKE 108MM - 0.02 (mão-de-obra e insumos aplicados) | FAM Audio → Estranho Audio Parts | vínculo empresarial exclusivo |
| RPL220-ND GARANTIA | REPARO POLIIMIDA PARA NEODIMIO 8 OHMS GARANTIA | Estranho Audio Parts → FAM Audio | roteiro 3730 (Padrão 11/26) |
| RPL220-ND | REPARO POLIIMIDA EAP RPL220  PARA NEODIMIO 8 OHMS | Estranho Audio Parts → FAM Audio | roteiro 3729 (Padrão 11/26) |
| 1502030 | REPARO POLIIMIDA 8 OHMS FABRICADO | Estranho Audio Parts → FAM Audio | roteiro 3672 (Padrão 10/26) |
| RPL220-16 | REPARO POLIIMIDA EAP RPL220 16 OHMS | Estranho Audio Parts → FAM Audio | roteiro 3594 (Padrão - 04/26) |

## Outras correções de consistência

- 211 produtos agora inativos foram retirados das análises ativas, sem exclusão do histórico.
- 103 roteiros e 14 recursos inativos foram retirados dos cálculos.
- 25 registros que haviam sido marcados inativos por uma fotografia anterior foram reavaliados com o estado atual e podem voltar às análises quando ativos.
- 10 códigos e 103 descrições divergentes foram sincronizados com o cadastro mestre.
- 11 vínculos de roteiro padrão foram atualizados.
- Quatro roteiros novos de produtos ativos foram incorporados: 3742, 3743, 3744 e 3745.
- Operações legadas sem roteiro oficial deixaram de participar dos cálculos; seus registros históricos foram preservados.

## Duplicidades

Foram encontrados cinco grupos de códigos repetidos. Quatro já estão controlados pelo filtro de status, pois somente um registro permanece ativo. O código **3903158** possui dois registros ativos e descrições distintas no DataHub:

- sourceId 4424 — DISCO DE AÇO (200X0,05) 64MM DIAMETRO
- sourceId 4914 — DISCO DE PROTEÇÃO AÇO 64 mm

Eles foram preservados separadamente para evitar perda de dados. A unificação exige decisão no cadastro mestre do Nomus.

## Limitações e pendências

- 1.175 produtos estão habilitados em mais de uma empresa e não possuem evidência única de empresa proprietária em um roteiro conclusivo. A auditoria verificou todos eles, mas não realizou reclassificação automática sem evidência oficial.
- O DataHub não publica um campo único “empresa proprietária do produto”. Para eliminar essa ambiguidade de forma definitiva, recomenda-se criar esse atributo no Nomus/DataHub.
- O recurso `roteiros_produto` está recebendo registros novos, mas a releitura completa de edições existentes está atrasada desde 13/11/2026 e exclusões não são conferidas. Os quatro roteiros novos são atuais; alterações antigas precisam de nova releitura do DataHub para garantia absoluta.

## Garantias implementadas no EAP

- A origem auditada passa a prevalecer sobre cadastros legados.
- Produtos Nomus com o mesmo código não são mais fundidos automaticamente.
- Produto, produção, roteiro padrão e operações usam o mesmo identificador interno após a importação.
- Registros inativos permanecem rastreáveis, mas não entram nos estudos de capacidade.
- A importação é idempotente e foi validada em teste automatizado.

