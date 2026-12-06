// Список дел: tasks are stored in the browser's localStorage.
const STORAGE_KEY = "spisok-dela-tasks";

const form = document.getElementById("add-form");
const input = document.getElementById("input-box");
const list = document.getElementById("list-container");
const alertBox = document.getElementById("alert");

function loadTasks() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function newId() {
  return window.crypto && crypto.randomUUID
    ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function render() {
  const tasks = loadTasks();
  list.innerHTML = "";

  if (tasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Пока нет задач. Добавьте первую — и сохраните спокойствие.";
    list.appendChild(empty);
    return;
  }

  for (const task of tasks) {
    const li = document.createElement("li");
    if (task.done) li.classList.add("checked");

    const toggleForm = document.createElement("form");
    const textBtn = document.createElement("button");
    textBtn.type = "submit";
    textBtn.className = "task-text";
    textBtn.textContent = task.text;
    toggleForm.appendChild(textBtn);
    toggleForm.addEventListener("submit", (e) => {
      e.preventDefault();
      toggleTask(task.id);
    });

    const deleteForm = document.createElement("form");
    const deleteBtn = document.createElement("button");
    deleteBtn.type = "submit";
    deleteBtn.className = "delete";
    deleteBtn.setAttribute("aria-label", "Удалить");
    deleteBtn.textContent = "×";
    deleteForm.appendChild(deleteBtn);
    deleteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      deleteTask(task.id);
    });

    li.append(toggleForm, deleteForm);
    list.appendChild(li);
  }
}

function showAlert(message) {
  alertBox.textContent = message;
  alertBox.hidden = !message;
}

function toggleTask(id) {
  const tasks = loadTasks().map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  saveTasks(tasks);
  render();
}

function deleteTask(id) {
  saveTasks(loadTasks().filter((t) => t.id !== id));
  render();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) {
    showAlert("Нужно что-то написать!");
    return;
  }
  showAlert("");
  const tasks = loadTasks();
  tasks.push({ id: newId(), text, done: false });
  saveTasks(tasks);
  input.value = "";
  input.focus();
  render();
});

render();
