// const socket = io();

// // Banco de produtos demonstrativo
// const produtos = {
//   7891000100103: {
//     nome: "Arroz 5 kg",
//     preco: 29.9,
//   },

//   7891000200202: {
//     nome: "Leite 1 L",
//     preco: 5.49,
//   },

//   7891000300301: {
//     nome: "Café 500 g",
//     preco: 18.9,
//   },

//   7891000400400: {
//     nome: "Biscoito",
//     preco: 4.75,
//   },
//   2040608010020: {
//     nome: "Pizza",
//     preco: 13.6,
//   },
// };

// let carrinho = [];

// const dinheiro = (valor) =>
//   valor.toLocaleString("pt-BR", {
//     style: "currency",
//     currency: "BRL",
//   });

// // Adicionar produto
// function adicionarProduto(codigo) {
//   codigo = String(codigo).replace(/\D/g, "");

//   if (!codigo) return;

//   const produto = produtos[codigo];

//   if (!produto) {
//     alert("Produto não encontrado!");
//     return;
//   }

//   const existente = carrinho.find((item) => item.codigo === codigo);

//   if (existente) {
//     existente.quantidade++;
//   } else {
//     carrinho.push({
//       codigo: codigo,
//       nome: produto.nome,
//       preco: produto.preco,
//       quantidade: 1,
//     });
//   }

//   atualizarCarrinho();

//   document.getElementById("barcode").value = "";
//   document.getElementById("barcode").focus();
// }

// // Atualizar tela
// function atualizarCarrinho() {
//   const tabela = document.getElementById("cart");

//   tabela.innerHTML = "";

//   if (carrinho.length === 0) {
//     tabela.innerHTML = `
//             <tr>
//                 <td colspan="5">
//                     Nenhum produto adicionado.
//                 </td>
//             </tr>
//         `;
//   }

//   carrinho.forEach((item) => {
//     const total = item.preco * item.quantidade;

//     tabela.innerHTML += `
//             <tr>

//                 <td>${item.nome}</td>

//                 <td>${dinheiro(item.preco)}</td>

//                 <td>${item.quantidade}</td>

//                 <td>${dinheiro(total)}</td>

//                 <td>
//                     <button
//                         class="remover"
//                         data-codigo="${item.codigo}">
//                         X
//                     </button>
//                 </td>

//             </tr>
//         `;
//   });

//   const totalGeral = carrinho.reduce(
//     (soma, item) => soma + item.preco * item.quantidade,
//     0,
//   );

//   const quantidade = carrinho.reduce((soma, item) => soma + item.quantidade, 0);

//   document.getElementById("grandTotal").textContent = dinheiro(totalGeral);

//   document.getElementById("itemCount").textContent = quantidade;
// }

// // Adicionar pelo botão
// document.getElementById("addBtn").addEventListener("click", () => {
//   adicionarProduto(document.getElementById("barcode").value);
// });

// // Adicionar apertando Enter
// document.getElementById("barcode").addEventListener("keydown", (event) => {
//   if (event.key === "Enter") {
//     adicionarProduto(event.target.value);
//   }
// });

// // Remover produto
// document.getElementById("cart").addEventListener("click", (event) => {
//   const botao = event.target.closest("[data-codigo]");

//   if (!botao) return;

//   carrinho = carrinho.filter((item) => item.codigo !== botao.dataset.codigo);

//   atualizarCarrinho();
// });

// // Cancelar venda
// document.getElementById("clearBtn").addEventListener("click", () => {
//   carrinho = [];

//   atualizarCarrinho();
// });

// // Finalizar venda
// document.getElementById("finishBtn").addEventListener("click", () => {
//   if (carrinho.length === 0) {
//     alert("Adicione produtos primeiro!");

//     return;
//   }

//   const total = carrinho.reduce(
//     (soma, item) => soma + item.preco * item.quantidade,
//     0,
//   );

//   const pagamento = document.getElementById("payment").value;

//   alert(
//     "VENDA FINALIZADA!\n\n" +
//       "Total: " +
//       dinheiro(total) +
//       "\nPagamento: " +
//       pagamento,
//   );

