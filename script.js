
// ==========================================
// WEBMASTER — ГЛАВНЫЙ JAVASCRIPT
// Чистый Vanilla JavaScript
// ==========================================

// Получение данных из LocalStorage
function loadData(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data === null ? fallback : JSON.parse(data);
    } catch (error) {
        console.error("Ошибка загрузки:", error);
        return fallback;
    }
}

// Сохранение данных
function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Основные данные приложения
let tasks = loadData("wm_tasks", []);
let notes = loadData("wm_notes", []);
let finances = loadData("wm_finances", []);

let profile = loadData("wm_profile", {
    name: "Пользователь",
    email: "",
    about: ""
});

let currentFilter = "all";

// Генерация уникального ID
function createId() {
    return Date.now().toString(36) +
        Math.random().toString(36).slice(2);
}

// Безопасное создание элемента с текстом
function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
}

// ==========================================
// ПЕРЕКЛЮЧЕНИЕ СТРАНИЦ
// ==========================================

const pageNames = {
    home: "Главная",
    tasks: "Мои задачи",
    notes: "Мои заметки",
    finance: "Мои финансы",
    calculator: "Калькулятор",
    profile: "Мой профиль"
};

function goPage(page) {
    if (!pageNames[page]) return;

    document.querySelectorAll(".page").forEach(section => {
        section.classList.remove("active");
    });

    const selectedPage = document.getElementById(page);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });

    document.getElementById("pageTitle").textContent =
        pageNames[page];

    if (page === "home") updateDashboard();
    if (page === "tasks") renderTasks();
    if (page === "notes") renderNotes();
    if (page === "finance") renderFinances();
}

document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", () => {
        goPage(button.dataset.page);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        goPage(button.dataset.go);
    });
});

// ==========================================
// ДАТА
// ==========================================

function updateDate() {
    const date = new Date();

    document.getElementById("currentDate").textContent =
        date.toLocaleDateString("ru-RU", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });
}

updateDate();

// ==========================================
// ЗАДАЧИ
// ==========================================

const taskForm = document.getElementById("taskForm");

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const input = document.getElementById("taskInput");
    const priority = document.getElementById("taskPriority");

    const name = input.value.trim();

    if (!name) return;

    tasks.unshift({
        id: createId(),
        name: name,
        priority: priority.value,
        completed: false,
        date: new Date().toLocaleDateString("ru-RU")
    });

    saveData("wm_tasks", tasks);

    input.value = "";

    renderTasks();
    updateDashboard();
});

function renderTasks() {
    const list = document.getElementById("taskList");
    list.replaceChildren();

    let filteredTasks = tasks;

    if (currentFilter === "active") {
        filteredTasks = tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    if (filteredTasks.length === 0) {
        list.appendChild(
            createElement("p", "empty", "Задач пока нет. Добавьте новую задачу!")
        );
        return;
    }

    filteredTasks.forEach(task => {
        const item = createElement("div", "task-item");
        const left = createElement("div", "task-left");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Выполнить задачу");

        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;

            saveData("wm_tasks", tasks);
            renderTasks();
            updateDashboard();
        });

        const content = createElement("div");
        const name = createElement(
            "div",
            "task-name" + (task.completed ? " done" : ""),
            task.name
        );

        const date = createElement(
            "small",
            "",
            "Добавлено: " + task.date
        );

        content.append(name, date);

        const priority = createElement(
            "span",
            "priority",
            task.priority
        );

        priority.classList.add(task.priority);

        left.append(checkbox, content, priority);

        const deleteButton = createElement(
            "button",
            "delete-btn",
            "🗑"
        );

        deleteButton.addEventListener("click", () => {
            if (!confirm("Удалить эту задачу?")) return;

            tasks = tasks.filter(item => item.id !== task.id);

            saveData("wm_tasks", tasks);
            renderTasks();
            updateDashboard();
        });

        item.append(left, deleteButton);
        list.appendChild(item);
    });
}

// Фильтрация задач
document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();
    });
});

// Быстрое добавление задачи
function quickTask() {
    goPage("tasks");
    document.getElementById("taskInput").focus();
}

// ==========================================
// ЗАМЕТКИ
// ==========================================

const noteForm = document.getElementById("noteForm");

noteForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("noteTitle").value.trim();
    const text = document.getElementById("noteText").value.trim();

    if (!title || !text) return;

    notes.unshift({
        id: createId(),
        title: title,
        text: text,
        date: new Date().toLocaleString("ru-RU")
    });

    saveData("wm_notes", notes);

    noteForm.reset();

    renderNotes();
    updateDashboard();
});

