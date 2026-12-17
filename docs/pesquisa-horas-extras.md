# Pesquisa: horas extras, banco de horas e jornada

Base da página **O que diz a lei** (`/lei`). Pesquisa feita em **17/12/2026**, só em fontes
oficiais. Cada afirmação da página aponta para um dispositivo listado aqui. Quando a lei mudar,
atualize este arquivo, a página e a constante `RESEARCHED_AT` em
`src/app/features/law/law-page.ts`.

Não é consultoria jurídica. Convenção ou acordo coletivo da categoria pode trazer regras próprias.

## Fontes

| Sigla | Fonte | URL |
| --- | --- | --- |
| CF | Constituição Federal (compilada) | https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm |
| EC 141 | Emenda Constitucional nº 141, de 16/10/2026 (DOU 16/10/2026, edição extra) | https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc141.htm |
| CLT | Decreto-Lei nº 5.452/1943 (compilado) | https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm |
| TST | Livro de Súmulas, OJs e PNs (PDF de 26/09/2025) | https://www.tst.jus.br/livro-de-sumulas-ojs-e-pns |
| P671 | Portaria MTP nº 671/2021 (compilada) | https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/legislacao/portarias-1/portarias-vigentes-3/portarias-consolidadas |
| Senado | Senado Notícias, 14/10/2026: "Senado aprova fim da escala 6x1" | https://www12.senado.leg.br/noticias/materias/2026/10/14/senado-aprova-fim-da-escala-6x1-1 |

Como foi conferido: Planalto e Senado lidos pela página; o livro do TST e a Portaria 671 baixados
em PDF e lidos no texto extraído. Os links responderam 200 em 17/12/2026.

## 1. Jornada normal

- **CF art. 7º, XIII** (redação da EC 141/2026): "duração do trabalho normal não superior a 8 (oito)
  horas diárias e 40 (quarenta) horas semanais, facultada a compensação de horários e a redução da
  jornada, mediante acordo ou convenção coletiva de trabalho". Antes: 44 horas semanais.
- **CF art. 7º, XV** (EC 141/2026): "repouso semanal remunerado de 2 (dois) dias, um dos quais
  preferencialmente aos domingos". Vale 2 meses após a publicação (EC 141, art. 10, I).
- **CLT art. 58, caput:** jornada normal de até 8 horas diárias.
- **CLT art. 58, § 1º** (Lei 10.243/2001): não se descontam nem se contam como hora extra as
  variações de horário no registro de ponto de até **5 minutos por marcação**, com limite de
  **10 minutos por dia**.
- **CLT art. 58, § 2º** (Lei 13.467/2017): o deslocamento de casa até o posto de trabalho não conta
  como jornada, nem com transporte fornecido pelo empregador.
- **TST Súmula 366:** cancelada pela Res. 225/2025 "por perda de eficácia a partir de 11.11.2017,
  pela Lei 13.467/2017". A regra dos 5/10 minutos segue no art. 58, § 1º.

## 2. Redução para 42h e 40h (EC 141/2026)

- **Promulgação e publicação:** 16/10/2026 (EC 141; rodapé do Planalto cita o DOU de 16/10/2026,
  edição extra). Aprovada no Senado em 14/10/2026, 75 votos a 1 (Senado).
- **Art. 6º, I:** "2 (dois) meses após a publicação desta Emenda Constitucional, a duração do
  trabalho normal não excederá a 42 (quarenta e duas) horas semanais". Pela contagem, a partir de
  16/12/2026.
- **Art. 6º, II:** "1 (um) ano após o decurso do prazo de que trata o inciso I", não excederá
  40 horas semanais. Pela contagem, a partir de 16/12/2027.
- **Art. 2º:** sem "qualquer redução salarial nominal, proporcional ou de qualquer outra espécie";
  vale também para pisos salariais (parágrafo único).
- **Art. 3º:** 2 meses após a publicação, perdem efeito as cláusulas de convenção ou acordo
  coletivo incompatíveis com a emenda.
- **Art. 4º:** quem já tem jornada de 40 horas semanais ou menos não tem redução proporcional.
- **Art. 7º:** durante a fase de 42h, convenção ou acordo coletivo pode ampliar a jornada diária
  para distribuir as 42h, respeitado o repouso de 2 dias (inciso XV).
