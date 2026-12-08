
//---------NOVO CODIGO PARA CONSULTA: API GTIN--------------//
//----------------FOI ADD FATOR QUANTIDADE DO PRODUTO-----------//

require("dotenv").config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const fs = require("fs");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// ==========================================
// CONFIGURAÇÕES INICIAIS
// ==========================================

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const cabecalhos = {
    "User-Agent": "PDV-Supermarket/1.0"
};

// ==========================================
// FUNÇÃO AUXILIAR PARA CONSULTAR APIs
// ==========================================

async function consultarAPI(url) {
    const resposta = await fetch(url, {
        headers: cabecalhos,
        signal: AbortSignal.timeout(8000)
    });

    if (!resposta.ok) {
        return null;
    }

    return await resposta.json();
}

// ==========================================
// ORGANIZA A DESCRIÇÃO DOS PRODUTOS
// ==========================================

function montarDescricao(produto) {
    const nome =
        produto.product_name_pt ||
        produto.product_name ||
        produto.nome_acento ||
        produto.nome ||
        produto.name ||
        produto.description ||
        produto.descricao ||
        "";

    const marca =
        produto.brands ||
        produto.brand ||
        produto.marca ||
        "";

    const quantidade =
        produto.quantity ||
        produto.quantidade ||
        "";

    const descricao = [
        nome,
        marca,
        quantidade
    ]
        .filter(Boolean)
        .filter((valor, indice, lista) =>
            lista.indexOf(valor) === indice
        )
        .join(" - ");

    return descricao;
}

// ==========================================
// AUTENTICAÇÃO OSCBR
// ==========================================

// Guarda o token para evitar autenticações repetidas.
let oscbrToken = null;
let oscbrTokenExpiraEm = 0;

async function obterTokenOSCBR() {

    // Reaproveita o token enquanto ele estiver válido.
    if (
        oscbrToken &&
        Date.now() < oscbrTokenExpiraEm - 60000
    ) {
        return oscbrToken;
    }

    const usuario = process.env.OSCBR_USUARIO;
    const senha = process.env.OSCBR_SENHA;

    if (!usuario || !senha) {
        throw new Error("Credenciais OSCBR não configuradas no .env.");
    }

    console.log("Autenticando na OSCBR...");

    const credenciais = Buffer.from(
        `${usuario}:${senha}`
    ).toString("base64");

    const resposta = await fetch(
        "https://gtin.rscsistemas.com.br/api/v3/oauth/token",
        {
            method: "POST",
            headers: {
                Authorization: `Basic ${credenciais}`,
                Accept: "application/json",
                "Content-Length": "0",
                "User-Agent": "PDV-Supermarket/1.0"
            },
            signal: AbortSignal.timeout(8000)
        }
    );

    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(
            `Falha na autenticação OSCBR. HTTP ${resposta.status}`
        );
    }

    const token = dados.token || dados.access_token;

    if (!token) {
        throw new Error("A OSCBR não retornou um token.");
    }

    oscbrToken = token;

    const validade = Number(dados.expires_in) || 3600;

    oscbrTokenExpiraEm =
        Date.now() + validade * 1000;

    console.log("Autenticação OSCBR realizada!");

    return oscbrToken;
}

// ==========================================
// CONSULTA DE PRODUTOS NA OSCBR
// ==========================================