//   carrinho = [];

//   atualizarCarrinho();
// });

// // Receber códigos enviados pelo celular
// socket.on("barcode-from-phone", (codigo) => {
//   adicionarProduto(codigo);
// });

// atualizarCarrinho();

// ----------------------cód que novo-----------------

// const socket = io();

// let carrinho = [];

// // Formatar valores em reais
// const dinheiro = (valor) =>
//   valor.toLocaleString("pt-BR", {
//     style: "currency",
//     currency: "BRL",
//   });

// // Buscar produtos cadastrados no servidor
// async function buscarProduto(codigo) {
//   const resposta = await fetch("/api/produtos");

//   if (!resposta.ok) {
//     throw new Error("Não foi possível consultar o estoque.");
//   }

//   const produtos = await resposta.json();

//   return produtos.find(
//     (produto) => String(produto.codigo).replace(/\D/g, "") === codigo
//   );
// }

// // Adicionar produto
// async function adicionarProduto(codigo) {
//   codigo = String(codigo).replace(/\D/g, "");

//   if (!codigo) return;

//   try {
//     const produto = await buscarProduto(codigo);

//     if (!produto) {
//       alert("Produto não encontrado no estoque!");
//       return;
//     }

//     const existente = carrinho.find((item) => item.codigo === codigo);

//     if (existente) {
//       existente.quantidade++;
//     } else {
//       carrinho.push({
//         codigo: codigo,
//         nome: produto.descricao,
//         preco: Number(produto.preco),
//         quantidade: 1,
//       });
//     }

//     atualizarCarrinho();

//     document.getElementById("barcode").value = "";
//     document.getElementById("barcode").focus();

//   } catch (erro) {
//     console.error("Erro ao buscar produto:", erro);
//     alert("Erro ao consultar os produtos do estoque.");
//   }
// }

// // Atualizar tela
// function atualizarCarrinho() {
//   const tabela = document.getElementById("cart");

//   tabela.innerHTML = "";

//   if (carrinho.length === 0) {
//     tabela.innerHTML = `
//       <tr>
//         <td colspan="5">
//           Nenhum produto adicionado.
//         </td>
//       </tr>
//     `;
//   }

//   carrinho.forEach((item) => {
//     const total = item.preco * item.quantidade;

//     tabela.innerHTML += `
//       <tr>
//         <td>${item.nome}</td>
//         <td>${dinheiro(item.preco)}</td>
//         <td>${item.quantidade}</td>
//         <td>${dinheiro(total)}</td>
//         <td>
//           <button
//             class="remover"
//             data-codigo="${item.codigo}">
//             X
//           </button>
//         </td>
//       </tr>
//     `;
//   });

//   const totalGeral = carrinho.reduce(
//     (soma, item) => soma + item.preco * item.quantidade,
//     0
//   );

//   const quantidade = carrinho.reduce(
//     (soma, item) => soma + item.quantidade,
//     0
//   );

//   document.getElementById("grandTotal").textContent =
//     dinheiro(totalGeral);

//   document.getElementById("itemCount").textContent =
//     quantidade;
// }

// // Adicionar pelo botão
// document.getElementById("addBtn").addEventListener("click", () => {
//   adicionarProduto(document.getElementById("barcode").value);
// });

// // Adicionar apertando Enter
// document.getElementById("barcode").addEventListener("keydown", (event) => {
//   if (event.key === "Enter") {
//     adicionarProduto(event.target.value);
//   }
// });

// // Remover produto
// document.getElementById("cart").addEventListener("click", (event) => {
//   const botao = event.target.closest("[data-codigo]");

//   if (!botao) return;

//   carrinho = carrinho.filter(
//     (item) => item.codigo !== botao.dataset.codigo
//   );

//   atualizarCarrinho();
// });

// // Cancelar venda
// document.getElementById("clearBtn").addEventListener("click", () => {
//   carrinho = [];

//   atualizarCarrinho();
// });

