
// Conecta o celular ao servidor do PDV
const socket = io();

// Elementos da página
const botaoIniciar = document.getElementById("iniciar");
const botaoParar = document.getElementById("parar");
const status = document.getElementById("status");
const modoLeitura = document.getElementById("modoLeitura");

// Formatos de códigos de barras
const formatos = [
    Html5QrcodeSupportedFormats.EAN_13,
    Html5QrcodeSupportedFormats.EAN_8,
    Html5QrcodeSupportedFormats.UPC_A,
    Html5QrcodeSupportedFormats.UPC_E,
    Html5QrcodeSupportedFormats.CODE_128,
    Html5QrcodeSupportedFormats.CODE_39
];

// Cria o leitor
const leitor = new Html5Qrcode("reader", {
    formatsToSupport: formatos
});

let cameraAtiva = false;

// Inicia a leitura pela câmera traseira
async function iniciarCamera() {
    if (!socket.connected) {
        status.textContent = "Aguardando conexão com o servidor...";
        return;
    }

    try {
        await leitor.start(
            { facingMode: "environment" },
            {
                fps: 10,
                qrbox: { width: 280, height: 130 }
            },
            (codigoLido) => {

                // Identifica o destino escolhido
                const destino = modoLeitura.value;

                // Envia o código e o destino ao servidor
                socket.emit("barcode", {
                    codigo: codigoLido,
                    destino: destino
                });

                status.textContent =
                    "Código enviado para: " +
                    (destino === "estoque" ? "Estoque" : "Caixa");

                // Para a câmera depois de uma leitura
                pararCamera();
            }
        );

        cameraAtiva = true;
        botaoIniciar.disabled = true;
        botaoParar.disabled = false;
        modoLeitura.disabled = true;

        status.textContent = "Câmera ativada. Aponte para o código.";

    } catch (erro) {
        status.textContent =
            "Não foi possível ativar a câmera. Verifique a permissão e o HTTPS.";
    }
}

// Para a leitura
async function pararCamera() {
    if (!cameraAtiva) return;

    try {
        await leitor.stop();

        cameraAtiva = false;
        botaoIniciar.disabled = false;
        botaoParar.disabled = true;
        modoLeitura.disabled = false;

    } catch (erro) {
        status.textContent = "Erro ao parar a câmera.";
    }
}

// Eventos dos botões
botaoIniciar.addEventListener("click", iniciarCamera);
botaoParar.addEventListener("click", pararCamera);

// Estado da conexão com o servidor
socket.on("connect", () => {
    status.textContent = "Celular conectado ao PDV.";
});

socket.on("disconnect", () => {
    status.textContent = "Conexão perdida com o PDV.";
});