async function consultarOSCBR(codigo) {

    try {
        const token = await obterTokenOSCBR();

        const resposta = await fetch(
            `https://gtin.rscsistemas.com.br/api/v3/gtin/${codigo}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                    "User-Agent": "PDV-Supermarket/1.0"
                },
                signal: AbortSignal.timeout(8000)
            }
        );

        if (!resposta.ok) {
            console.log(
                `OSCBR não encontrou o produto ou recusou a consulta. HTTP ${resposta.status}`
            );

            return null;
        }

        const dados = await resposta.json();

        // Aceita o produto caso a API retorne
        // diretamente ou dentro de outro objeto.
        const produto =
            dados.product ||
            dados.produto ||
            dados.data ||
            dados;

        const descricao = montarDescricao(produto);

        if (!descricao) {
            console.log("OSCBR retornou dados sem descrição.");
            return null;
        }

        console.log("Produto encontrado na OSCBR!");

        return {
            descricao: descricao,
            fonte: "OSCBR"
        };

    } catch (erro) {
        console.log("OSCBR indisponível:", erro.message);
        return null;
    }
}

// ==========================================
// CONSULTA DE PRODUTOS PELO CÓDIGO DE BARRAS
// ==========================================

app.get("/api/consulta-produto/:codigo", async (req, res) => {

    const codigo = String(req.params.codigo).replace(/\D/g, "");

    if (!codigo) {
        return res.status(400).json({
            encontrado: false,
            mensagem: "Código de barras inválido."
        });
    }

    console.log("Consultando produto:", codigo);

    // ======================================
    // 1. OPEN FOOD FACTS UNIVERSAL
    // ======================================

    try {
        console.log("Consultando Open Food Facts...");

        const dados = await consultarAPI(
            `https://world.openfoodfacts.org/api/v3/product/${codigo}?product_type=all&fields=product_name,product_name_pt,brands,quantity`
        );

        if (dados && dados.product) {

            const descricao = montarDescricao(dados.product);

            if (descricao) {
                console.log("Produto encontrado no Open Food Facts!");

                return res.json({
                    encontrado: true,
                    descricao: descricao,
                    fonte: "Open Food Facts"
                });
            }
        }

    } catch (erro) {
        console.log("Open Food Facts indisponível:", erro.message);
    }

    // ======================================
    // 2. PROD BR
    // Base brasileira de produtos
    // ======================================

    try {
        console.log("Consultando ProdBR...");

        const dados = await consultarAPI(
            `https://prodbr.thenorian.com/api/v1/barcode/${codigo}`
        );

        if (dados) {

            const produto =
                dados.product ||
                dados.produto ||
                dados.data ||
                dados;

            const descricao = montarDescricao(produto);

            if (
                descricao &&
                !dados.detail &&
                !dados.error
            ) {
                console.log("Produto encontrado no ProdBR!");

                return res.json({
                    encontrado: true,
                    descricao: descricao,
                    fonte: "ProdBR"
                });
            }
        }

    } catch (erro) {
        console.log("ProdBR indisponível:", erro.message);
    }

    // ======================================
    // 3. OPEN LIBRARY
    // Consulta de livros pelo ISBN
    // ======================================

    const ehISBN = /^(978|979)\d{10}$/.test(codigo);

    if (ehISBN) {

        try {
            console.log("Consultando Open Library...");

            const dados = await consultarAPI(
                `https://openlibrary.org/isbn/${codigo}.json`
            );

            if (dados && dados.title) {

                const editoras = Array.isArray(dados.publishers)
                    ? dados.publishers.map(editora =>
                        typeof editora === "string"
                            ? editora
                            : editora.name
                    ).filter(Boolean).join(", ")
                    : "";

                const descricao = [
                    dados.title,
                    editoras,
                    dados.number_of_pages
                        ? `${dados.number_of_pages} páginas`
                        : ""
                ]
                    .filter(Boolean)
                    .join(" - ");

                console.log("Livro encontrado na Open Library!");

                return res.json({
                    encontrado: true,
                    descricao: descricao,
                    fonte: "Open Library"
                });
            }

        } catch (erro) {
            console.log("Open Library indisponível:", erro.message);
        }
    }

    // ======================================
    // 4. OSCBR
    // Base de produtos por GTIN
    // ======================================

    console.log("Consultando OSCBR...");

    const resultadoOSCBR = await consultarOSCBR(codigo);

    if (resultadoOSCBR) {

        return res.json({
            encontrado: true,
            descricao: resultadoOSCBR.descricao,
            fonte: resultadoOSCBR.fonte
        });
    }

    // ======================================
    // 5. NENHUMA BASE ENCONTROU O PRODUTO
    // ======================================

    console.log("Produto não encontrado:", codigo);

    return res.json({
        encontrado: false,
        mensagem: "Produto não encontrado nas bases de dados. Cadastre a descrição manualmente."
    });

});

