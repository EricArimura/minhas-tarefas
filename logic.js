// Regras da lista de tarefas, separadas da tela para poderem ser testadas.
function addTask(tasks, text) {
  const title = String(text).trim();
  if (!title) return tasks;
  const id = tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;
  return [...tasks, { id, title, done: false }];
}

function toggleTask(tasks, id) {
  return tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

function removeTask(tasks, id) {
  return tasks.filter((t) => t.id !== id);
}

function pendingCount(tasks) {
  return tasks.filter((t) => !t.done).length;
}

// Devolve as tarefas do filtro; qualquer outro valor mostra todas.
function filterTasks(tasks, filter) {
  if (filter === "pendentes") return tasks.filter((t) => !t.done);
  if (filter === "concluidas") return tasks.filter((t) => t.done);
  return tasks;
}

// Converte o texto salvo em lista de tarefas, descartando o que for inválido.
function parseTasks(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const ids = new Set();
  return data.filter((t) => {
    const valid = t !== null && typeof t === "object"
      && Number.isInteger(t.id) && t.id > 0
      && typeof t.title === "string" && t.title.trim() !== ""
      && typeof t.done === "boolean";
    // Com id repetido, fica só o primeiro.
    if (!valid || ids.has(t.id)) return false;
    ids.add(t.id);
    return true;
  });
}

if (typeof module !== "undefined") {
  module.exports = { addTask, toggleTask, removeTask, pendingCount, parseTasks, filterTasks };
}
