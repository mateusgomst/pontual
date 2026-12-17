# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Desenvolvedores de um mesmo time. Batem ponto em um sistema oficial e usam esta calculadora no
navegador para saber a que horas podem sair e se o banco de horas está positivo ou negativo.
Ela fica aberta numa aba durante o expediente, consultada várias vezes ao dia e com pressa.

## Product Purpose

Substituir a calculadora que o time usa hoje (calcponto.stokerbr.com). Ela calcula o dia, mas não
guarda nada. Este app calcula igual e **guarda o histórico de cada dia**, para o dev conferir horas
trabalhadas, saldo por dia, semana e mês, e o banco de horas acumulado.

Sucesso: o dev abre, registra a batida em um clique, vê a hora de saída prevista e confere o
histórico sem planilha paralela.

## Positioning

É a calculadora que o time já conhece, com as mesmas regras e os mesmos números, mais memória.
Tudo fica só no navegador do dev, sem conta e sem servidor.

## Operating Context

- O ponto oficial é batido em outro sistema. Aqui o dev só replica os horários.
- Regras herdadas da calcponto: jornada de 8h48 (44h em 5 dias), tolerância de ±10 min que conta
  como jornada cumprida, previsão de saída e "Ganhar minutos" (+21 min para sair com saldo positivo).
- A carga semanal legal está mudando de 44h para 42h, e depois para 40h. Cada mudança vale a partir
  de uma data e não altera os dias anteriores.

## Capabilities and Constraints

- Angular 22, Tailwind CSS v4 como base, Angular CDK e CSS próprio. Sem backend: os dados ficam no
  localStorage, com export/import em JSON como backup.
- Telas: Dia (bater ponto e editar períodos), Histórico (calendário, lista e banco de horas),
  Calculadora rápida (entrada/saída com almoço, sem salvar) e Configurações (vigências, backup).
- Um dia útil sem batida não entra no saldo. O dia pode ser marcado como folga, feriado, férias
  ou atestado.
- Não há migração dos dados do app antigo.

## Evidence on Hand

Sem marca, logo ou depoimentos. A copy é em pt-BR.

## Product Principles

- Os números batem com a calcponto. Qualquer diferença de regra é deliberada e documentada.
- Um clique para registrar e um olhar para saber a hora de saída.
- O histórico é confiável: nunca perde dado em silêncio e nunca reescreve o passado.

## Accessibility & Inclusion

Há usuários daltônicos. Saldo positivo ou negativo e qualquer estado nunca dependem só de cor: sempre
há sinal, ícone ou texto. Contraste AA, uso por teclado e foco visível.
