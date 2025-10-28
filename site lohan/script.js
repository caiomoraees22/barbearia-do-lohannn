// --- Serviços com valores ---
const servicosValores = {
    "Corte": 35,
    "Barba": 15,
    "Cabelo + Barba": 40,
    "Pezinho": 15,
    "Luzes": 60,
    "Relaxamento": 60,
    "Nevou": 90
};

// --- Horários disponíveis ---
let horarios = [];
for (let h = 8; h <= 20; h++) {
    horarios.push(`${h.toString().padStart(2,'0')}:00`);
    if (h < 20) horarios.push(`${h.toString().padStart(2,'0')}:30`);
}

// --- Impedir seleção de datas passadas ---
const dataInput = document.getElementById("data");
const hoje = new Date().toISOString().split("T")[0];
dataInput.setAttribute("min", hoje);

// --- Função para preencher horários disponíveis por data ---
function preencherHorarios() {
    const horarioSelect = document.getElementById("horario");
    const dataSelecionada = dataInput.value;

    horarioSelect.innerHTML = '<option value="">Selecione</option>';
    if (!dataSelecionada) return;

    const ocupadosPorData = JSON.parse(localStorage.getItem("horariosOcupadosPorData") || "{}");
    const ocupadosHoje = ocupadosPorData[dataSelecionada] || [];

    horarios.forEach(h => {
        const option = document.createElement("option");
        option.value = h;
        option.textContent = h;

        if (ocupadosHoje.includes(h)) {
            option.disabled = true;
            option.textContent += " (indisponível)";
        }

        horarioSelect.appendChild(option);
    });
}

// --- Atualiza horários quando a data muda ---
dataInput.addEventListener("change", preencherHorarios);

// --- Preencher serviço se veio da página principal ---
const urlParams = new URLSearchParams(window.location.search);
const servicoSelecionado = urlParams.get("servico");
if (servicoSelecionado) {
    document.getElementById("servico").value = servicoSelecionado;
}

// --- Agendamento ---
const form = document.getElementById("form-agendamento");
const confirmacao = document.getElementById("confirmacao");

form.addEventListener("submit", function(e){
    e.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const servico = document.getElementById("servico").value;
    const barbeiro = document.getElementById("barbeiro").value;
    const data = document.getElementById("data").value;
    const horario = document.getElementById("horario").value;

    if (!nome || !servico || !barbeiro || !data || !horario) {
        alert("Por favor, preencha todos os campos!");
        return;
    }

    const valor = servicosValores[servico];

    // Carregar e atualizar horários ocupados
    const ocupadosPorData = JSON.parse(localStorage.getItem("horariosOcupadosPorData") || "{}");
    ocupadosPorData[data] = ocupadosPorData[data] || [];

    if (ocupadosPorData[data].includes(horario)) {
        alert("Esse horário já foi agendado para esta data!");
        preencherHorarios();
        return;
    }

    ocupadosPorData[data].push(horario);
    localStorage.setItem("horariosOcupadosPorData", JSON.stringify(ocupadosPorData));

    confirmacao.textContent = `✅ Agendamento confirmado!
Nome: ${nome}, Serviço: ${servico} (R$${valor}),
Barbeiro: ${barbeiro}, Data: ${data.split('-').reverse().join('/')}, Horário: ${horario}`;

    form.reset();
    if (servicoSelecionado) document.getElementById("servico").value = servicoSelecionado;
    preencherHorarios();
});

// Inicializa horários
preencherHorarios();


