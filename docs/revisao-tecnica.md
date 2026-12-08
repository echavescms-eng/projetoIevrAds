# Auto-revisão técnica do MVP

## Escopo

O MVP é uma demonstração estática para registrar recebimentos e distribuições e consultar o estoque. Esta revisão avalia a estrutura, as regras no navegador e os limites para uso real.

## Arquitetura

Separei a lógica de estoque em `stock.js`, as interações da interface em `app.js` e o ponto de entrada do navegador em `main.js`. Isso permite testar as regras sem depender do DOM e verificar os fluxos da interface em testes de integração. O estado continua apenas em memória e é reiniciado quando a página recarrega.

Para uso real, ainda é necessário persistir movimentações e saldos no servidor, com transações e controles de acesso.

## Refatoração e legibilidade

As operações de recebimento e distribuição passam por `applyMovement`, que valida os dados e atualiza os lotes. Os nomes podem ser digitados; a comparação ignora maiúsculas e acentos para alertar sobre produtos já cadastrados. Métricas, busca e avisos de validade são derivados do estado em memória. A validade é comparada à data local: vencido, vencendo hoje ou nos próximos 30 dias. Os dados iniciais continuam fictícios e são reiniciados ao recarregar a página.

## Testes e consistência

Adicionei testes unitários para estado inicial, entradas, saídas, saldo insuficiente, quantidade inválida, busca sem acentos e métricas. Testes de integração com JSDOM exercitam o formulário, a navegação, as mensagens e a busca na tabela. `npm test` mede `app.js`, `main.js` e `stock.js` e impõe limites mínimos de cobertura. A cobertura não inclui o HTML nem o CSS.

## Segurança

A interface não implementa autenticação ou autorização. Os dados são fictícios, e as validações executadas no cliente não protegem operações reais. A interface foi identificada como modo de demonstração para não sugerir a existência de uma sessão autenticada.

Antes de usar dados reais, é preciso implementar autenticação e autorização no servidor, validar saldo e movimentações no backend, definir trilha de auditoria e política de privacidade, e evitar dados pessoais no armazenamento local do navegador.

## Resumo

O MVP funciona como demonstração navegável e agora tem testes automatizados e CI para a lógica JavaScript coberta. Ainda não está pronto para operar um estoque real: faltam persistência, controles de acesso e regras completas de lotes e validade.


