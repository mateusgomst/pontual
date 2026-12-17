# Como contribuir

Obrigado pelo interesse no Pontual! Issues e pull requests são bem-vindos.

## Antes de abrir um PR

1. Para mudança grande (regra de cálculo nova, tela nova), abra uma issue antes para alinhar a ideia.
2. Faça um fork, crie uma branch a partir de `main` e mantenha o PR focado em uma coisa só.
3. Rode localmente:

   ```bash
   npm install
   npm start      # http://localhost:4200
   npm test       # Vitest
   npm run build
   ```

## Convenções

- **Regras de cálculo** ficam em `src/app/core/domain/` como funções puras e sempre com teste. Os
  números devem continuar batendo com os casos de `calculator.spec.ts`; qualquer mudança de regra
  precisa ser explicada no PR e no README.
- **Dados** ficam só no `localStorage`. Não adicione backend, telemetria nem chamadas de rede.
  Mudança no formato salvo precisa manter os dados já gravados funcionando.
- **Interface:** siga os tokens e componentes de `DESIGN.md` e `src/styles.css`. Nenhum estado
  depende só de cor: saldo e alertas sempre têm ícone ou texto. Confira teclado, foco visível,
  celular (390px) e desktop, nos temas claro e escuro.
- **Texto** da interface em português do Brasil.
- **Commits** no formato [Conventional Commits](https://www.conventionalcommits.org/pt-br/)
  (`feat:`, `fix:`, `docs:`…).

## Reportando bugs

Abra uma issue com os passos para reproduzir, o resultado esperado e o obtido. Se o bug é de
cálculo, inclua os horários batidos e a jornada configurada.
