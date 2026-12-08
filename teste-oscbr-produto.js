
require("dotenv").config();

async function consultarProduto() {
  const usuario = process.env.OSCBR_USUARIO;
  const senha = process.env.OSCBR_SENHA;

  // Código do papel higiênico Cotton
  const codigo = "7896301802923";

  try {
    // 1. Gerar o token de acesso
    const credenciais = Buffer.from(
      `${usuario}:${senha}`
    ).toString("base64");

    const login = await fetch(
      "https://gtin.rscsistemas.com.br/api/v3/oauth/token",
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${credenciais}`,
          Accept: "application/json",
          "Content-Length": "0",
          "User-Agent": "PDV-Supermarket/1.0"
        }
      }
    );

    const dadosLogin = await login.json();

    if (!login.ok || !dadosLogin.token) {
      console.log("Erro ao gerar token.");
      console.log("Código HTTP:", login.status);
      return;
    }

    console.log("Token gerado com sucesso!");

    // 2. Consultar o código de barras
    const resposta = await fetch(
      `https://gtin.rscsistemas.com.br/api/v3/gtin/${codigo}`,
      {
        headers: {
          Authorization: `Bearer ${dadosLogin.token}`,
          Accept: "application/json",
          "User-Agent": "PDV-Supermarket/1.0"
        }
      }
    );

    const produto = await resposta.json();

    console.log("\nResultado da consulta:");
    console.log("Código HTTP:", resposta.status);

    if (!resposta.ok) {
      console.log("Produto não encontrado ou consulta recusada.");
      console.log(produto);
      return;
    }

    console.log("\nProduto encontrado!");
    console.log("Código:", produto.ean);
    console.log("Nome:", produto.nome_acento || produto.nome);
    console.log("Marca:", produto.marca);
    console.log("Categoria:", produto.categoria);
    console.log("Unidade:", produto.unid_desc || produto.unid_abr);

  } catch (erro) {
    console.log("Erro na consulta:");
    console.log(erro.message);
  }
}

consultarProduto();