// ==========================================
// ARMAZENAMENTO DOS PRODUTOS
// ==========================================

const pastaDados = path.join(__dirname, "data");
const arquivoProdutos = path.join(pastaDados, "produtos.json");

if (!fs.existsSync(pastaDados)) {
    fs.mkdirSync(pastaDados);
}

if (!fs.existsSync(arquivoProdutos)) {
    fs.writeFileSync(arquivoProdutos, "[]");
}

// ==========================================
// FUNÇÕES DE LEITURA E SALVAMENTO
// ==========================================

function lerProdutos() {

    const conteudo = fs.readFileSync(
        arquivoProdutos,
        "utf8"
    ).trim();

    if (!conteudo) {
        return [];
    }

    const produtos = JSON.parse(conteudo);

    if (!Array.isArray(produtos)) {
        throw new Error(
            "O arquivo de produtos precisa conter uma lista."
        );
    }

    return produtos;
}

function salvarProdutos(produtos) {

    fs.writeFileSync(
        arquivoProdutos,
        JSON.stringify(produtos, null, 2)
    );

}

// ==========================================
// LISTAGEM DOS PRODUTOS
// ==========================================

app.get("/api/produtos", (req, res) => {

    try {
        res.json(lerProdutos());

    } catch (erro) {
        console.error("Erro ao ler produtos:", erro);

        res.status(500).json({
            erro: "Não foi possível carregar os produtos."
        });
    }

});

// ==========================================
// CADASTRO E ATUALIZAÇÃO DE PRODUTOS
// ==========================================

app.post("/api/produtos", (req, res) => {

    const { codigo, descricao, preco, quantidade } = req.body;

    if (!codigo || !descricao || preco === undefined) {
        return res.status(400).json({
            erro: "Preencha todos os campos."
        });
    }

    const codigoLimpo = String(codigo).replace(/\D/g, "");
    const descricaoLimpa = String(descricao).trim();
    const precoNumerico = Number(preco);

    if (
        !codigoLimpo ||
        !descricaoLimpa ||
        !Number.isFinite(precoNumerico) ||
        precoNumerico < 0
    ) {
        return res.status(400).json({
            erro: "Confira o código, a descrição e o preço."
        });
    }

    try {

        const produtos = lerProdutos();

        const produtoExistente = produtos.find(
            produto => produto.codigo === codigoLimpo
        );

        // Se a quantidade não for informada,
        // mantém a quantidade anterior ou começa em zero.
        const quantidadeNumerica =
            quantidade === undefined
                ? (produtoExistente?.quantidade ?? 0)
                : Number(quantidade);

        if (
            !Number.isInteger(quantidadeNumerica) ||
            quantidadeNumerica < 0
        ) {
            return res.status(400).json({
                erro: "A quantidade precisa ser um número inteiro igual ou maior que zero."
            });
        }

        const novoProduto = {
            codigo: codigoLimpo,
            descricao: descricaoLimpa,
            preco: precoNumerico,
            quantidade: quantidadeNumerica
        };

        if (produtoExistente) {

            Object.assign(produtoExistente, novoProduto);

        } else {

            produtos.push(novoProduto);

        }

        salvarProdutos(produtos);

        res.json({
            mensagem: "Produto salvo com sucesso!",
            produto: novoProduto
        });

    } catch (erro) {

        console.error("Erro ao salvar produto:", erro);

        res.status(500).json({
            erro: "Não foi possível salvar o produto."
        });

    }

});