function renderNotes() {
    const list = document.getElementById("notesList");
    list.replaceChildren();

    if (notes.length === 0) {
        list.appendChild(
            createElement("p", "empty", "У вас пока нет заметок.")
        );
        return;
    }

    notes.forEach(note => {
        const card = createElement("div", "note-card");

        const title = createElement("h3", "", note.title);
        const text = createElement("p", "", note.text);
        const date = createElement("small", "", note.date);

        const deleteButton = createElement(
            "button",
            "delete-btn",
            "Удалить заметку"
        );

        deleteButton.addEventListener("click", () => {
            if (!confirm("Удалить заметку?")) return;

            notes = notes.filter(item => item.id !== note.id);

            saveData("wm_notes", notes);
            renderNotes();
            updateDashboard();
        });

        card.append(title, text, date, deleteButton);
        list.appendChild(card);
    });
}

function quickNote() {
    goPage("notes");
    document.getElementById("noteTitle").focus();
}

// ==========================================
// ФИНАНСЫ
// ==========================================

const financeForm = document.getElementById("financeForm");

financeForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("financeName").value.trim();
    const amount = Number(
        document.getElementById("financeAmount").value
    );
    const type = document.getElementById("financeType").value;

    if (!name || !Number.isFinite(amount) || amount <= 0) {
        alert("Введите правильное название и сумму!");
        return;
    }

    finances.unshift({
        id: createId(),
        name: name,
        amount: amount,
        type: type,
        date: new Date().toLocaleString("ru-RU")
    });

    saveData("wm_finances", finances);

    financeForm.reset();

    renderFinances();
    updateDashboard();
});

function formatMoney(amount) {
    return new Intl.NumberFormat("ru-RU", {
        maximumFractionDigits: 2
    }).format(amount) + " сом";
}

function renderFinances() {
    const list = document.getElementById("financeList");
    list.replaceChildren();

    const income = finances
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = finances
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = income - expense;

    document.getElementById("incomeTotal").textContent =
        formatMoney(income);

    document.getElementById("expenseTotal").textContent =
        formatMoney(expense);

    document.getElementById("financeBalance").textContent =
        formatMoney(balance);

    if (finances.length === 0) {
        list.appendChild(
            createElement("p", "empty", "История операций пуста.")
        );
        return;
    }

    finances.forEach(operation => {
        const row = createElement("div", "operation");

        const info = createElement("div");
        const name = createElement(
            "div",
            "operation-name",
            operation.name
        );

        const date = createElement(
            "div",
            "operation-date",
            operation.date
        );

        info.append(name, date);

        const amount = createElement(
            "span",
            operation.type === "income"
                ? "amount-income"
                : "amount-expense",
            (operation.type === "income" ? "+" : "-") +
            formatMoney(operation.amount)
        );

        const deleteButton = createElement(
            "button",
            "delete-btn",
            "🗑"
        );

        deleteButton.addEventListener("click", () => {
            if (!confirm("Удалить эту операцию?")) return;

            finances = finances.filter(
                item => item.id !== operation.id
            );

            saveData("wm_finances", finances);
            renderFinances();
            updateDashboard();
        });

        row.append(info, amount, deleteButton);
        list.appendChild(row);
    });
}

// ==========================================
// КАЛЬКУЛЯТОР
// Безопасный разбор арифметических выражений
// ==========================================

const display = document.getElementById("calcDisplay");
let calcExpression = "";

function calculateExpression(expression) {
    const tokens = expression.match(
        /(?:\d+(?:\.\d*)?|\.\d+)|[+\-*/()%]/g
    );

    if (!tokens || tokens.join("") !== expression) {
        throw new Error("Некорректное выражение");
    }

    let position = 0;

    function parseExpression() {
        let value = parseTerm();

        while (
            tokens[position] === "+" ||
            tokens[position] === "-"
        ) {
            const operator = tokens[position++];

            const right = parseTerm();

            value = operator === "+"
                ? value + right
                : value - right;
        }

        return value;
    }

    function parseTerm() {
        let value = parseFactor();

        while (
            tokens[position] === "*" ||
            tokens[position] === "/" ||
            tokens[position] === "%"
        ) {
            const operator = tokens[position++];
            const right = parseFactor();

            if (operator === "*") value *= right;

            if (operator === "/") {
                if (right === 0) throw new Error("Деление на ноль");
                value /= right;
            }

            if (operator === "%") {
                if (right === 0) throw new Error("Деление на ноль");
                value %= right;
            }
        }

        return value;
    }

    function parseFactor() {
        if (tokens[position] === "+") {
            position++;
            return parseFactor();
        }

        if (tokens[position] === "-") {
            position++;
            return -parseFactor();
        }

        if (tokens[position] === "(") {
            position++;

            const value = parseExpression();

            if (tokens[position] !== ")") {
                throw new Error("Нет закрывающей скобки");
            }

            position++;
            return value;
        }

        const token = tokens[position++];

        if (!token || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) {
            throw new Error("Некорректное число");
        }

        return Number(token);
    }

    const result = parseExpression();

    if (position !== tokens.length || !Number.isFinite(result)) {
        throw new Error("Ошибка вычисления");
    }

    return result;
}

