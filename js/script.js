/* ==============================================================
   CADASTRO DE ALUNOS — script.js
   ------------------------------------------------------------
   Este arquivo controla toda a lógica do sistema:
   - Guardar os alunos no localStorage do navegador
   - Cadastrar (Create)
   - Listar / Pesquisar (Read)
   - Editar (Update)
   - Excluir (Delete)

   A ideia é simples: os alunos ficam guardados numa "lista"
   (array) chamada ALUNOS. Toda vez que ela muda, nós:
     1) salvamos no localStorage (para não perder ao fechar)
     2) redesenhamos a lista na tela
   ============================================================== */

// Chave usada para guardar os dados no localStorage
const CHAVE_STORAGE = "alunos-cadastrados";

// Lista de alunos em memória. Cada aluno é um objeto:
// { id, nome, turma, idade }
let ALUNOS = [];

// Guarda o texto digitado na pesquisa
let TERMO_PESQUISA = "";

/* ------------------------------------------------------------
   Referências aos elementos do HTML (pegamos uma vez só)
   ------------------------------------------------------------ */
const form = document.getElementById("form-aluno");
const inputId = document.getElementById("aluno-id");
const inputNome = document.getElementById("nome");
const inputTurma = document.getElementById("turma");
const inputIdade = document.getElementById("idade");
const inputPesquisa = document.getElementById("pesquisa");

const formTitulo = document.getElementById("form-titulo");
const btnSalvar = document.getElementById("btn-salvar");
const btnCancelar = document.getElementById("btn-cancelar");

const listaAlunosDiv = document.getElementById("lista-alunos");
const mensagemVazio = document.getElementById("mensagem-vazio");

/* ==============================================================
   FUNÇÕES DE ARMAZENAMENTO (localStorage)
   ============================================================== */

// Lê os alunos salvos no navegador e coloca na variável ALUNOS
function carregarAlunos() {
  const dados = localStorage.getItem(CHAVE_STORAGE);
  ALUNOS = dados ? JSON.parse(dados) : [];
}

// Salva a variável ALUNOS no navegador
function salvarAlunos() {
  localStorage.setItem(CHAVE_STORAGE, JSON.stringify(ALUNOS));
}

/* ==============================================================
   FUNÇÕES DO CRUD
   ============================================================== */

// CREATE / UPDATE — chamada quando o formulário é enviado
function salvarFormulario(evento) {
  evento.preventDefault(); // evita que a página recarregue

  const id = inputId.value;
  const nome = inputNome.value.trim();
  const turma = inputTurma.value.trim();
  const idade = inputIdade.value;

  if (!nome || !turma || !idade) {
    alert("Preencha todos os campos!");
    return;
  }

  if (id) {
    // Já existe um ID -> estamos EDITANDO um aluno existente
    const aluno = ALUNOS.find((a) => a.id === id);
    aluno.nome = nome;
    aluno.turma = turma;
    aluno.idade = idade;
  } else {
    // Não tem ID -> é um aluno NOVO
    const novoAluno = {
      id: Date.now().toString(), // um id único simples, baseado na hora atual
      nome,
      turma,
      idade,
    };
    ALUNOS.push(novoAluno);
  }

  salvarAlunos();
  limparFormulario();
  renderizarLista();
}

// UPDATE (parte 1) — preenche o formulário com os dados do aluno para edição
function editarAluno(id) {
  const aluno = ALUNOS.find((a) => a.id === id);
  if (!aluno) return;

  inputId.value = aluno.id;
  inputNome.value = aluno.nome;
  inputTurma.value = aluno.turma;
  inputIdade.value = aluno.idade;

  formTitulo.textContent = "Editar Aluno";
  btnSalvar.textContent = "Atualizar";
  btnCancelar.hidden = false;

  // Rola a tela até o formulário, útil no celular
  form.scrollIntoView({ behavior: "smooth" });
}

// DELETE — remove um aluno da lista, com confirmação
function excluirAluno(id) {
  const aluno = ALUNOS.find((a) => a.id === id);
  if (!aluno) return;

  const confirmar = confirm(`Excluir o aluno "${aluno.nome}"?`);
  if (!confirmar) return;

  ALUNOS = ALUNOS.filter((a) => a.id !== id);
  salvarAlunos();
  renderizarLista();
}

// Volta o formulário ao estado inicial (modo "novo aluno")
function limparFormulario() {
  form.reset();
  inputId.value = "";
  formTitulo.textContent = "Novo Aluno";
  btnSalvar.textContent = "Salvar";
  btnCancelar.hidden = true;
}

/* ==============================================================
   READ / PESQUISA — desenhar a lista de alunos na tela
   ============================================================== */
function renderizarLista() {
  // Filtra os alunos conforme o texto digitado na pesquisa
  const termo = TERMO_PESQUISA.toLowerCase();
  const alunosFiltrados = ALUNOS.filter((aluno) => {
    return (
      aluno.nome.toLowerCase().includes(termo) ||
      aluno.turma.toLowerCase().includes(termo)
    );
  });

  // Limpa a lista atual na tela
  listaAlunosDiv.innerHTML = "";

  // Mostra ou esconde a mensagem "nenhum aluno"
  mensagemVazio.hidden = alunosFiltrados.length > 0;

  // Cria um "cartão" de HTML para cada aluno filtrado
  alunosFiltrados.forEach((aluno) => {
    const card = document.createElement("div");
    card.className = "aluno-card";

    card.innerHTML = `
      <div class="aluno-info">
        <strong>${escaparHTML(aluno.nome)}</strong>
        <span>Turma: ${escaparHTML(aluno.turma)} • Idade: ${escaparHTML(aluno.idade)} anos</span>
      </div>
      <div class="aluno-acoes">
        <button class="btn-editar" data-id="${aluno.id}">Editar</button>
        <button class="btn-excluir" data-id="${aluno.id}">Excluir</button>
      </div>
    `;

    listaAlunosDiv.appendChild(card);
  });
}

// Pequena função de segurança: evita que texto digitado
// seja interpretado como código HTML na tela.
function escaparHTML(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

/* ==============================================================
   EVENTOS
   ============================================================== */

// Enviar o formulário (salvar ou atualizar)
form.addEventListener("submit", salvarFormulario);

// Cancelar edição
btnCancelar.addEventListener("click", limparFormulario);

// Pesquisar em tempo real enquanto o usuário digita
inputPesquisa.addEventListener("input", (evento) => {
  TERMO_PESQUISA = evento.target.value;
  renderizarLista();
});

// Clicar em Editar ou Excluir (usamos "delegação de eventos":
// um único listener no container pai cuida de todos os botões)
listaAlunosDiv.addEventListener("click", (evento) => {
  const id = evento.target.dataset.id;
  if (!id) return;

  if (evento.target.classList.contains("btn-editar")) {
    editarAluno(id);
  } else if (evento.target.classList.contains("btn-excluir")) {
    excluirAluno(id);
  }
});

/* ==============================================================
   INICIALIZAÇÃO
   ============================================================== */
carregarAlunos();
renderizarLista();

/* ==============================================================
   PWA — registra o Service Worker (permite instalar o app
   e usá-lo offline). Se o navegador não suportar, ignora.
   ============================================================== */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((erro) => {
      console.log("Falha ao registrar o Service Worker:", erro);
    });
  });
}
