# Testes automatizados e cobertura

## Execução

Requisito: Node.js 26 ou superior.

```sh
npm ci
npm test
```

O comando usa o test runner integrado do Node.js. O workflow `.github/workflows/testes.yml` executa os mesmos testes em pushes para `main` e em pull requests destinados a `main`.

## Cobertura medida

Na execução local, os 10 testes passaram e a cobertura dos arquivos JavaScript incluídos na medição foi:

- Linhas: 100%
- Funções: 100%
- Ramificações: 100%

O escopo inclui `app.js`, `main.js` e `stock.js`. O HTML e o CSS não entram no cálculo; portanto, os percentuais representam os módulos JavaScript, não o repositório inteiro.

## Casos cobertos

- Estado inicial, métricas e criação independente do estoque.
- Recebimentos e distribuições com valores decimais.
- Quantidades inválidas, item inexistente, tipo inválido e saldo insuficiente.
- Busca sem diferenciar maiúsculas/minúsculas ou acentos.
- Fluxo de interface para receber, distribuir, pesquisar, navegar e encerrar a demonstração.
- Inicialização da aplicação pelo ponto de entrada do navegador.


