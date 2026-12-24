const STORAGE_KEY = "minhas-tarefas";
const list = document.getElementById("list");
const input = document.getElementById("text");
const warning = document.getElementById("warning");
const empty = document.getElementById("empty");
const filterButtons = document.querySelectorAll("#filters button");
let tasks = load();
let filter = "todas"; // Não é salvo: volta a "todas" a cada abertura.

// O localStorage pode estar bloqueado; nesse caso o app começa vazio.
function load() {
  try {
    return parseTasks(localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

// Chamada só quando o usuário muda algo.
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    warning.hidden = true;
  } catch {
    warning.textContent = "Não foi possível salvar. As tarefas serão perdidas ao fechar a página.";
    warning.hidden = false;
  }
}

function render() {
  const visible = filterTasks(tasks, filter);
  list.replaceChildren(...visible.map((task) => {
    const li = document.createElement("li");
    li.className = task.done ? "done" : "";

    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = task.done;
    box.onchange = () => { tasks = toggleTask(tasks, task.id); save(); render(); };

    const title = document.createElement("span");
    title.textContent = task.title;

    const del = document.createElement("button");
    del.textContent = "Excluir";
    del.setAttribute("aria-label", `Excluir ${task.title}`);
    del.onclick = () => { tasks = removeTask(tasks, task.id); save(); render(); };

    // Dentro do label, tocar no título também marca a tarefa.
    const label = document.createElement("label");
    label.append(box, title);

    li.append(label, del);
    return li;
  }));
  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  }
  // Aviso só quando há tarefas, mas nenhuma no filtro ativo.
  empty.hidden = tasks.length === 0 || visible.length > 0;
  empty.textContent = empty.hidden ? ""
    : filter === "pendentes" ? "Nenhuma tarefa pendente." : "Nenhuma tarefa concluída.";
  document.getElementById("count").textContent = `Pendentes: ${pendingCount(tasks)}`;
}

document.getElementById("form").onsubmit = (event) => {
  event.preventDefault();
  const updated = addTask(tasks, input.value);
  if (updated !== tasks) {
    tasks = updated;
    // A tarefa nova é pendente e ficaria invisível em "concluidas".
    if (filter === "concluidas") filter = "todas";
    save();
  }
  input.value = "";
  render();
};

for (const button of filterButtons) {
  button.onclick = () => { filter = button.dataset.filter; render(); };
}

render();