- **Art. 8º (exceção):** as regras de duração do trabalho e de controle da jornada não se aplicam
  ao empregado "portador de diploma de nível superior" com remuneração mensal "igual ou superior a
  duas vezes e meia o limite máximo dos benefícios do Regime Geral de Previdência Social", salvo
  liberalidade do empregador ou previsão em acordo ou convenção coletiva. Não se aplica a
  empregados públicos (§ 1º).
- **Art. 5º:** lei complementar pode criar medidas transitórias para MEI, ME e EPP.
- A emenda **não** fala em hora extra nem em banco de horas; trata de compensação no inciso XIII e
  no § 2º do art. 7º da CF (regime compensatório por convenção coletiva que garanta, na média,
  2 dias de repouso por semana no mês).

## 3. Horas extras

- **CF art. 7º, XVI:** hora extra paga com no mínimo **50%** a mais que a hora normal.
- **CLT art. 59, caput** (Lei 13.467/2017): no máximo **2 horas extras por dia**, por acordo
  individual, convenção ou acordo coletivo.
- **CLT art. 59, § 1º:** adicional de pelo menos 50%.
- **CLT art. 61:** em necessidade imperiosa (força maior, serviço inadiável), a jornada pode passar
  do limite independentemente de acordo (§ 1º). Serviço inadiável: adicional de pelo menos 25% e
  teto de 12 horas no dia (§ 2º; a CF, art. 7º, XVI, garante 50%). Força maior: hora não inferior
  à normal (§ 2º).
- **TST Súmula 376, I:** o limite de 2 horas diárias "não exime o empregador de pagar todas as
  horas trabalhadas". **II:** hora extra habitual integra o cálculo de outras verbas.
- **TST Súmula 172** (reafirmada no IRR 256, 2025): horas extras habituais entram no cálculo do
  descanso semanal remunerado (DSR).
- **TST Súmula 264** (reafirmada no IRR 280, 2025): a hora extra é calculada sobre a hora normal
  com todas as parcelas salariais, mais o adicional.
- **TST Súmula 291:** se o empregador suprime horas extras habituais prestadas por pelo menos
  1 ano, deve indenizar 1 mês das horas suprimidas para cada ano (ou fração ≥ 6 meses) de horas
  extras, pela média dos últimos 12 meses.
- **TST Súmula 118:** intervalos não previstos em lei, dados pelo empregador e acrescidos ao fim
  da jornada, são tempo à disposição e pagos como extra.

## 4. Banco de horas e compensação

- **CLT art. 59, § 2º:** por acordo ou convenção **coletiva**, o excesso de um dia pode ser
  compensado em outro sem adicional, em até **1 ano**, sem passar de 10 horas por dia.
- **CLT art. 59, § 5º** (Lei 13.467/2017): banco de horas por **acordo individual escrito**, com
  compensação em até **6 meses**.
- **CLT art. 59, § 6º** (Lei 13.467/2017): compensação por acordo individual **tácito ou escrito**,
  desde que **no mesmo mês**.
- **CLT art. 59, § 3º:** na rescisão sem compensação integral, as horas não compensadas são pagas
  como extra, pelo valor da remuneração na data da rescisão.
- **CLT art. 59-B** (Lei 13.467/2017): descumprir as exigências legais do acordo de compensação,
  inclusive o tácito, não obriga a pagar de novo as horas se a jornada semanal máxima não foi
  ultrapassada; é devido só o adicional. **Parágrafo único:** horas extras habituais não
  descaracterizam o acordo de compensação nem o banco de horas.
- **CLT art. 59-A:** escala 12x36 por acordo individual escrito, convenção ou acordo coletivo.
- **TST Súmula 85** (livro de 26/09/2025, redação da Res. 209/2016): I a IV tratam da compensação
  (acordo individual escrito vale salvo norma coletiva em contrário; descumprimento formal gera só
  o adicional; IV diz que horas extras habituais descaracterizam o acordo). **V:** a súmula não se
  aplica ao banco de horas, "que somente pode ser instituído por negociação coletiva". **VI:**
  compensação em atividade insalubre exige licença prévia (CLT art. 60).
  - **Atenção:** os itens IV e V são anteriores à Lei 13.467/2017, que incluiu o art. 59, § 5º
    (banco por acordo individual escrito) e o art. 59-B, parágrafo único (horas extras habituais
    não descaracterizam o acordo). Na página, a regra legal vem primeiro e a súmula aparece com
    essa ressalva.