document.querySelector(".calc-buttons").addEventListener(
    "click",
    function(event) {
        const button = event.target.closest("button");

        if (!button) return;

        if (button.dataset.calc === "clear") {
            calcExpression = "";
            display.value = "0";
            return;
        }

        if (button.dataset.calc === "delete") {
            calcExpression = calcExpression.slice(0, -1);
            display.value = calcExpression || "0";
            return;
        }

        if (button.dataset.calc === "equal") {
            try {
                const result = calculateExpression(calcExpression);

                calcExpression = String(
                    Number(result.toPrecision(12))
                );

                display.value = calcExpression;
            } catch (error) {
                display.value = "Ошибка";
                calcExpression = "";
            }

            return;
        }

        const value = button.dataset.value;

        if (!value) return;

        if (display.value === "Ошибка") {
            calcExpression = "";
        }

        calcExpression += value;
        display.value = calcExpression;
    }
);

// ==========================================
// ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ
// ==========================================

function renderProfile() {
    document.getElementById("profileName").value =
        profile.name || "";

    document.getElementById("profileEmail").value =
        profile.email || "";

    document.getElementById("profileAbout").value =
        profile.about || "";

    document.getElementById("profileDisplayName").textContent =
        profile.name || "Пользователь";

    document.getElementById("sideName").textContent =
        profile.name || "Пользователь";

    document.getElementById("welcomeName").textContent =
        profile.name || "Пользователь";

    const initial = (profile.name || "W").trim().charAt(0).toUpperCase() || "W";

    document.querySelector(".avatar").textContent = initial;
    document.querySelector(".top-avatar").textContent = initial;
    document.querySelector(".profile-avatar").textContent = initial;
}

document.getElementById("profileForm").addEventListener(
    "submit",
    function(event) {
        event.preventDefault();

        profile = {
            name: document.getElementById("profileName").value.trim(),
            email: document.getElementById("profileEmail").value.trim(),
            about: document.getElementById("profileAbout").value.trim()
        };

        if (!profile.name) {
            alert("Введите ваше имя!");
            return;
        }

        saveData("wm_profile", profile);

        renderProfile();

        alert("Профиль успешно сохранён!");
    }
);

// ==========================================
// ГЛАВНАЯ ПАНЕЛЬ
// ==========================================

function updateDashboard() {
    const completed = tasks.filter(task => task.completed).length;

    const income = finances
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = finances
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = income - expense;

    document.getElementById("totalTasks").textContent =
        tasks.length;

    document.getElementById("completedTasks").textContent =
        completed;

    document.getElementById("totalNotes").textContent =
        notes.length;

    document.getElementById("totalBalance").textContent =
        formatMoney(balance);

    const percentage = tasks.length > 0
        ? Math.round((completed / tasks.length) * 100)
        : 0;

    document.getElementById("progressBar").style.width =
        percentage + "%";

    document.getElementById("progressText").textContent =
        "Выполнено " + percentage + "% задач";

    const recent = document.getElementById("recentTasks");
    recent.replaceChildren();

    if (tasks.length === 0) {
        recent.appendChild(
            createElement("p", "empty", "Пока нет задач")
        );
        return;
    }

    tasks.slice(0, 5).forEach(task => {
        const row = createElement("div", "task-item");
        const left = createElement("div", "task-left");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;

            saveData("wm_tasks", tasks);
            updateDashboard();
            renderTasks();
        });

        const name = createElement(
            "span",
            task.completed ? "task-name done" : "task-name",
            task.name
        );

        left.append(checkbox, name);
        row.appendChild(left);
        recent.appendChild(row);
    });
}

// ==========================================
// УДАЛЕНИЕ ВСЕХ ДАННЫХ
// ==========================================

document.getElementById("clearData").addEventListener(
    "click",
    function() {
        const confirmed = confirm(
            "ВНИМАНИЕ! Все задачи, заметки, финансы и профиль будут удалены. Продолжить?"
        );

        if (!confirmed) return;

        tasks = [];
        notes = [];
        finances = [];

        profile = {
            name: "Пользователь",
            email: "",
            about: ""
        };

        saveData("wm_tasks", tasks);
        saveData("wm_notes", notes);
        saveData("wm_finances", finances);
        saveData("wm_profile", profile);

        renderTasks();
        renderNotes();
        renderFinances();
        renderProfile();
        updateDashboard();

        alert("Все данные удалены!");

        goPage("home");
    }
);

// ==========================================
// ЗАПУСК ПРИЛОЖЕНИЯ
// ==========================================

function initializeApp() {
    renderProfile();
    renderTasks();
    renderNotes();
    renderFinances();
    updateDashboard();

    console.log("WebMaster успешно запущен!");
}

initializeApp();
