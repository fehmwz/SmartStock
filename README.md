
# SmartStock

Sistema inteligente de gerenciamento de estoque desenvolvido para facilitar o controle de produtos, movimentações e acompanhamento dos níveis de estoque.

## Sobre o projeto

O SmartStock foi desenvolvido com o objetivo de organizar e otimizar o gerenciamento de estoques, permitindo o acompanhamento dos produtos, registro de entradas e saídas, consulta de informações e identificação de produtos que precisam de reposição.

## Funcionalidades

- Cadastro e consulta de produtos.
- Controle de quantidades em estoque.
- Registro de entradas e saídas.
- Histórico de movimentações.
- Identificação de produtos com estoque baixo.
- Relatórios resumidos.
- Integração com automações do n8n.
- Banco de dados MySQL.

## Tecnologias utilizadas

- HTML5
- CSS3
- JavaScript
- Node.js
- Express
- MySQL
- n8n

## Estrutura do projeto

```text
SmartStock/
├── package.json
├── database.sql
├── server.js
├── smartstock-workflow.json
└── public/
    └── index.html
```

## Banco de dados

O banco de dados utilizado é o MySQL.

O arquivo `database.sql` contém os comandos necessários para criação do banco, das tabelas e dos registros iniciais.

## Execução do projeto

1. Instalar o Node.js.
2. Instalar as dependências com `npm install`.
3. Configurar o banco de dados MySQL.
4. Iniciar o servidor com `npm start`.
5. Acessar o sistema pelo navegador.

## Automação

O projeto possui um workflow para integração com o n8n, permitindo a conexão com endpoints do sistema para consultas e registros de movimentações.

## Status

<text>Projeto em desenvolvimento.</text>