## 5. Descansos e limites

- **CLT art. 66:** mínimo de **11 horas** consecutivas entre duas jornadas.
- **TST Súmula 110:** em revezamento, horas trabalhadas com prejuízo das 11 horas entre jornadas,
  em seguida ao repouso semanal, são pagas como extras.
- **CLT art. 67:** descanso semanal de 24 horas consecutivas, de preferência no domingo (a CF, com
  a EC 141, passa a garantir 2 dias).
- **CLT art. 71, caput:** acima de 6 horas contínuas, intervalo de **1 a 2 horas**. **§ 1º:** de
  4 a 6 horas, intervalo de 15 minutos. **§ 4º** (Lei 13.467/2017): intervalo não concedido, ou
  concedido em parte, gera pagamento **indenizatório só do tempo suprimido**, com 50%.
- **TST Súmula 437:** cancelada pela Res. 225/2025 por perda de eficácia a partir de 11/11/2017
  (previa pagamento do intervalo inteiro).
- **CLT art. 73:** trabalho noturno (22h às 5h) tem adicional de pelo menos **20%** e a hora
  noturna conta como **52min30s**.

## 6. Quem fica fora do controle de jornada

- **CLT art. 62, I:** atividade externa incompatível com horário fixo (anotado na CTPS).
- **CLT art. 62, II e parágrafo único:** gerentes com cargo de gestão, desde que o salário do cargo
  com a gratificação seja pelo menos 40% maior que o salário efetivo.
- **CLT art. 62, III** (Lei 14.442/2022): teletrabalho **por produção ou tarefa**. Teletrabalho
  por jornada continua com controle.
- **EC 141, art. 8º:** ver seção 2 (diploma de nível superior e remuneração ≥ 2,5× o teto do RGPS).

## 7. Registro de ponto

- **CLT art. 74, § 2º** (Lei 13.874/2019): registro de entrada e saída obrigatório em
  estabelecimentos com **mais de 20 trabalhadores**, manual, mecânico ou eletrônico.
- **CLT art. 74, § 4º** (Lei 13.874/2019): permitido o **registro de ponto por exceção**, por acordo
  individual escrito, convenção ou acordo coletivo.
- **TST Súmula 338** (texto de 2005, antes da Lei 13.874/2019, que subiu o corte de 10 para 20):
  não apresentar os controles de ponto sem justificativa gera presunção relativa de veracidade da
  jornada alegada (I); cartões com horários uniformes ("britânicos") são inválidos como prova (III).
- **P671 art. 74:** o sistema eletrônico deve registrar fielmente as marcações. É proibido:
  restringir horário de marcação (I), marcar automaticamente pelo horário contratual (II), exigir
  autorização prévia para marcar hora extra (III) e permitir alterar o que o empregado registrou (IV).
- **P671 art. 75:** tipos de sistema: REP-C (relógio certificado), REP-A (alternativo, autorizado
  por acordo ou convenção coletiva) e REP-P (programa com registro no INPI).
- **P671 arts. 79 e 80:** REP-C e REP-P emitem o "Comprovante de Registro de Ponto do Trabalhador";
  no formato eletrônico, o empregado acessa após cada marcação e pode extrair os das últimas
  48 horas.
- **P671 art. 84, parágrafo único:** o trabalhador deve ter acesso ao espelho de ponto pelo menos
  mensalmente.

## 8. O Pontual diante da lei

- **Tolerância:** o Pontual usa ±10 min sobre o **total do dia** (regra herdada da calcponto). A
  CLT fala em 5 min **por marcação**, até 10 min no dia. O app é uma aproximação para planejar.
- **Banco de horas:** o Pontual soma o saldo de todos os dias fechados e não zera. Na lei, o prazo
  de compensação depende do acordo: mesmo mês (tácito), 6 meses (individual escrito) ou 1 ano
  (coletivo).
- **Jornada:** o padrão do app já é 42h (a partir de 16/12/2026). Para 40h, crie uma vigência em
  Configurações a partir de 16/12/2027, ou antes, se a empresa adiantar.
- **Ponto oficial:** o Pontual não substitui o registro do empregador (CLT art. 74; P671). É uma
  calculadora pessoal.
