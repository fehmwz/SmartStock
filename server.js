
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY || 'smartstock_chave_2026';

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'smartstock',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ status: 'ok', database: 'connected' });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: 'Erro ao conectar ao banco de dados'
        });
    }
});

function verificarChave(req, res, next) {
    const chave = req.headers['x-api-key'];

    if (chave !== API_KEY) {
        return res.status(401).json({ erro: 'Chave de API inválida.' });
    }

    next();
}

app.use('/api', verificarChave);

// Listar produtos e buscar
app.get('/api/produtos', async (req, res) => {
    try {
        const busca = req.query.busca || '';

        const [produtos] = await pool.query(
            `SELECT * FROM produtos
             WHERE nome LIKE ? OR categoria LIKE ?
             ORDER BY nome`,
            [`%${busca}%`, `%${busca}%`]
        );

        res.json(produtos);
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// Cadastrar produto
app.post('/api/produtos', async (req, res) => {
    try {
        const { nome, categoria, quantidade, estoque_minimo, preco } = req.body;

        if (!nome) {
            return res.status(400).json({ erro: 'Nome obrigatório.' });
        }

        const [resultado] = await pool.query(
            `INSERT INTO produtos
            (nome, categoria, quantidade, estoque_minimo, preco)
            VALUES (?, ?, ?, ?, ?)`,
            [
                nome,
                categoria || null,
                quantidade || 0,
                estoque_minimo || 10,
                preco || 0
            ]
        );

        res.status(201).json({
            mensagem: 'Produto cadastrado.',
            id: resultado.insertId
        });
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// Atualizar produto
app.put('/api/produtos/:id', async (req, res) => {
    try {
        const { nome, categoria, quantidade, estoque_minimo, preco } = req.body;

        await pool.query(
            `UPDATE produtos
             SET nome = ?, categoria = ?, quantidade = ?,
                 estoque_minimo = ?, preco = ?
             WHERE id = ?`,
            [nome, categoria, quantidade, estoque_minimo, preco, req.params.id]
        );

        res.json({ mensagem: 'Produto atualizado.' });
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// Produtos com estoque baixo
app.get('/api/estoque/baixo', async (req, res) => {
    try {
        const [produtos] = await pool.query(
            `SELECT * FROM produtos
             WHERE quantidade <= estoque_minimo
             ORDER BY quantidade ASC`
        );

        res.json(produtos);
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// Registrar movimentação
app.post('/api/movimentacoes', async (req, res) => {
    const connection = await pool.getConnection();

    try {
        const { produto_id, tipo, quantidade, responsavel_nome, observacao } = req.body;

        if (!produto_id || !tipo || !quantidade || quantidade <= 0) {
            return res.status(400).json({ erro: 'Dados inválidos.' });
        }

        if (!['entrada', 'saida'].includes(tipo)) {
            return res.status(400).json({ erro: 'Tipo inválido.' });
        }

        await connection.beginTransaction();

        const [produtos] = await connection.query(
            'SELECT * FROM produtos WHERE id = ? FOR UPDATE',
            [produto_id]
        );

        if (produtos.length === 0) {
            await connection.rollback();
            return res.status(404).json({ erro: 'Produto não encontrado.' });
        }

        const produto = produtos[0];

        if (tipo === 'saida' && produto.quantidade < quantidade) {
            await connection.rollback();
            return res.status(400).json({ erro: 'Estoque insuficiente.' });
        }

        const novaQuantidade = tipo === 'entrada'
            ? produto.quantidade + Number(quantidade)
            : produto.quantidade - Number(quantidade);

        await connection.query(
            'UPDATE produtos SET quantidade = ? WHERE id = ?',
            [novaQuantidade, produto_id]
        );

        await connection.query(
            `INSERT INTO movimentacoes
            (produto_id, tipo, quantidade, responsavel_nome, observacao)
            VALUES (?, ?, ?, ?, ?)`,
            [produto_id, tipo, quantidade, responsavel_nome || null, observacao || null]
        );

        await connection.commit();

        res.json({
            mensagem: 'Movimentação registrada.',
            quantidade_atual: novaQuantidade
        });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ erro: error.message });
    } finally {
        connection.release();
    }
});

// Histórico de movimentações
app.get('/api/movimentacoes', async (req, res) => {
    try {
        const [movimentacoes] = await pool.query(
            `SELECT m.*, p.nome AS produto_nome
             FROM movimentacoes m
             JOIN produtos p ON p.id = m.produto_id
             ORDER BY m.criado_em DESC`
        );

        res.json(movimentacoes);
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// Resumo para relatórios
app.get('/api/relatorios/resumo', async (req, res) => {
    try {
        const dias = Math.max(1, Math.min(365, Number(req.query.dias) || 30));

        const [estoque] = await pool.query(
            `SELECT
                COUNT(*) AS total_produtos,
                COALESCE(SUM(quantidade), 0) AS total_itens,
                COALESCE(SUM(quantidade * preco), 0) AS valor_total,
                SUM(CASE WHEN quantidade <= estoque_minimo THEN 1 ELSE 0 END) AS estoque_baixo
             FROM produtos`
        );

        const [movimentacoes] = await pool.query(
            `SELECT tipo, COUNT(*) AS quantidade_movimentacoes,
                    COALESCE(SUM(quantidade), 0) AS total_quantidade
             FROM movimentacoes
             WHERE criado_em >= DATE_SUB(NOW(), INTERVAL ? DAY)
             GROUP BY tipo`,
            [dias]
        );

        res.json({
            estoque: estoque[0],
            movimentacoes,
            periodo_dias: dias
        });
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// Registrar alerta
app.post('/api/alertas', async (req, res) => {
    try {
        const { mensagem, itens } = req.body;

        if (!mensagem) {
            return res.status(400).json({ erro: 'Mensagem obrigatória.' });
        }

        await pool.query(
            'INSERT INTO alertas (mensagem, itens) VALUES (?, ?)',
            [mensagem, JSON.stringify(itens || [])]
        );

        res.status(201).json({ mensagem: 'Alerta registrado.' });
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// Salvar histórico de chat
app.post('/api/chat/historico', async (req, res) => {
    try {
        const { sessao, usuario, pergunta, resposta } = req.body;

        await pool.query(
            `INSERT INTO historico_chat
            (sessao, usuario, pergunta, resposta)
            VALUES (?, ?, ?, ?)`,
            [sessao || null, usuario || null, pergunta, resposta]
        );

        res.status(201).json({ mensagem: 'Histórico salvo.' });
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// Página inicial
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Tratamento de rotas inexistentes
app.use((req, res) => {
    res.status(404).json({ erro: 'Rota não encontrada.' });
});

app.listen(PORT, () => {
    console.log(`SmartStock rodando na porta ${PORT}`);
});
