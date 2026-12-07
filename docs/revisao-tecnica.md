# Auto-revisão técnica do MVP

## Escopo

Revisão do protótipo `prototipo-controle-doacoes.html`, realizada antes da integração na branch principal. O MVP é uma demonstração estática; as conclusões abaixo deixam explícito o que já funciona e o que ainda precisa ser feito para uso real.

## Arquitetura

A aplicação está concentrada em um único HTML com estilos, marcação, estado e regras de negócio. Essa escolha facilita abrir o protótipo sem instalar dependências, mas mistura responsabilidades e dificulta testar regras isoladamente. O estado do estoque existe apenas no objeto JavaScript em memória e é reiniciado ao recarregar a página.

**Próximo passo:** separar dados e regras de movimentação da camada de interface; quando houver backend, persistir movimentações e saldo no servidor com transações e controles de acesso.

## Refatoração e legibilidade

O JavaScript usa funções nomeadas para navegação, seleção, renderização e modo da movimentação, mas ainda consulta elementos do DOM diretamente em vários pontos e contém um manipulador de submissão extenso. Os dados iniciais também estão duplicados entre métricas, tabela, aviso e estado JavaScript, o que pode gerar divergências.

**Próximo passo:** centralizar os dados de itens/lotes em uma fonte de estado e derivar tabela, métricas e alertas dela; extrair validação e atualização de saldo para funções menores.

## Validações e consistência

A tela impede quantidades não positivas e distribuições maiores que o saldo, o que cobre o fluxo demonstrado. Entretanto, entrada/saída atualiza apenas o saldo; não cria lotes, não associa validade à movimentação e não recalcula alertas de vencimento. A busca compara texto sem normalizar acentos, então a busca por “feijão” não corresponde à chave “feijao”.

**Próximo passo:** definir regras para lotes e validade e normalizar texto de busca (Unicode/diacríticos); incluir testes automatizados quando a lógica for extraída do DOM.

## Segurança

A interface apresentava “Sessão autorizada” e “Acesso autorizado”, mas não há autenticação ou autorização no protótipo. Todas as regras executam no cliente e podem ser alteradas pelo usuário; não existe armazenamento persistente ou proteção de dados.

**Ajuste realizado nesta revisão:** substituir os rótulos que sugeriam uma sessão protegida por “Modo demonstração”. O botão de saída foi renomeado para “Encerrar demonstração”.

**Antes de qualquer uso com dados reais:** implementar autenticação e autorização no servidor, validar saldo e movimentações no backend, definir trilha de auditoria e política de privacidade, e evitar dados pessoais no armazenamento local do navegador.

## Resumo para decisão

O MVP atende como demonstração navegável de interface e fluxo básico de saldo. Ainda não está pronto para operar um estoque real: persistência, controle de acesso, consistência de lotes e testes das regras são pendências explícitas.

