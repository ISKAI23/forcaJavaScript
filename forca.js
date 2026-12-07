const linkJson = "./json/content.json"

// Classes
const divTentativasArea = document.querySelector(".tentativasArea");
const divTentativaLetra = document.querySelector(".tentativaLetra");
const divtentativaPalavra = document.querySelector(".tentativaPalavra");
const divFuncoesArea = document.querySelector(".funcoesArea");
const divBototesFuncoes = document.querySelector(".bototesFuncoes");
const divInfoSuperiorArea = document.querySelector(".infoSuperiorArea");
const divForcaArea = document.querySelector(".forcaArea");
const divImagemForca = document.querySelector(".imagemForca");
const divinfosForca = document.querySelector(".infosForca");
const divInfosInferiorArea = document.querySelector(".infosInferiorArea");

// ID's
//      - Tentativas de Letra:
const txtTentarLetra = document.getElementById("txtTentarLetra");
const btnTentarLetra = document.getElementById("btnTentarLetra")

//      - Tentativas de Palavra:
const txtTentarPalavra = document.getElementById("txtTentarPalavra");
const btnTentarPalavra = document.getElementById("btnTentarPalavra");

//      - Infos Superiores
const vidasRestantes = document.getElementById("vidasRestantes");
const dicasRestantes = document.getElementById("dicasRestantes");

//      - Infos Forca
const btnIniciar = document.getElementById("btnIniciar");
const btnDica = document.getElementById("btnDica");
const btnDesistir = document.getElementById("btnDesistir");
const perdeuInfo = document.getElementById("perdeuInfo");
const forcaTexto = document.getElementById("forcaTexto");
const contemNumero = document.getElementById("contemNumero");
const podeDica = document.getElementById("podeDica");
const infoDicas = document.getElementById("infoDicas");

//      - Infos Inferiores
const erradasInfo = document.getElementById("erradasInfo");
const listaErradas = document.getElementById("listaErradas");

// Funções Pré-Jogo
function removeHide(...itens){itens.forEach((classe) => {return classe.classList.remove("hide")})}
function addHide(...itens){itens.forEach((classe) => {return classe.classList.add("hide")})}

function removeDisabled(...itens) {itens.forEach((botao) => {return botao.disabled=false})}
function addDisabled(...itens) {itens.forEach((botao) => {return botao.disabled=true})}

function normalizaPalavra(palavra){
    return palavra.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
}

function inputNaoVazio(input){
    const regex = /[a-zA-Z0-9]/;
    let valorInput = input.value;

    let divPai = input.parentElement;
    let achandoBotao = divPai.querySelector("button");

    if (!regex.test(valorInput)){
        // console.log(`Substituindo o valor: ${valorInput} por "" (Vazio)`)
        valorInput = ""
        addDisabled(achandoBotao)
    }
    else{
        removeDisabled(achandoBotao);
    }

    return valorInput;
}

document.addEventListener("input", (evento) => {
    if (evento.target.tagName === "INPUT"){
        inputNaoVazio(evento.target)
    }
})


// Variáveis de acesso Global
let objSorteado;
let textoSorteado;
let textoNormalizado;
let letrasTextoArr = [];
let palavrasTextoArr = [];
let palavrasHashArr = [];
let letrasChutadas = [];
let letrasErradas = [];
let incognita;
let separador;
let resultado;
let vidas;
let dicas;
let palavrasAcertadas = 0

// Mecânicas do Jogo

function checkVidas(lifes){
    if(lifes <= 0) {
        lose();
        return false;
    }else{
        return true;
    }    
}; 

function checkPodeDica(lifes, hints){
    if (lifes - 2 >= 1 && hints >= 1){
        console.log("Ainda pode pedir dicas!");
        return true; 
        
    }
    else{
        podeDica.textContent = "Você não pode mais pedir dicas.";
        addDisabled(btnDica);
        return false;
    }
}

function atualizaInfoSuperior(lifes, hints){ 
    vidasRestantes.textContent = `Você possui ${lifes} vidas restantes!`;
    dicasRestantes.textContent = `Você possui ${hints} dicas restantes!`;
}

function lose(){
    vidas = 0;
    dicas = 0;
    palavrasAcertadas = 0;

    addDisabled(btnDica, btnDesistir, btnTentarLetra, btnTentarPalavra);
    addHide(divTentativasArea, divInfoSuperiorArea, divBototesFuncoes, divInfosInferiorArea, contemNumero, infoDicas);
    removeHide(btnIniciar, perdeuInfo)

    console.log(`textoSorteado: ${textoSorteado}`);
    forcaTexto.classList.remove("forcaIncognita");
    forcaTexto.textContent = textoSorteado;

    letrasChutadas = [];
    letrasErradas = [];
    resultado = []
}

function win(){
    vidas = 0;
    dicas = 0;
    palavrasAcertadas = 0;

    perdeuInfo.textContent = "Você acertou! Parabéns! O item sorteado era:"

    addDisabled(btnDica, btnDesistir, btnTentarLetra, btnTentarPalavra);
    addHide(divTentativasArea, divInfoSuperiorArea, divBototesFuncoes, contemNumero, infoDicas);
    removeHide(btnIniciar, perdeuInfo)

    forcaTexto.textContent = textoSorteado;

    letrasChutadas = [];
    letrasErradas = [];
    resultado = []
}

function desistirJogo() {
    if (confirm("Realmente deseja desistir?")) {
        lose();
        return true;
    }
    return false;
}


