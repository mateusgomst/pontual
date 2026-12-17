# Calculadora de Ponto

Calcula a hora de saída e o saldo do dia com as mesmas regras da calculadora que o time já usa, e
guarda o **histórico de cada dia** para conferir horas trabalhadas e banco de horas. Tudo fica no
`localStorage` do navegador; não há servidor nem conta.

## Stack

Angular 22 (standalone, zoneless, signals), Tailwind CSS v4, Angular CDK e Vitest.

## Regras de cálculo

- **Jornada diária** = carga semanal ÷ dias úteis (44h em 5 dias = 8h48; 42h = 8h24; 40h = 8h).
- **Vigências:** cada regra vale a partir de uma data. Mudar a carga não altera os dias anteriores.
- **Tolerância** (padrão ±10 min): total dentro da faixa conta como a jornada exata.
- **Saída prevista:** entrada do período aberto + (jornada − tolerância − já trabalhado).
  **Ganhar minutos** soma o ganho (padrão +21) para sair com saldo positivo.
- **Banco de horas:** soma o saldo dos dias fechados. Dia sem batida ou com período aberto fica de
  fora. Folga, feriado, férias e atestado têm jornada zero.
- Saída menor que a entrada conta como turno que cruza a meia-noite.
- Diferença deliberada da calcponto: no modo Entrada/Saída, "ganhar minutos" com a saída informada
  **adianta** a entrada calculada (lá ela atrasava e gerava saldo negativo).

As regras estão em `src/app/core/domain/calculator.ts`, com testes em `calculator.spec.ts`.

## Estrutura

- `src/app/core/domain/`: modelos, tempo e cálculo (TypeScript puro).
- `src/app/core/storage/`: store em `localStorage` (chave `calcponto:v1`), validação e backup.
- `src/app/features/`: telas Hoje (`day`), Histórico (`history`), Calculadora (`calculator`) e
  Configurações (`settings`).
- `src/app/shared/`: ícones, saldo e formatação de datas.

## Comandos

```bash
npm install
npm start          # http://localhost:4200
npm test           # Vitest
npm run build      # gera dist/calculadora-ponto/browser
```

## Dados

- JSON ilegível no `localStorage` não derruba o app: a cópia é guardada em `calcponto:corrupt:<ts>`
  e um aviso aparece no topo.
- Exportar e importar JSON fica em Configurações. Importar valida o arquivo antes de substituir.
- Os dados ficam em texto claro no navegador. Em máquina compartilhada, use "Apagar todos os dados".
