const CHAVE = "AIzaSyAG4EUZaPlT3i8D81-zWKalPlLfyi6rHMU"; 
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${CHAVE}`;

const output = document.getElementById("terminal-output");
const inputIA = document.getElementById("ai-input");
const editor = document.getElementById("text-area-zen");

// --- AUDIO ENGINE ---
let aCtx, analiser, osc;
function ativarAudio() {
    if (!aCtx) {
        aCtx = new (window.AudioContext || window.webkitAudioContext)();
        analiser = aCtx.createAnalyser();
        desenharOnda();
        output.innerHTML += `<div>[ÁUDIO] Módulo pronto.</div>`;
    }
}
function tocar(f) {
    if (!aCtx) return;
    if (osc) osc.stop();
    osc = aCtx.createOscillator();
    let g = aCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f, aCtx.currentTime);
    g.gain.setValueAtTime(0.1, aCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, aCtx.currentTime + 1);
    osc.connect(g); g.connect(analiser); analiser.connect(aCtx.destination);
    osc.start();
}
function parar() {}

function desenharOnda() {
    const cvs = document.getElementById("ZEN_SCOPE");
    const ctx = cvs.getContext("2d");
    const data = new Uint8Array(analiser.frequencyBinCount);
    function loop() {
        requestAnimationFrame(loop);
        analiser.getByteFrequencyData(data);
        ctx.fillStyle = "#000"; ctx.fillRect(0,0,cvs.width,cvs.height);
        ctx.fillStyle = "#00ff9d";
        for(let i=0; i<data.length; i++) {
            let h = data[i]/4;
            ctx.fillRect(i*3, cvs.height-h, 2, h);
        }
    }
    loop();
}

// --- INTEGRAÇÃO IA ---
async function chamarIA(pergunta) {
    const codigoNoEditor = editor.value;
    output.innerHTML += `<div style="color:#64748b; margin-top:10px;">> ${pergunta}</div>`;
    
    try {
        const res = await fetch(API_URL, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                contents: [{ parts: [{ text: `Você é o Zen AI. Contexto do Editor:\n${codigoNoEditor}\n\nPergunta: ${pergunta}` }] }]
            })
        });
        const d = await res.json();
        const texto = d.candidates[0].content.parts[0].text;
        output.innerHTML += `<div style="margin-bottom:20px;"><b>ZEN:</b><br>${texto.replace(/\n/g, "<br>")}</div>`;
    } catch (e) {
        output.innerHTML += `<div style="color:red;">Erro: ${e.message}</div>`;
    }
    output.scrollTop = output.scrollHeight;
}

function analisarCodigo() { chamarIA("Analise a sintaxe deste código Zen e veja se tem erros."); }

function baixarArquivo() {
    const blob = new Blob([editor.value], {type: "text/plain"});
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "settings.h";
    link.click();
}

inputIA.addEventListener("keypress", (e) => {
    if(e.key === "Enter" && inputIA.value !== "") {
        chamarIA(inputIA.value);
        inputIA.value = "";
    }
});