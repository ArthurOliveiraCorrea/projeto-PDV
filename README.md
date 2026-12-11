# PDV SUPERMERCADO
### Sistema de Ponto de Venda e Gerenciamento de Estoque

---

## Visão geral

O **PDV Supermercado** é uma aplicação web desenvolvida para simular as operações de um sistema de ponto de venda (PDV), integrando funcionalidades de registro de produtos, processamento de vendas e gerenciamento de estoque.

O projeto busca oferecer uma solução centralizada para operações comerciais, permitindo o controle de produtos cadastrados, consulta por código de barras, registro de entradas e saídas e acompanhamento das quantidades disponíveis em estoque.

A aplicação possui uma interface web para utilização no computador e um módulo de leitura de códigos de barras acessível por dispositivos móveis.

## Funcionalidades

### 01. Ponto de venda

Módulo destinado ao registro e processamento de vendas, com consulta de produtos, cálculo de valores e atualização automática das quantidades disponíveis no estoque.

### 02. Gerenciamento de estoque

Sistema de controle de entradas e saídas de produtos, permitindo adicionar novas quantidades aos itens já cadastrados e acompanhar a disponibilidade de cada produto.

### 03. Leitura de códigos de barras

Integração com a câmera de dispositivos móveis para leitura de códigos de barras, facilitando a identificação e a consulta de produtos.

### 04. Consulta de produtos

Integração com bases externas de dados para localizar informações de produtos por meio de seus códigos de identificação, reduzindo a necessidade de preenchimento manual.

### 05. Comunicação em tempo real

Utilização de comunicação bidirecional entre cliente e servidor para sincronização de informações e atualização dinâmica da interface.

## Tecnologias utilizadas

| Tecnologia | Aplicação |
| :--- | :--- |
| HTML5 | Estruturação da interface |
| CSS3 | Estilização e responsividade |
| JavaScript | Lógica e interatividade |
| Node.js | Ambiente de execução do servidor |
| Express | Gerenciamento de rotas e requisições HTTP |
| Socket.IO | Comunicação em tempo real |
| HTML5-QRCode | Leitura de códigos de barras pela câmera |
| Open Food Facts | Consulta de informações de produtos |
| Open Library | Consulta de informações bibliográficas |
| OSCBR | Integração com consulta de produtos por código de barras |

## Arquitetura da aplicação

A aplicação utiliza uma arquitetura cliente-servidor, na qual a interface realiza requisições ao servidor para consultar e manipular informações.

O servidor, desenvolvido com Node.js e Express, centraliza o processamento das requisições e a comunicação com serviços externos.

O Socket.IO permite a troca de informações em tempo real entre as diferentes interfaces conectadas ao sistema.

## Estrutura do projeto

A organização dos arquivos mantém a separação entre os recursos do servidor e os componentes da interface.

```text
SUPERMARKET/
│
├── public/
│   ├── index.html
│   ├── leitor.html
│   │
│   ├── css/
│   │   └── style.css
│   │
│   └── js/
│       ├── app.js
│       └── phone.js
│
├── server.js
├── package.json
├── package-lock.json
└── README.md
```

## Execução do projeto

Para executar a aplicação localmente, é necessário possuir o Node.js instalado.

Instale as dependências:

```bash
npm install
```

Inicie o servidor:

```bash
npm start
```

Após a inicialização, a aplicação poderá ser acessada pelo navegador através do endereço:

```text
http://localhost:3000
```

Para utilizar a câmera do celular, é necessário disponibilizar a página do leitor por uma conexão HTTPS, utilizando um serviço de túnel, como o Cloudflare Tunnel.

## Estado do desenvolvimento

**Em desenvolvimento.**

O sistema está sendo aprimorado continuamente, com implementação de novas funcionalidades, melhorias na experiência de utilização e expansão das integrações com serviços externos.

## Objetivo técnico

O projeto tem como objetivo desenvolver uma aplicação funcional de ponto de venda, aplicando conceitos de desenvolvimento Front-end e Back-end, comunicação cliente-servidor, integração com APIs, processamento de dados e gerenciamento de estoque.

---

**PDV SUPERMERCADO**  
*Sistema de Ponto de Venda e Gerenciamento Comercial.*