async function iniciarJogo() {
    try {
        console.clear();

        const response = await fetch(linkJson);

        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }

        const result = await response.json();

        const indexRandom = Math.floor(Math.random() * result.length);
        objSorteado = result[indexRandom];
        textoSorteado = objSorteado.item;
        textoNormalizado = normalizaPalavra(textoSorteado);
        letrasTextoArr = textoNormalizado.split("");
        palavrasTextoArr = textoSorteado.split(/[\s-,:]+/);
        separador = textoSorteado.match(/([\s-,:]+)/g);
        palavrasHashArr = palavrasTextoArr.map(palavra => "_".repeat(palavra.length));
        incognita = textoSorteado.replace(/[a-zA-ZÀ-ÿ0-9]/g, "_");

        if(/[\d+]/g.test(textoSorteado)) removeHide(contemNumero)

        vidas = 10;
        dicas = 3;

        atualizaInfoSuperior(vidas, dicas);

        removeHide(divTentativasArea, divInfoSuperiorArea, divBototesFuncoes);
        addHide(btnIniciar, perdeuInfo);

        removeDisabled(btnDica, btnDesistir);

        forcaTexto.classList.add("forcaIncognita");

        forcaTexto.textContent = incognita

        console.log(`objSorteado: ${textoSorteado}`);
        console.log(`textoNormalizado: ${textoNormalizado}`);
        // console.log(`incognita: ${incognita}`);

    } catch (error) {
        console.error(error.message);
    }
}

function tentarLetra(){
    
    let letraEscolhida = normalizaPalavra(txtTentarLetra.value);
    
    resultado = incognita.split("");
    console.log("Resultado: " + resultado)
    
    
    if(!letrasChutadas.includes(letraEscolhida))    { 
        if (textoNormalizado.includes(letraEscolhida)) {
            
            letrasTextoArr.forEach((letra, index) => {
                if (letraEscolhida === letra) {
                    resultado[index] = textoSorteado[index];
                    console.log(`resultado: ${resultado}`)
                }
            });
            
            incognita = resultado.join("");
            forcaTexto.textContent = incognita;
            
            console.log(`resultado: ${incognita}`);
        }
        else {
            console.log("NAO TEM!");
            vidas--;
            
            letrasErradas.push(letraEscolhida)
            
            // console.log(divInfosInferiorArea.classList)
            removeHide(divInfosInferiorArea)
            listaErradas.textContent = letrasErradas.join(", ")
            
            atualizaInfoSuperior(vidas, dicas);
            if(!checkVidas(vidas)) return;
        }
        letrasChutadas.push(letraEscolhida)
    }
    
    if(incognita === textoSorteado) win();

    txtTentarLetra.value = ""
}

function tentarPalavra(){
    
    let palavraEscolhida = normalizaPalavra(txtTentarPalavra.value);

    if (palavrasHashArr
        .map(palavra => normalizaPalavra(palavra))
        .includes(palavraEscolhida)) return;
        
        if(palavrasAcertadas != palavrasTextoArr.length){
            
            palavrasTextoArr.forEach((palavra, index) => {
                
                if(palavraEscolhida == normalizaPalavra(palavra)){
                    
                    palavrasHashArr[index] = palavra;
                    incognita = palavrasHashArr.join(separador[index]);
                    palavrasAcertadas++;
                    console.log(`resultado novo: ${palavrasHashArr}`)
                }
                
            })
            forcaTexto.textContent = incognita;
        }
        
        if (palavraEscolhida === textoNormalizado || palavrasAcertadas == palavrasTextoArr.length) win();
        
        else {
            vidas -= 3; 
            atualizaInfoSuperior(vidas, dicas)
            if(!checkVidas(vidas)) return;
        };
        
        
    console.log(`QTD de Palavras no Sorteio: ${palavrasTextoArr.length}`)
    console.log(`N° de Palavras Acertadas: ${palavrasAcertadas}`)

    txtTentarPalavra.value = "";
    addDisabled(btnTentarPalavra);
}

function pedirDica(){
    // checkPodeDica(dicas);
    // checkVidas(dicas);
    // dicas--;
    // atualizaInfoSuperior(vidas, dicas);

    
    if (dicas == 3) {
        infoDicas.textContent = `A categoria do item é: ${objSorteado.categoria}`;
        removeHide(infoDicas);       
    }
    else{
        console.log("PEDIU DICA PAPITO")
    }
    
    dicas--;
    vidas -= 2;
    atualizaInfoSuperior(vidas, dicas);
    if(!checkPodeDica(vidas, dicas) || !checkVidas(vidas)) return false
}




// if(textoNormalizado.includes(palavraEscolhida)){
    //     palavrasTextoArr.forEach((palavra, index) => {
    //             if (palavraEscolhida == palavra.toLowerCase()) {
    //                 console.log(`Achou a(s) palavra(s) no(s) index(es): ${index}`)

    //                 resultado.map(res => res[index] == palavraEscolhida)

    //                 // resultado.replace("_", palavraEscolhida)[index]
    //                 console.log(`resultado: ${resultado}`)
    //                 // resultado = textoSorteado[index];
    //                 // console.log(`resultado: ${resultado}`)
    //             }
    //             console.log(`palavras: ${palavra}`)
    //         });

    //         incognita = resultado.join("");
    //         forcaTexto.textContent = incognita;
            
    //         console.log(`resultado: ${incognita}`);
    // }