// // Finalizar venda
// document.getElementById("finishBtn").addEventListener("click", () => {
//   if (carrinho.length === 0) {
//     alert("Adicione produtos primeiro!");
//     return;
//   }

//   const total = carrinho.reduce(
//     (soma, item) => soma + item.preco * item.quantidade,
//     0
//   );

//   const pagamento = document.getElementById("payment").value;

//   alert(
//     "VENDA FINALIZADA!\n\n" +
//     "Total: " +
//     dinheiro(total) +
//     "\nPagamento: " +
//     pagamento
//   );

//   carrinho = [];

//   atualizarCarrinho();
// });

// // Receber códigos enviados pelo celular
// socket.on("barcode-from-phone", (codigo) => {
//   adicionarProduto(codigo);
// });

// atualizarCarrinho();

//---------------CODIGO PARA QUANTIDADE DE PRODUTO------------------//


// const socket = io();

// let carrinho = [];

// const dinheiro = (valor) =>
//   Number(valor).toLocaleString("pt-BR", {
//     style: "currency",
//     currency: "BRL",
//   });

// // Busca os produtos cadastrados no estoque
// async function buscarProduto(codigo) {
//   const resposta = await fetch("/api/produtos");

//   if (!resposta.ok) {
//     throw new Error("Não foi possível consultar o estoque.");
//   }

//   const produtos = await resposta.json();

//   return produtos.find(
//     (produto) =>
//       String(produto.codigo).replace(/\D/g, "") === codigo
//   );
// }

// // Adiciona um produto ao carrinho respeitando o estoque
// async function adicionarProduto(codigo) {
//   codigo = String(codigo).replace(/\D/g, "");

//   if (!codigo) return;

//   try {
//     const produto = await buscarProduto(codigo);

//     if (!produto) {
//       alert("Produto não encontrado no estoque!");
//       return;
//     }

//     const estoqueDisponivel = Number(produto.quantidade) || 0;

//     const existente = carrinho.find(
//       (item) => item.codigo === codigo
//     );

//     const quantidadeNoCarrinho = existente
//       ? existente.quantidade
//       : 0;

//     // Verifica se ainda existe estoque disponível
//     if (quantidadeNoCarrinho >= estoqueDisponivel) {
//       alert(
//         "Estoque insuficiente!\n\n" +
//         "Produto: " + produto.descricao +
//         "\nDisponível: " + estoqueDisponivel +
//         "\nNo carrinho: " + quantidadeNoCarrinho
//       );

//       return;
//     }

//     if (existente) {
//       existente.quantidade++;
//     } else {
//       carrinho.push({
//         codigo: codigo,
//         nome: produto.descricao,
//         preco: Number(produto.preco),
//         quantidade: 1,
//       });
//     }

//     atualizarCarrinho();

//     document.getElementById("barcode").value = "";
//     document.getElementById("barcode").focus();

//   } catch (erro) {
//     console.error("Erro ao buscar produto:", erro);
//     alert("Erro ao consultar os produtos do estoque.");
//   }
// }

// // Atualiza a tabela e os valores do carrinho
// function atualizarCarrinho() {
//   const tabela = document.getElementById("cart");

//   tabela.innerHTML = "";

//   if (carrinho.length === 0) {
//     tabela.innerHTML =
//       `<tr><td colspan="5">Nenhum produto adicionado.</td></tr>`;
//   }

//   carrinho.forEach((item) => {
//     const total = item.preco * item.quantidade;

//     tabela.innerHTML += `
//       <tr>
//         <td>${item.nome}</td>
//         <td>${dinheiro(item.preco)}</td>
//         <td>${item.quantidade}</td>
//         <td>${dinheiro(total)}</td>
//         <td>
//           <button class="remover" data-codigo="${item.codigo}">X</button>
//         </td>
//       </tr>
//     `;
//   });

//   const totalGeral = carrinho.reduce(
//     (soma, item) =>
//       soma + item.preco * item.quantidade,
//     0
//   );

//   const quantidade = carrinho.reduce(
//     (soma, item) => soma + item.quantidade,
//     0
//   );