// ==========================================
// FINALIZAÇÃO DE VENDAS E BAIXA NO ESTOQUE
// ==========================================

app.post("/api/vendas", (req, res) => {

    const { itens } = req.body;

    if (!Array.isArray(itens) || itens.length === 0) {
        return res.status(400).json({
            erro: "A venda não possui produtos."
        });
    }

    try {

        const produtos = lerProdutos();

        // Agrupa as quantidades por código de barras.
        const quantidadesVendidas = {};

        for (const item of itens) {

            const codigo = String(item.codigo || "").replace(/\D/g, "");
            const quantidade = Number(item.quantidade);

            if (
                !codigo ||
                !Number.isInteger(quantidade) ||
                quantidade <= 0
            ) {
                return res.status(400).json({
                    erro: "Os dados dos produtos da venda são inválidos."
                });
            }

            quantidadesVendidas[codigo] =
                (quantidadesVendidas[codigo] || 0) + quantidade;

        }

        // Confere se todos os produtos possuem estoque suficiente.
        for (const [codigo, quantidade] of Object.entries(quantidadesVendidas)) {

            const produto = produtos.find(
                item => item.codigo === codigo
            );

            if (!produto) {
                return res.status(404).json({
                    erro: `Produto ${codigo} não encontrado.`
                });
            }

            const estoqueAtual = Number(produto.quantidade) || 0;

            if (quantidade > estoqueAtual) {
                return res.status(409).json({
                    erro: `Estoque insuficiente para ${produto.descricao}. Disponível: ${estoqueAtual}. Solicitado: ${quantidade}.`
                });
            }

        }

        // Só desconta depois de conferir todos os produtos.
        for (const [codigo, quantidade] of Object.entries(quantidadesVendidas)) {

            const produto = produtos.find(
                item => item.codigo === codigo
            );

            produto.quantidade -= quantidade;

        }

        salvarProdutos(produtos);

        return res.json({
            mensagem: "Venda finalizada e estoque atualizado!",
            produtos: produtos
        });

    } catch (erro) {

        console.error("Erro ao finalizar a venda:", erro);

        return res.status(500).json({
            erro: "Não foi possível finalizar a venda."
        });

    }

});

// ==========================================
// COMUNICAÇÃO ENTRE CELULAR E COMPUTADOR
// ==========================================

io.on("connection", (socket) => {

    console.log("Dispositivo conectado!");

    // Cada tela entra em uma sala diferente: estoque ou caixa.
    socket.on("entrar-modo", (modo) => {

        if (modo === "estoque" || modo === "caixa") {

            // Remove o socket de salas anteriores para evitar mistura.
            socket.leave("estoque");
            socket.leave("caixa");
            socket.join(modo);

            console.log(`Dispositivo entrou no modo: ${modo}`);

        }

    });

    // O leitor envia o código junto com o destino escolhido.
    socket.on("barcode", (dados) => {

        // Aceita somente o formato novo: { codigo, destino }.
        if (!dados || typeof dados !== "object") {
            console.log("Leitura ignorada: destino não informado.");
            return;
        }

        const codigo = String(dados.codigo || "").replace(/\D/g, "");
        const destino = dados.destino;

        if (!codigo) return;

        if (destino !== "estoque" && destino !== "caixa") {
            console.log("Leitura ignorada: destino inválido.");
            return;
        }

        // Encaminha somente à sala escolhida no leitor.
        io.to(destino).emit("barcode-from-phone", codigo);

        console.log(`Código recebido: ${codigo} | Destino: ${destino}`);

    });

    socket.on("disconnect", () => {

        console.log("Dispositivo desconectado.");

    });

});

// ==========================================
// INICIALIZAÇÃO DO SERVIDOR
// ==========================================

const PORT = 3000;

server.listen(PORT, "0.0.0.0", () => {

    console.log("PDV iniciado!");
    console.log(`Acesse: http://localhost:${PORT}`);

});
