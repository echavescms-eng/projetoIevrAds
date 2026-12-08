# Controle de Doações — Vida Renovada

Protótipo web responsivo para demonstrar o registro de recebimentos e distribuições e a consulta de estoque de um centro comunitário.

## Funcionalidades demonstradas

- Resumo de itens e lotes de exemplo.
- Registro de recebimentos e distribuições com validação de quantidade e saldo.
- Cadastro de produtos por nome digitado, com aviso para nomes já existentes e recebimentos separados por lote.
- Alertas de validade calculados por lote: vencido, vence hoje e vencimento nos próximos 30 dias.
- Busca de itens no estoque.
- Navegação responsiva por telas.

## Executar

Abra `prototipo-controle-doacoes.html` em um navegador moderno. Não há dependências ou etapa de compilação.

## Testes e cobertura

Requer Node.js 26 ou superior. Execute `npm ci` para instalar as dependências de desenvolvimento e `npm test` para rodar os testes unitários e de integração e medir a cobertura. A medição inclui `app.js`, `main.js` e `stock.js`; o comando falha se a cobertura de linhas ficar abaixo de 90%, de funções abaixo de 90% ou de ramificações abaixo de 80%. O workflow do GitHub Actions executa a mesma verificação em cada pull request para `main`. Consulte os resultados e o escopo em [docs/testes-automatizados.md](docs/testes-automatizados.md).

## Limites do protótipo

Os dados são fictícios e mantidos somente em memória no navegador. Recarregar a página restaura os valores de exemplo. A interface não possui autenticação, persistência, API ou armazenamento seguro; não use dados pessoais ou informações reais de doadores e beneficiários. As validações no navegador servem à demonstração e não substituem validação no servidor.

## Revisão técnica

A auto-revisão da arquitetura, legibilidade, refatoração e segurança está em [docs/revisao-tecnica.md](docs/revisao-tecnica.md).



