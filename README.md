<h1 align="center">
  <img src="public/favicon.svg" width="88" alt="Logo do Pontual: relógio com os ponteiros formando um visto"><br>
  Pontual
</h1>

<p align="center">
  Calculadora de ponto com histórico. Registre as batidas, veja a hora de saída e acompanhe o
  banco de horas dia a dia. Tudo fica no navegador: sem conta, sem servidor.
</p>

![Tela Hoje: saída prevista, régua do dia e períodos batidos](docs/hoje.png)

<details>
<summary>Mais telas: tema escuro e histórico</summary>

![Tela Hoje no tema escuro](docs/hoje-escuro.png)
![Histórico em calendário com horas e saldo de cada dia](docs/historico.png)

</details>

## O que faz

- **Hoje:** bate o ponto em um clique, prevê a hora de saída e mostra a régua do dia.
- **Histórico:** calendário e lista por semana com horas trabalhadas, saldo de cada dia e banco de
  horas acumulado.
- **Calculadora:** conta rápida pela entrada ou pela saída e pelo tempo de almoço, sem salvar.
- **Configurações:** jornada com vigência por data (44h, 42h, 40h…), backup em JSON e
  aparência: tema, cor de destaque (o logo acompanha), fonte (IBM Plex Sans embutida e mais 20 do Google Fonts), tamanho do texto, cantos, início
  da semana e redução de animações.
- **Integrações > ERP Sysout:** copie o Dashboard do ERP (Ctrl+A, Ctrl+C) e cole no modal. O Pontual lê
  as batidas e os abonos, mostra a prévia do que muda e só grava ao aplicar. O ⓘ do modal tem o passo a passo.
- **O que diz a lei** (`/lei`, link no Histórico e em Configurações): horas extras, banco de horas,
  jornada 44h → 42h → 40h e registro de ponto, com o link de cada regra para a fonte oficial e a data
  da pesquisa. Base em [`docs/pesquisa-horas-extras.md`](docs/pesquisa-horas-extras.md).

## Regras de cálculo

- **Jornada diária** = carga semanal ÷ dias úteis (44h em 5 dias = 8h48; 42h = 8h24; 40h = 8h).
- **Padrão:** 44h por semana (8h48 por dia) até 15/12/2026 e 42h (8h24) a partir de 16/12/2026, de segunda
  a sexta, como cobra o ERP. Ajuste em Configurações.
- **Vigências:** cada regra vale a partir de uma data. Mudar a carga não altera os dias anteriores.
- **Tolerância** (padrão ±10 min): total dentro da faixa conta como a jornada exata.
- **Saída prevista:** entrada do período aberto + (jornada − tolerância − já trabalhado).
  **Ganhar minutos** soma o ganho (padrão +21) para sair com saldo positivo.
- **Banco de horas:** soma o saldo dos dias fechados. Dia sem batida ou com período aberto fica de
  fora. Folga, feriado, férias e atestado têm jornada zero.
- Saída menor que a entrada conta como turno que cruza a meia-noite.
- **Home office** (padrão: ligado, ter e qua): dia útil marcado e sem batida tem jornada zero. Bateu
  ponto, o dia conta como presencial, com jornada normal.
- **Importação do ERP:** a batida do ERP vence a local; batida local que o ERP ainda não mostra fica.
  Abono "Híbrido" vira home office e feriado vira Feriado, só em dia sem batida. Dia vazio no ERP não apaga nada.

As regras estão em `src/app/core/domain/calculator.ts`, com testes em `calculator.spec.ts`.

## Rodando localmente

Requer Node 24.

```bash
npm install
npm start          # http://localhost:4200
npm test           # Vitest
npm run build      # gera dist/pontual/browser (site estático)
```

O build é um site estático: qualquer hospedagem de arquivos serve (GitHub Pages, Netlify, Vercel…).

## Stack

Angular 22 (standalone, zoneless, signals), Tailwind CSS v4, Angular CDK e Vitest.

- `src/app/core/domain/`: modelos, tempo e cálculo (TypeScript puro).
- `src/app/core/storage/`: store em `localStorage` (chave `pontual:v1`), validação e backup.
- `src/app/features/`: telas Hoje (`day`), Histórico (`history`), Calculadora (`calculator`) e
  Configurações (`settings`).
- `src/app/shared/`: ícones, saldo, tema e formatação de datas.

## Dados e privacidade

- Nada sai do navegador. A única requisição externa é o Google Fonts, só ao abrir Configurações
  ou ao escolher uma fonte diferente da Inter. Os dados ficam em texto claro no `localStorage`; em máquina
  compartilhada, use "Apagar todos os dados" em Configurações.
- JSON ilegível no `localStorage` não derruba o app: a cópia é guardada em `pontual:corrupt:<ts>`
  e um aviso aparece no topo.
- Exportar e importar JSON fica em Configurações. Importar valida o arquivo antes de substituir.

## Contribuindo

Issues e pull requests são bem-vindos. Leia o [CONTRIBUTING.md](CONTRIBUTING.md).

## Licença

[MIT](LICENSE)
