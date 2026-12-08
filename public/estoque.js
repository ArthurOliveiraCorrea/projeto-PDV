
const socket = io();

// Elementos do formulário
const formProduto = document.getElementById("formProduto");
const campoCodigo = document.getElementById("codigo");
const campoDescricao = document.getElementById("descricao");
const campoPreco = document.getElementById("preco");
const campoQuantidade = document.getElementById("quantidade");

// Elementos da tabela e mensagens
const listaProdutos = document.getElementById("listaProdutos");
const totalProdutos = document.getElementById("totalProdutos");
const statusLeitor = document.getElementById("statusLeitor");
const mensagem = document.getElementById("mensagem");
const pesquisa = document.getElementById("pesquisa");

let produtos = [];

// Formata os preços em reais
function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// Carrega os produtos cadastrados no servidor
async function carregarProdutos() {
    try {
        const resposta = await fetch("/api/produtos");

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os produtos.");
        }

        produtos = await resposta.json();
        mostrarProdutos();

    } catch (erro) {
        mensagem.textContent = erro.message;
    }
}

// Mostra os produtos na tabela
function mostrarProdutos() {
    const termo = pesquisa.value.toLowerCase();

    const produtosFiltrados = produtos.filter(produto => {
        return (
            produto.descricao.toLowerCase().includes(termo) ||
            String(produto.codigo).includes(termo)
        );
    });

    totalProdutos.textContent = produtos.length;
    listaProdutos.innerHTML = "";

    if (produtosFiltrados.length === 0) {
        listaProdutos.innerHTML =
            `<tr><td colspan="4">Nenhum produto encontrado.</td></tr>`;
        return;
    }

    produtosFiltrados.forEach(produto => {
        const linha = document.createElement("tr");

        const codigo = document.createElement("td");
        const descricao = document.createElement("td");
        const preco = document.createElement("td");
        const quantidade = document.createElement("td");

        codigo.textContent = produto.codigo;
        descricao.textContent = produto.descricao;
        preco.textContent = formatarPreco(produto.preco);
        quantidade.textContent = produto.quantidade ?? 0;

        linha.append(codigo, descricao, preco, quantidade);

        listaProdutos.appendChild(linha);
    });
}

// Verifica se o produto já está cadastrado
function preencherProdutoExistente(codigo) {
    const produto = produtos.find(item =>
        String(item.codigo).replace(/\D/g, "") ===
        String(codigo).replace(/\D/g, "")
    );

    if (!produto) {
        return false;
    }

    campoDescricao.value = produto.descricao;
    campoPreco.value = produto.preco;
    campoQuantidade.value = produto.quantidade ?? 0;

    mensagem.textContent =
        "Produto já cadastrado! Confira os dados e atualize a quantidade, se necessário.";

    return true;
}

// Verifica produtos digitados manualmente
campoCodigo.addEventListener("change", () => {
    const codigo = campoCodigo.value.trim();

    if (codigo) {
        preencherProdutoExistente(codigo);
    }
});

// Recebe códigos enviados pelo leitor do celular
// Esta página recebe somente códigos destinados ao estoque
socket.on("barcode-from-phone", async (codigo) => {
    campoCodigo.value = codigo;

    statusLeitor.textContent = "Código recebido!";

    const produtoExistente = preencherProdutoExistente(codigo);

    if (produtoExistente) {
        campoPreco.focus();
        return;
    }

    mensagem.textContent = "Consultando informações do produto...";
    campoDescricao.focus();

    try {
        const resposta = await fetch(
            `/api/consulta-produto/${encodeURIComponent(codigo)}`
        );

        const dados = await resposta.json();

        if (dados.encontrado) {
            campoDescricao.value = dados.descricao;

            mensagem.textContent =
                "Produto encontrado! Confira a descrição e informe o preço e a quantidade.";

            campoPreco.focus();

        } else {
            mensagem.textContent =
                dados.mensagem +
                " Você pode preencher a descrição manualmente.";

            campoDescricao.focus();
        }

    } catch (erro) {
        mensagem.textContent =
            "Não foi possível consultar o produto. Preencha a descrição manualmente.";
    }
});

// Conecta esta página à sala do estoque
socket.on("connect", () => {
    socket.emit("entrar-modo", "estoque");

    statusLeitor.textContent = "Conectado ao estoque";
});

socket.on("disconnect", () => {
    statusLeitor.textContent = "Desconectado";
});

// Cadastra ou atualiza um produto
formProduto.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const dadosProduto = {
        codigo: campoCodigo.value.trim(),
        descricao: campoDescricao.value.trim(),
        preco: campoPreco.value,
        quantidade: campoQuantidade.value
    };

    try {
        const resposta = await fetch("/api/produtos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dadosProduto)
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(resultado.erro || "Erro ao cadastrar.");
        }

        mensagem.textContent = resultado.mensagem;

        formProduto.reset();

        await carregarProdutos();

        campoCodigo.focus();

    } catch (erro) {
        mensagem.textContent = erro.message;
    }
});

// Pesquisa produtos na tabela
pesquisa.addEventListener("input", mostrarProdutos);

// Carrega os produtos ao abrir a página
carregarProdutos();
