const STORAGE_TASKS = "cajas-habitos-tasks";
const STORAGE_STREAK = "cajas-habitos-streak";

const COLUMN_LABELS = {
  pendiente: "Aún no hay cajas aquí. Añade una arriba.",
  hoy: "Arrastra una caja aquí para trabajarla hoy.",
  hecho: "Completa una caja para verla aquí.",
};

let tasks = loadTasks();
let streak = loadStreak();

const columns = {
  pendiente: document.getElementById("col-pendiente"),
  hoy: document.getElementById("col-hoy"),
  hecho: document.getElementById("col-hecho"),
};

const addForm = document.getElementById("add-form");
const addInput = document.getElementById("add-input");
const streakEl = document.getElementById("streak");
const streakCountEl = document.getElementById("streak-count");

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_TASKS)) || [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_TASKS, JSON.stringify(tasks));
}

function loadStreak() {
  let s;
  try {
    s = JSON.parse(localStorage.getItem(STORAGE_STREAK)) || { count: 0, lastDate: null };
  } catch {
    s = { count: 0, lastDate: null };
  }
  if (s.lastDate && s.lastDate !== todayStr() && s.lastDate !== yesterdayStr()) {
    s.count = 0;
  }
  return s;
}

function saveStreak() {
  localStorage.setItem(STORAGE_STREAK, JSON.stringify(streak));
}

function renderStreak() {
  streakCountEl.textContent = streak.count;
}

function bumpStreak() {
  streakEl.classList.remove("bump");
  void streakEl.offsetWidth;
  streakEl.classList.add("bump");
}

function registerCompletion() {
  const today = todayStr();
  if (streak.lastDate === today) return;
  if (streak.lastDate === yesterdayStr()) {
    streak.count += 1;
  } else {
    streak.count = 1;
  }
  streak.lastDate = today;
  saveStreak();
  renderStreak();
  bumpStreak();
  launchConfetti();
}

function createCard(task) {
  const card = document.createElement("div");
  card.className = "card";
  card.draggable = true;
  card.dataset.id = task.id;

  const text = document.createElement("span");
  text.className = "card-text";
  text.textContent = task.text;

  const del = document.createElement("button");
  del.className = "card-delete";
  del.textContent = "×";
  del.title = "Eliminar";
  del.addEventListener("click", () => {
    tasks = tasks.filter((t) => t.id !== task.id);
    saveTasks();
    render();
  });

  card.appendChild(text);
  card.appendChild(del);

  card.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", task.id);
    e.dataTransfer.effectAllowed = "move";
    setTimeout(() => card.classList.add("dragging"), 0);
  });
  card.addEventListener("dragend", () => {
    card.classList.remove("dragging");
  });

  return card;
}

function render() {
  Object.entries(columns).forEach(([status, zone]) => {
    zone.innerHTML = "";
    const items = tasks.filter((t) => t.status === status);
    if (items.length === 0) {
      const hint = document.createElement("div");
      hint.className = "empty-hint";
      hint.textContent = COLUMN_LABELS[status];
      zone.appendChild(hint);
    } else {
      items.forEach((task) => zone.appendChild(createCard(task)));
    }
  });
}

Object.entries(columns).forEach(([status, zone]) => {
  zone.addEventListener("dragover", (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    zone.classList.add("drag-over");
  });
  zone.addEventListener("dragleave", () => {
    zone.classList.remove("drag-over");
  });
  zone.addEventListener("drop", (e) => {
    e.preventDefault();
    zone.classList.remove("drag-over");
    const id = e.dataTransfer.getData("text/plain");
    const task = tasks.find((t) => t.id === id);
    if (!task || task.status === status) return;
    const wasHecho = task.status === "hecho";
    task.status = status;
    saveTasks();
    render();
    if (status === "hecho" && !wasHecho) {
      registerCompletion();
      const card = zone.querySelector(`[data-id="${id}"]`);
      if (card) card.classList.add("just-completed");
    }
  });
});

addForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = addInput.value.trim();
  if (!text) return;
  tasks.push({ id: crypto.randomUUID(), text, status: "pendiente" });
  saveTasks();
  addInput.value = "";
  render();
});

function launchConfetti() {
  const layer = document.getElementById("confetti-layer");
  const colors = ["#e07a3f", "#4f9d69", "#f2c14e", "#5b8bd0", "#c0567a"];
  for (let i = 0; i < 28; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = 1.4 + Math.random() * 1.2 + "s";
    piece.style.opacity = 0.7 + Math.random() * 0.3;
    layer.appendChild(piece);
    piece.addEventListener("animationend", () => piece.remove());
  }
}

render();
renderStreak();
