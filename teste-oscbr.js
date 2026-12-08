
require("dotenv").config();

async function testarOSCBR() {
  const usuario = process.env.OSCBR_USUARIO;
  const senha = process.env.OSCBR_SENHA;

  // Verifica se as credenciais foram encontradas no .env
  if (!usuario || !senha) {
    console.log("ERRO: Verifique o arquivo .env.");
    console.log("As credenciais não foram encontradas.");
    return;
  }

  try {
    // Codifica usuário e senha no formato Basic Auth
    const credenciais = Buffer.from(
      `${usuario}:${senha}`
    ).toString("base64");

    // Solicita um token à API OSCBR
    const resposta = await fetch(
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

    const dados = await resposta.json();

    if (!resposta.ok) {
      console.log("Falha na autenticação.");
      console.log("Código HTTP:", resposta.status);
      console.log("Resposta:", dados);
      return;
    }

    if (!dados.token && !dados.access_token) {
      console.log("A resposta não contém um token.");
      return;
    }

    console.log("================================");
    console.log("AUTENTICAÇÃO OSCBR REALIZADA!");
    console.log("================================");
    console.log("Token recebido com sucesso.");
    console.log("Tipo:", dados.token_type);
    console.log("Validade:", dados.expires_in, "segundos");

  } catch (erro) {
    console.log("Erro ao conectar com a OSCBR:");
    console.log(erro.message);
  }
}

testarOSCBR();
