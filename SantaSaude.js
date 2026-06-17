/* ===================== UTILITÁRIOS ===================== */

function getUsuario() {
    return JSON.parse(localStorage.getItem("usuario") || "null");
}

function getConsultas() {
    return JSON.parse(localStorage.getItem("consultas") || "[]");
}

function salvarConsultas(lista) {
    localStorage.setItem("consultas", JSON.stringify(lista));
}

/* ===================== CADASTRO ===================== */

function previewFoto(event) {
    const foto = document.getElementById("preview");
    foto.src = URL.createObjectURL(event.target.files[0]);
}

function cadastrar() {
    const nome      = document.getElementById("nome").value.trim();
    const cpf       = document.getElementById("cpf").value.trim();
    const telefone  = document.getElementById("telefone").value.trim();
    const nascimento= document.getElementById("nascimento").value;
    const atendimento= document.getElementById("atendimento").value;
    const fotoSrc   = document.getElementById("preview").src;

    if (!nome || !cpf || !telefone || !nascimento) {
        alert("Por favor, preencha todos os campos obrigatórios.");
        return;
    }

    const usuario = { nome, cpf, telefone, nascimento, atendimento, foto: fotoSrc };
    localStorage.setItem("usuario", JSON.stringify(usuario));

    alert("Cadastro realizado com sucesso! Bem-vindo(a), " + nome + "!");
    window.location.href = "SantaSaudePrincipal.html";
}

/* ===================== TELA PRINCIPAL ===================== */

function carregarPrincipal() {
    const usuario   = getUsuario();
    const consultas = getConsultas();

    if (!usuario) { window.location.href = "SantaSaudeCadastro.html"; return; }

    document.getElementById("usuario-nome").textContent = usuario.nome;
    document.getElementById("usuario-atendimento").textContent = "Atendimento: " + usuario.atendimento;

    const fotoEl = document.getElementById("usuario-foto");
    if (usuario.foto && usuario.foto !== "") fotoEl.src = usuario.foto;

    const ultimaEl = document.getElementById("ultima-consulta");
    if (consultas.length === 0) {
        ultimaEl.textContent = "Consulta: Nenhuma feita ainda.";
    } else {
        const ultima = consultas[consultas.length - 1];
        ultimaEl.textContent = "Última consulta: " + ultima.especialidade + " — " + ultima.horario;
    }
}

/* ===================== ESCOLHER MÉDICO ===================== */

let especialidadeSelecionada = "";

function escolherEspecialidade(valor, botao) {
    especialidadeSelecionada = valor;

    // Remove destaque de todos
    document.querySelectorAll(".esp-btn").forEach(b => b.style.outline = "none");
    botao.style.outline = "3px solid #4fc3f7";

    const campoOutros = document.getElementById("campo-outros");

    if (valor === "Outros") {
        campoOutros.classList.add("visivel");
        especialidadeSelecionada = "";
    } else {
        campoOutros.classList.remove("visivel");
        // Salva e vai para horário
        sessionStorage.setItem("especialidade", valor);
        setTimeout(() => { window.location.href = "SantaSaudeHorario.html"; }, 300);
    }
}

function confirmarOutros() {
    const val = document.getElementById("input-outros").value.trim();
    if (!val) { alert("Por favor, descreva a especialidade desejada."); return; }
    sessionStorage.setItem("especialidade", val);
    window.location.href = "SantaSaudeHorario.html";
}

/* ===================== HORÁRIO ===================== */

let horarioSelecionado = "";

function selecionarHorario(horario, botao) {
    // Remove seleção anterior
    document.querySelectorAll(".hora-btn").forEach(b => b.classList.remove("selecionado"));

    botao.classList.add("selecionado");
    horarioSelecionado = horario;

    const btnAvancar = document.getElementById("btn-avancar");
    if (btnAvancar) btnAvancar.classList.add("liberado");
}

function avancarHorario() {
    if (!horarioSelecionado) return;
    sessionStorage.setItem("horario", horarioSelecionado);
    window.location.href = "SantaSaudeConfirmar.html";
}

/* ===================== CONFIRMAR CONSULTA ===================== */

function carregarResumo() {
    const usuario      = getUsuario();
    const especialidade= sessionStorage.getItem("especialidade") || "—";
    const horario      = sessionStorage.getItem("horario") || "—";

    // Médico fictício por especialidade
    const medicos = {
        "Cardiologia":   "Dr. Eduardo Laertes",
        "Ortopedia":     "Dr. Roberto Menezes",
        "Clínico Geral": "Dra. Fernanda Costa",
        "Dermatologia":  "Dra. Aline Borges",
    };
    const medico = medicos[especialidade] || "A confirmar";

    document.getElementById("r-paciente").textContent     = usuario ? usuario.nome : "—";
    document.getElementById("r-medico").textContent       = medico;
    document.getElementById("r-especialidade").textContent= especialidade;
    document.getElementById("r-horario").textContent      = horario;
    document.getElementById("r-atendimento").textContent  = usuario ? usuario.atendimento : "—";
}

