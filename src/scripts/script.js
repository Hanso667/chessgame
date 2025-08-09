let tabuleiro = document.getElementById('Tabuleiro');

for (let i = 1; i <= 8; i++) {
    let white = i % 2 === 0;
    for (let o = 1; o <= 8; o++) {
        let casa = document.createElement('div');
        casa.className = "Casa";
        casa.id = i + "x" + o;
        casa.style.backgroundColor = white ? "black" : "white";
        white = !white;
        tabuleiro.appendChild(casa);
    }
}

function caminhoLivre(xi, yi, xf, yf) {
    let dx = Math.sign(xf - xi);
    let dy = Math.sign(yf - yi);
    let x = xi + dx;
    let y = yi + dy;

    while (x !== xf || y !== yf) {
        let casa = document.getElementById(y + "x" + x);
        if (casa.querySelector(".peça")) return false;
        x += dx;
        y += dy;
    }
    return true;
}

function movimentoTorre(xi, yi, xf, yf) {
    if (xi !== xf && yi !== yf) return false;
    return caminhoLivre(xi, yi, xf, yf);
}

function movimentoBispo(xi, yi, xf, yf) {
    if (Math.abs(xi - xf) !== Math.abs(yi - yf)) return false;
    return caminhoLivre(xi, yi, xf, yf);
}

function movimentoDama(xi, yi, xf, yf) {
    return movimentoTorre(xi, yi, xf, yf) || movimentoBispo(xi, yi, xf, yf);
}

function movimentoRei(xi, yi, xf, yf) {
    return Math.abs(xi - xf) <= 1 && Math.abs(yi - yf) <= 1;
}

function movimentoCavalo(xi, yi, xf, yf) {
    let dx = Math.abs(xi - xf);
    let dy = Math.abs(yi - yf);
    return (dx === 2 && dy === 1) || (dx === 1 && dy === 2);
}

function podeMoverPeca(peça, xi, yi, xf, yf) {
    let destino = document.getElementById(yf + "x" + xf);
    let temPeca = destino.querySelector(".peça");
    let corPeca = peça.classList.contains("white") ? "white" : "black";

    if (temPeca && temPeca.classList.contains(corPeca)) {
        return false;
    }

    if (peça.classList.contains("pawn")) {
        if (corPeca === "white") {
            // Movimento normal de 1 casa
            if (xi === xf && yi + 1 === yf && !temPeca) {
                return true;
            }
            // Movimento inicial de 2 casas
            if (xi === xf && yi === 2 && yf === 4 &&
                !temPeca && !document.getElementById((yi + 1) + "x" + xi).querySelector(".peça")) {
                return true;
            }
            // Captura diagonal
            if (Math.abs(xi - xf) === 1 && yi + 1 === yf && temPeca && !temPeca.classList.contains(corPeca)) {
                return true;
            }
        } else {
            // Movimento normal de 1 casa
            if (xi === xf && yi - 1 === yf && !temPeca) {
                return true;
            }
            // Movimento inicial de 2 casas
            if (xi === xf && yi === 7 && yf === 5 &&
                !temPeca && !document.getElementById((yi - 1) + "x" + xi).querySelector(".peça")) {
                return true;
            }
            // Captura diagonal
            if (Math.abs(xi - xf) === 1 && yi - 1 === yf && temPeca && !temPeca.classList.contains(corPeca)) {
                return true;
            }
        }
        return false;
    } else if (peça.classList.contains("rock")) {
        return movimentoTorre(xi, yi, xf, yf);
    } else if (peça.classList.contains("bishop")) {
        return movimentoBispo(xi, yi, xf, yf);
    } else if (peça.classList.contains("queen")) {
        return movimentoDama(xi, yi, xf, yf);
    } else if (peça.classList.contains("king")) {
        return movimentoRei(xi, yi, xf, yf);
    } else if (peça.classList.contains("knight")) {
        return movimentoCavalo(xi, yi, xf, yf);
    }
    return false;
}

function destacarCasasValidas(peça, yi, xi) {
    limparDestaques();
    for (let y = 1; y <= 8; y++) {
        for (let x = 1; x <= 8; x++) {
            if (podeMoverPeca(peça, xi, yi, x, y)) {
                let casa = document.getElementById(y + "x" + x);
                casa.dataset.corOriginal = casa.style.backgroundColor;
                casa.style.backgroundColor = "green";
            }
        }
    }
}

function limparDestaques() {
    let casas = document.getElementsByClassName("Casa");
    for (let casa of casas) {
        if (casa.dataset.corOriginal) {
            casa.style.backgroundColor = casa.dataset.corOriginal;
            delete casa.dataset.corOriginal;
        }
    }
}

// Função para encontrar a posição do rei da cor dada
function encontrarRei(cor) {
    let casas = document.getElementsByClassName("Casa");
    for (let casa of casas) {
        let peca = casa.querySelector(".peça");
        if (peca && peca.classList.contains("king") && peca.classList.contains(cor)) {
            let [y, x] = casa.id.split("x").map(Number);
            return { y, x };
        }
    }
    return null;
}

// Verifica se posição (y,x) está ameaçada por peças da cor inimiga
function posicaoAmeaçada(y, x, corInimiga) {
    let casas = document.getElementsByClassName("Casa");
    for (let casa of casas) {
        let peca = casa.querySelector(".peça");
        if (peca && peca.classList.contains(corInimiga)) {
            let [yi, xi] = casa.id.split("x").map(Number);
            if (podeMoverPeca(peca, xi, yi, x, y)) {
                return true;
            }
        }
    }
    return false;
}