//   document.getElementById("grandTotal").textContent =
//     dinheiro(totalGeral);

//   document.getElementById("itemCount").textContent =
//     quantidade;
// }

// // Botão para adicionar produto
// document.getElementById("addBtn").addEventListener("click", () => {
//   adicionarProduto(document.getElementById("barcode").value);
// });

// // Permite adicionar usando a tecla Enter
// document.getElementById("barcode").addEventListener("keydown", (event) => {
//   if (event.key === "Enter") {
//     adicionarProduto(event.target.value);
//   }
// });

// // Remove um produto do carrinho
// document.getElementById("cart").addEventListener("click", (event) => {
//   const botao = event.target.closest("[data-codigo]");

//   if (!botao) return;

//   carrinho = carrinho.filter(
//     (item) => item.codigo !== botao.dataset.codigo
//   );

//   atualizarCarrinho();
// });

// // Cancela a venda sem alterar o estoque
// document.getElementById("clearBtn").addEventListener("click", () => {
//   carrinho = [];
//   atualizarCarrinho();
// });

// // Finaliza a venda e solicita a baixa no estoque
// document.getElementById("finishBtn").addEventListener("click", async () => {
//   if (carrinho.length === 0) {
//     alert("Adicione produtos primeiro!");
//     return;
//   }

//   const total = carrinho.reduce(
//     (soma, item) =>
//       soma + item.preco * item.quantidade,
//     0
//   );

//   const pagamento = document.getElementById("payment").value;

//   try {
//     const resposta = await fetch("/api/vendas", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json"
//       },
//       body: JSON.stringify({
//         itens: carrinho.map((item) => ({
//           codigo: item.codigo,
//           quantidade: item.quantidade
//         }))
//       })
//     });

//     const resultado = await resposta.json();

//     if (!resposta.ok) {
//       alert(
//         resultado.erro ||
//         "Não foi possível finalizar a venda."
//       );

//       return;
//     }

//     alert(
//       "VENDA FINALIZADA!\n\n" +
//       "Total: " + dinheiro(total) +
//       "\nPagamento: " + pagamento +
//       "\n\nEstoque atualizado com sucesso!"
//     );

//     carrinho = [];
//     atualizarCarrinho();

//   } catch (erro) {
//     console.error("Erro ao finalizar venda:", erro);

//     alert(
//       "Não foi possível comunicar com o servidor. " +
//       "A venda não foi confirmada."
//     );
//   }
// });

// // Recebe códigos enviados pelo leitor do celular
// socket.on("barcode-from-phone", (codigo) => {
//   adicionarProduto(codigo);
// });

// atualizarCarrinho();


//-----------------------------NOVO CÓDIGO----------------------//


const socket = io();

let carrinho = [];

// Formata valores em reais
const dinheiro = (valor) =>
  Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

// Busca os produtos cadastrados no estoque
async function buscarProduto(codigo) {
  const resposta = await fetch("/api/produtos");

  if (!resposta.ok) {
    throw new Error("Não foi possível consultar o estoque.");
  }

  const produtos = await resposta.json();

  return produtos.find(
    (produto) =>
      String(produto.codigo).replace(/\D/g, "") === codigo
  );
}

// Adiciona um produto ao carrinho respeitando o estoque
async function adicionarProduto(codigo) {
  codigo = String(codigo).replace(/\D/g, "");

  if (!codigo) return;

  try {
    const produto = await buscarProduto(codigo);

    if (!produto) {
      alert("Produto não encontrado no estoque!");
      return;
    }

    const estoqueDisponivel = Number(produto.quantidade) || 0;

    const existente = carrinho.find(
      (item) => item.codigo === codigo
    );

    const quantidadeNoCarrinho = existente
      ? existente.quantidade
      : 0;

    // Verifica se ainda existe estoque disponível
    if (quantidadeNoCarrinho >= estoqueDisponivel) {
      alert(
        "Estoque insuficiente!\n\n" +
        "Produto: " + produto.descricao +
        "\nDisponível: " + estoqueDisponivel +
        "\nNo carrinho: " + quantidadeNoCarrinho
      );

      return;
    }

    if (existente) {
      existente.quantidade++;
    } else {
      carrinho.push({
        codigo: codigo,
        nome: produto.descricao,
        preco: Number(produto.preco),
        quantidade: 1,
      });
    }

    atualizarCarrinho();

    document.getElementById("barcode").value = "";
    document.getElementById("barcode").focus();

  } catch (erro) {
    console.error("Erro ao buscar produto:", erro);
    alert("Erro ao consultar os produtos do estoque.");
  }
}