function confirmarConsulta() {
    const usuario      = getUsuario();
    const especialidade= sessionStorage.getItem("especialidade");
    const horario      = sessionStorage.getItem("horario");

    const medicos = {
        "Cardiologia":   "Dr. Eduardo Laertes",
        "Ortopedia":     "Dr. Roberto Menezes",
        "Clínico Geral": "Dra. Fernanda Costa",
        "Dermatologia":  "Dra. Aline Borges",
    };

    const nova = {
        paciente: usuario ? usuario.nome : "Paciente",
        medico: medicos[especialidade] || "A confirmar",
        especialidade,
        horario,
        atendimento: usuario ? usuario.atendimento : "—",
        status: "Aguardando",
        data: new Date().toLocaleDateString("pt-BR")
    };

    const consultas = getConsultas();
    consultas.push(nova);
    salvarConsultas(consultas);

    sessionStorage.removeItem("especialidade");
    sessionStorage.removeItem("horario");

    alert("Consulta confirmada com sucesso! Até breve, " + nova.paciente + "!");
    window.location.href = "SantaSaudePrincipal.html";
}

/* ===================== REGISTRO DE CONSULTAS ===================== */

function carregarRegistro() {
    const consultas = getConsultas();
    const container = document.getElementById("lista-consultas");

    if (consultas.length === 0) {
        container.innerHTML = '<p class="sem-consultas">Nenhuma consulta registrada ainda.</p>';
        return;
    }

    consultas.slice().reverse().forEach(c => {
        const div = document.createElement("div");
        div.className = "consulta-item";
        div.innerHTML = `
            <div>
                <strong style="color:#7fc8ff;font-size:18px;">${c.especialidade}</strong><br>
                <span style="font-size:14px;color:#b0d4f1;">${c.medico}</span><br>
                <span style="font-size:13px;color:#888;">🗓 ${c.data} &nbsp; ⏰ ${c.horario}</span>
            </div>
            <span class="consulta-status ${c.status === 'Aguardando' ? 'status-aguardando' : 'status-realizada'}">
                ${c.status}
            </span>
        `;
        container.appendChild(div);
    });
}

/* ===================== ANIMAÇÃO SPLASH (Cadastro) ===================== */

window.addEventListener("DOMContentLoaded", () => {
    const topo     = document.getElementById("topo");
    const cadastro = document.getElementById("cadastro");
    const principal= document.querySelector(".principal-body");
    const medico   = document.querySelector(".medico-body");
    const horario  = document.querySelector(".horario-body");
    const confirmar= document.querySelector(".confirmar-body");
    const registro = document.querySelector(".registro-body");

    // Tela de cadastro — animação de splash
    if (topo && cadastro) {
        setTimeout(() => {
            topo.classList.add("animado");
            cadastro.classList.remove("hidden");
            cadastro.classList.add("show");
        }, 1800);
    }

    // Telas sem splash
    if (principal) {
        topo && topo.classList.add("animado");
        carregarPrincipal();
    }
    if (medico) { topo && topo.classList.add("animado"); }
    if (horario) {
        topo && topo.classList.add("animado");
        const esp = sessionStorage.getItem("especialidade");
        const el = document.getElementById("especialidade-titulo");
        if (el && esp) el.textContent = esp;
    }
    if (confirmar) {
        topo && topo.classList.add("animado");
        carregarResumo();
    }
    if (registro) {
        topo && topo.classList.add("animado");
        carregarRegistro();
    }
});

/* ===================== ACESSIBILIDADE ===================== */

// ── Leitura em voz alta (TTS) ──────────────────────────────
function lerTela() {
    window.speechSynthesis.cancel();
    // Coleta todo texto visível relevante, excluindo scripts/estilos
    const textos = [];
    document.querySelectorAll(
        "h1, h2, h3, p, label, .opcao-btn span, .esp-btn, .hora-btn span:first-child, " +
        ".resumo-label, .resumo-valor, .consulta-item strong, .consulta-item span, " +
        ".usuario-info h3, .usuario-info p, .page-title, .banner-sub, .btn-confirmar, .btn"
    ).forEach(el => {
        const txt = el.innerText?.trim();
        if (txt && txt.length > 1) textos.push(txt);
    });

    const frase = textos.join(". ");
    const utterance = new SpeechSynthesisUtterance(frase);
    utterance.lang = "pt-BR";
    utterance.rate = 0.95;
    utterance.pitch = 1;

    // Prefere voz em português se disponível
    const vozes = window.speechSynthesis.getVoices();
    const vozPT = vozes.find(v => v.lang.startsWith("pt"));
    if (vozPT) utterance.voice = vozPT;

    window.speechSynthesis.speak(utterance);
    mostrarToast("🔊 Lendo a tela...");
}