// Verifica se o rei da cor está em xeque
function reiEmXeque(cor) {
    let rei = encontrarRei(cor);
    if (!rei) return false;
    let corInimiga = cor === "white" ? "black" : "white";
    return posicaoAmeaçada(rei.y, rei.x, corInimiga);
}

// Verifica se o rei da cor está em xeque mate
function reiEmXequeMate(cor) {
    if (!reiEmXeque(cor)) return false;

    let casas = document.getElementsByClassName("Casa");

    for (let casa of casas) {
        let peca = casa.querySelector(".peça");
        if (peca && peca.classList.contains(cor)) {
            let [yi, xi] = casa.id.split("x").map(Number);

            for (let y = 1; y <= 8; y++) {
                for (let x = 1; x <= 8; x++) {
                    if (podeMoverPeca(peca, xi, yi, x, y)) {
                        // Simula movimento
                        let destino = document.getElementById(y + "x" + x);
                        let casaOrigem = casa;
                        let pecaCapturada = destino.querySelector(".peça");

                        destino.appendChild(peca);

                        if (!reiEmXeque(cor)) {
                            // Reverte
                            if (pecaCapturada) destino.appendChild(pecaCapturada);
                            casaOrigem.appendChild(peca);
                            return false;
                        }

                        // Reverte
                        if (pecaCapturada) destino.appendChild(pecaCapturada);
                        casaOrigem.appendChild(peca);
                    }
                }
            }
        }
    }
    return true;
}
let turnoAtual = "black";
let display = document.getElementById("display");

function atualizarDisplay() {
    display.textContent = "Vez das peças " + (turnoAtual === "white" ? "brancas" : "pretas");
}

function alternarTurno() {
    turnoAtual = turnoAtual === "white" ? "black" : "white";
    atualizarDisplay();
}

function startGame() {
    let white = "white";
    let side = 1;
    let pawnside = 2;

    let peçaSelecionada = null;
    let posSelecionada = null;

    atualizarDisplay(); // Mostra turno inicial

    function selecionarPeca(peca) {
        // Impede selecionar peça da cor errada
        if (!peca.classList.contains(turnoAtual)) {
            return;
        }
        peçaSelecionada = peca;
        posSelecionada = peca.parentElement.id;
        let [yi, xi] = posSelecionada.split("x").map(Number);
        destacarCasasValidas(peca, yi, xi);
    }

    function checarXeque() {
        if (reiEmXequeMate("white")) {
            alert("Xeque-mate! Rei branco perdeu.");
            location.reload();
        } else if (reiEmXeque("white")) {
            alert("Xeque ao rei branco!");
        }
        if (reiEmXequeMate("black")) {
            alert("Xeque-mate! Rei preto perdeu.");
            location.reload();
        } else if (reiEmXeque("black")) {
            alert("Xeque ao rei preto!");
        }
    }

    function registrarCliquePeca(peca) {
        peca.addEventListener("click", function (event) {
            event.stopPropagation();
            if (peca === peçaSelecionada) {
                limparDestaques();
                peçaSelecionada = null;
                posSelecionada = null;
                return;
            }
            if (peçaSelecionada) {
                let [yi, xi] = posSelecionada.split("x").map(Number);
                let destino = peca.parentElement;
                let idDestino = destino.id;
                let [yf, xf] = idDestino.split("x").map(Number);

                let corAtual = peçaSelecionada.classList.contains("white") ? "white" : "black";
                if (peca.classList.contains(corAtual)) {
                    selecionarPeca(peca);
                    return;
                }

                if (podeMoverPeca(peçaSelecionada, xi, yi, xf, yf)) {
                    peca.remove();
                    destino.appendChild(peçaSelecionada);
                    checarXeque();
                    limparDestaques();
                    peçaSelecionada = null;
                    posSelecionada = null;
                    alternarTurno(); // muda turno
                }
            } else {
                selecionarPeca(peca);
            }
        });
    }

    for (let y = 1; y <= 8; y++) {
        for (let x = 1; x <= 8; x++) {
            let casa = document.getElementById(y + "x" + x);
            casa.addEventListener("click", function () {
                if (peçaSelecionada) {
                    let [yi, xi] = posSelecionada.split("x").map(Number);
                    let yf = y;
                    let xf = x;

                    if (podeMoverPeca(peçaSelecionada, xi, yi, xf, yf)) {
                        casa.appendChild(peçaSelecionada);
                        checarXeque();
                        limparDestaques();
                        peçaSelecionada = null;
                        posSelecionada = null;
                        alternarTurno(); // muda turno
                    }
                }
            });
        }
    }

    function criarPeça(tipo, cor) {
        let peça = document.createElement("img");
        peça.className = "peça " + cor + " " + tipo;
        registrarCliquePeca(peça);
        return peça;
    }

    for (let x = 1; x <= 8; x++) {
        let casaPeaoBranco = document.getElementById(pawnside + "x" + x);
        casaPeaoBranco.appendChild(criarPeça("pawn", "white"));
        let casaPeaoPreto = document.getElementById(7 + "x" + x);
        casaPeaoPreto.appendChild(criarPeça("pawn", "black"));
    }

    let pecasBrancas = ["rock","knight","bishop","queen","king","bishop","knight","rock"];
    let pecasPretas = ["rock","knight","bishop","queen","king","bishop","knight","rock"];

    for (let i = 0; i < 8; i++) {
        let casaBranca = document.getElementById(side + "x" + (i + 1));
        casaBranca.appendChild(criarPeça(pecasBrancas[i], "white"));
        let casaPreta = document.getElementById(8 + "x" + (i + 1));
        casaPreta.appendChild(criarPeça(pecasPretas[i], "black"));
    }
}

startGame();
