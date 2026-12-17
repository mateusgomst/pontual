# Design

Ferramenta de uso diário (modo Operate). Direção: o padrão da categoria, executado com precisão.
A régua de acabamento é a UI de produto do Linear e da Vercel.

## Referências

| Referência | O que pegamos | O que deixamos |
| --- | --- | --- |
| Vercel | Canvas quase branco, tinta `#171717`, hairlines `#ebebeb`, contraste alto, números tabulares | Gradiente mesh, Geist (usamos Inter), mono como enfeite |
| Linear | Um acento lavanda só para ação primária, foco e seleção; tracking negativo nos títulos; densidade com respiro | Canvas quase preto como padrão (aqui o escuro é opção) |

## Tokens

Definidos em `src/styles.css` como variáveis CSS e expostos ao Tailwind v4 via `@theme inline`
(`bg-surface`, `text-mute`, `border-hairline`, `text-pos`, …). O tema escuro troca só as variáveis
(`[data-theme='dark']`), aplicado pelo `ThemeService` (sistema, claro ou escuro).

- **Superfícies:** `canvas` (fundo), `surface` (painel), `surface-2` (hover, faixa de grupo).
- **Texto:** `ink` (principal), `body` (secundário), `mute` (metadado).
- **Acento:** `accent` para o botão primário, o switch, o foco e o dia de hoje. Nada decorativo.
- **Estado:** `pos`, `neg` e `warn`. **Nunca sozinhos:** o saldo usa sempre ícone (▲ ▼ =) e sinal
  (`+`, `−`, `±`) pelo componente `app-balance`; o dia incompleto usa ícone de alerta e texto.
- **Raio:** 8px em controle, 12px em painel. **Tipo:** Inter Variable, `tabular-nums` em todo número.

## Componentes

Classes em `@layer components`: `.panel`, `.btn` (`-primary`, `-ghost`, `-danger`, `-icon`, `-lg`),
`.field`, `.label`, `.seg` (controle segmentado com `aria-pressed`). Ícones são traçados do Lucide
em `shared/icon.ts`. Diálogo de confirmação via Angular CDK Dialog.

## Assinatura

A **régua do dia** (`features/day/day-ruler.ts`): linha do tempo com os períodos em barra sólida, o
trecho até a saída prevista tracejado, a faixa de tolerância hachurada e o marcador "agora".