function pararLeitura() {
    window.speechSynthesis.cancel();
    mostrarToast("⏹ Leitura encerrada.");
}

// ── Toast de feedback ──────────────────────────────────────
function mostrarToast(msg) {
    let toast = document.getElementById("toast-voz");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast-voz";
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("visivel");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("visivel"), 2800);
}

// ── Reconhecimento de voz nos inputs ──────────────────────
function ativarVoz(inputId, botao) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        mostrarToast("⚠️ Seu navegador não suporta reconhecimento de voz.");
        return;
    }

    const rec = new SpeechRecognition();
    rec.lang = "pt-BR";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    botao.classList.add("ouvindo");
    mostrarToast("🎤 Fale agora...");

    rec.onresult = (e) => {
        const texto = e.results[0][0].transcript;
        const input = document.getElementById(inputId);
        if (input) {
            input.value = texto;
            input.dispatchEvent(new Event("input"));
        }
        botao.classList.remove("ouvindo");
        mostrarToast("✅ Captado: \"" + texto + "\"");
    };

    rec.onerror = () => {
        botao.classList.remove("ouvindo");
        mostrarToast("❌ Não foi possível captar. Tente novamente.");
    };

    rec.onend = () => botao.classList.remove("ouvindo");

    rec.start();
}

// ── Barra de acessibilidade (injetada em todas as páginas) ─
function criarBarraAcessibilidade() {
    const barra = document.createElement("div");
    barra.id = "barra-acessibilidade";
    barra.innerHTML = `
        <button class="acc-btn leitura" onclick="lerTela()"
                data-tip="Ler tela em voz alta" aria-label="Ler tela em voz alta">
            🔊
        </button>
        <button class="acc-btn parar" onclick="pararLeitura()"
                data-tip="Parar leitura" aria-label="Parar leitura">
            ⏹
        </button>
        <button class="acc-btn libras" onclick="abrirLibras()"
                data-tip="Intérprete de Libras" aria-label="Abrir intérprete de Libras">
            🤟
        </button>
    `;
    document.body.appendChild(barra);
}

// ── VLibras (widget oficial de Libras) ────────────────────
function abrirLibras() {
    // Verifica se o VLibras já foi carregado
    if (document.getElementById("vlibras-script")) {
        // Já carregado — tenta ativar/mostrar
        if (window.VLibras && window.VLibras.Widget) {
            mostrarToast("🤟 VLibras ativado!");
        } else {
            mostrarToast("🤟 VLibras carregando...");
        }
        return;
    }

    mostrarToast("🤟 Carregando intérprete de Libras...");

    // Div obrigatória do VLibras
    const div = document.createElement("div");
    div.setAttribute("vw", "");
    div.className = "enabled";
    div.innerHTML = `
        <div vw-access-button class="active"></div>
        <div vw-plugin-wrapper>
            <div class="vw-plugin-top-wrapper"></div>
        </div>
    `;
    document.body.appendChild(div);

    // CSS do VLibras
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://vlibras.gov.br/app/vlibras-plugin.css";
    document.head.appendChild(link);

    // Script do VLibras
    const script = document.createElement("script");
    script.id = "vlibras-script";
    script.src = "https://vlibras.gov.br/app/vlibras-plugin.js";
    script.onload = () => {
        new window.VLibras.Widget("https://vlibras.gov.br/app");
        mostrarToast("🤟 Intérprete de Libras ativo!");
    };
    document.body.appendChild(script);
}

// ── Injeta microfone nos inputs de texto ─────────────────
function injetarMicrofones() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return; // Sem suporte, não injeta

    document.querySelectorAll("input[type=text], input[type=date], textarea").forEach(input => {
        if (!input.id || input.closest(".input-voz-wrapper")) return;

        const wrapper = document.createElement("div");
        wrapper.className = "input-voz-wrapper";
        input.parentNode.insertBefore(wrapper, input);
        wrapper.appendChild(input);

        const mic = document.createElement("button");
        mic.type = "button";
        mic.className = "mic-btn";
        mic.innerHTML = "🎤";
        mic.title = "Clique e fale para preencher";
        mic.setAttribute("aria-label", "Preencher por voz");
        mic.onclick = () => ativarVoz(input.id, mic);
        wrapper.appendChild(mic);
    });
}

// ── Init acessibilidade ───────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
    criarBarraAcessibilidade();
    // Microfones são injetados após animação (cadastro) ou imediatamente
    if (document.getElementById("cadastro")) {
        setTimeout(injetarMicrofones, 2000); // Aguarda splash
    } else {
        injetarMicrofones();
    }
    // Garante vozes carregadas para TTS
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
});
