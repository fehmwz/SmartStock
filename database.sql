CREATE DATABASE IF NOT EXISTS smartstock;
USE smartstock;

-- Tabela da empresa
CREATE TABLE empresa (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    cnpj VARCHAR(20),
    email VARCHAR(150),
    telefone VARCHAR(20)
);

-- Tabela de usuários
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    cargo VARCHAR(100),
    senha_hash VARCHAR(255)
);

-- Tabela de produtos
CREATE TABLE produtos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    categoria VARCHAR(100),
    quantidade INT NOT NULL DEFAULT 0,
    estoque_minimo INT NOT NULL DEFAULT 10,
    preco DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP
);

-- Tabela de movimentações
CREATE TABLE movimentacoes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    produto_id INT NOT NULL,
    tipo ENUM('entrada','saida') NOT NULL,
    quantidade INT NOT NULL,
    responsavel_nome VARCHAR(150),
    observacao TEXT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (produto_id) REFERENCES produtos(id)
);

-- Tabela de alertas
CREATE TABLE alertas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mensagem TEXT NOT NULL,
    itens JSON,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de histórico do chat
CREATE TABLE historico_chat (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sessao VARCHAR(100),
    usuario TEXT,
    pergunta TEXT NOT NULL,
    resposta TEXT NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Cadastro inicial da empresa
INSERT INTO empresa (nome, cnpj, email, telefone)
VALUES ('SmartStock', NULL, NULL, NULL);

-- Cadastro inicial de produtos
INSERT INTO produtos (nome, categoria, quantidade, estoque_minimo, preco)
SELECT 'Notebook Dell Inspiron', 'Computadores', 5, 2, 3500.00
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE nome = 'Notebook Dell Inspiron');

INSERT INTO produtos (nome, categoria, quantidade, estoque_minimo, preco)
SELECT 'Mouse Logitech M170', 'Periféricos', 15, 5, 59.90
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE nome = 'Mouse Logitech M170');

INSERT INTO produtos (nome, categoria, quantidade, estoque_minimo, preco)
SELECT 'Teclado Mecânico RGB', 'Periféricos', 8, 3, 199.90
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE nome = 'Teclado Mecânico RGB');

INSERT INTO produtos (nome, categoria, quantidade, estoque_minimo, preco)
SELECT 'Monitor LG 24', 'Monitores', 4, 2, 899.90
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE nome = 'Monitor LG 24');

INSERT INTO produtos (nome, categoria, quantidade, estoque_minimo, preco)
SELECT 'Headset HyperX', 'Áudio', 10, 3, 249.90
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE nome = 'Headset HyperX');

INSERT INTO produtos (nome, categoria, quantidade, estoque_minimo, preco)
SELECT 'Webcam Full HD', 'Acessórios', 6, 2, 159.90
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE nome = 'Webcam Full HD');

INSERT INTO produtos (nome, categoria, quantidade, estoque_minimo, preco)
SELECT 'SSD 480GB', 'Armazenamento', 7, 3, 279.90
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE nome = 'SSD 480GB');

INSERT INTO produtos (nome, categoria, quantidade, estoque_minimo, preco)
SELECT 'Cabo HDMI 2m', 'Cabos', 20, 5, 29.90
WHERE NOT EXISTS (SELECT 1 FROM produtos WHERE nome = 'Cabo HDMI 2m');