// Atualiza a tabela e os valores do carrinho
function atualizarCarrinho() {
  const tabela = document.getElementById("cart");

  tabela.innerHTML = "";

  if (carrinho.length === 0) {
    tabela.innerHTML =
      `<tr><td colspan="5">Nenhum produto adicionado.</td></tr>`;
  }

  carrinho.forEach((item) => {
    const total = item.preco * item.quantidade;

    tabela.innerHTML += `
      <tr>
        <td>${item.nome}</td>
        <td>${dinheiro(item.preco)}</td>
        <td>${item.quantidade}</td>
        <td>${dinheiro(total)}</td>
        <td>
          <button class="remover" data-codigo="${item.codigo}">X</button>
        </td>
      </tr>
    `;
  });

  const totalGeral = carrinho.reduce(
    (soma, item) =>
      soma + item.preco * item.quantidade,
    0
  );

  const quantidade = carrinho.reduce(
    (soma, item) => soma + item.quantidade,
    0
  );

  document.getElementById("grandTotal").textContent =
    dinheiro(totalGeral);

  document.getElementById("itemCount").textContent =
    quantidade;
}

// Botão para adicionar produto
document.getElementById("addBtn").addEventListener("click", () => {
  adicionarProduto(document.getElementById("barcode").value);
});

// Permite adicionar usando a tecla Enter
document.getElementById("barcode").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    adicionarProduto(event.target.value);
  }
});

// Remove um produto do carrinho
document.getElementById("cart").addEventListener("click", (event) => {
  const botao = event.target.closest("[data-codigo]");

  if (!botao) return;

  carrinho = carrinho.filter(
    (item) => item.codigo !== botao.dataset.codigo
  );

  atualizarCarrinho();
});

// Cancela a venda sem alterar o estoque
document.getElementById("clearBtn").addEventListener("click", () => {
  carrinho = [];
  atualizarCarrinho();
});

// Finaliza a venda e solicita a baixa no estoque
document.getElementById("finishBtn").addEventListener("click", async () => {
  if (carrinho.length === 0) {
    alert("Adicione produtos primeiro!");
    return;
  }

  const total = carrinho.reduce(
    (soma, item) =>
      soma + item.preco * item.quantidade,
    0
  );

  const pagamento = document.getElementById("payment").value;

  try {
    const resposta = await fetch("/api/vendas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        itens: carrinho.map((item) => ({
          codigo: item.codigo,
          quantidade: item.quantidade
        }))
      })
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(
        resultado.erro ||
        "Não foi possível finalizar a venda."
      );

      return;
    }

    alert(
      "VENDA FINALIZADA!\n\n" +
      "Total: " + dinheiro(total) +
      "\nPagamento: " + pagamento +
      "\n\nEstoque atualizado com sucesso!"
    );

    carrinho = [];
    atualizarCarrinho();

  } catch (erro) {
    console.error("Erro ao finalizar venda:", erro);

    alert(
      "Não foi possível comunicar com o servidor. " +
      "A venda não foi confirmada."
    );
  }
});

// Recebe códigos enviados pelo leitor do celular
socket.on("barcode-from-phone", (codigo) => {
  adicionarProduto(codigo);
});

// Informa ao servidor que esta página é o caixa
socket.on("connect", () => {
  socket.emit("entrar-modo", "caixa");
  console.log("Página do caixa conectada à sala caixa.");
});

atualizarCarrinho();
