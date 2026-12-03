/* ===== Справочники ===== */
const CATEGORY_LABELS = {
  food: "Еда",
  transport: "Транспорт",
  shopping: "Покупки",
  entertainment: "Развлечения",
  health: "Здоровье",
  education: "Образование",
  housing: "Жильё",
  salary: "Зарплата",
  freelance: "Фриланс",
  other: "Другое",
};

/* ===== Элементы страницы ===== */
const listEl = document.getElementById("transactions-list");
const emptyEl = document.getElementById("empty-state");
const countEl = document.getElementById("tx-count");
const dateInput = document.getElementById("date");
const formEl = document.getElementById("transaction-form");
const idInput = document.getElementById("transaction-id");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const errorEl = document.getElementById("form-error");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const formTitleEl = document.getElementById("form-heading");
const searchInput = document.getElementById("search");
const filterTypeSelect = document.getElementById("filter-type");
const filterCategorySelect = document.getElementById("filter-category");
const filterFromInput = document.getElementById("filter-date-from");
const filterToInput = document.getElementById("filter-date-to");
const sortSelect = document.getElementById("sort");
const resetFiltersBtn = document.getElementById("reset-filters");

/* ===== Состояние ===== */
let transactions = [];

/* ===== Вспомогательные функции ===== */

// Сегодняшняя дата в формате "2026-12-01" по местному времени
function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// 12500 -> "12 500 ₸"
function formatAmount(amount) {
  return new Intl.NumberFormat("ru-RU").format(amount) + " ₸";
}

// "2026-12-01" -> "01.12.2026"
function formatDate(dateString) {
  const [year, month, day] = dateString.split("-");
  return `${day}.${month}.${year}`;
}

/* ===== Поиск, фильтры, сортировка ===== */

// Возвращает новый массив: только подходящие транзакции, уже отсортированные
function getVisibleTransactions() {
  const query = searchInput.value.trim().toLowerCase();
  const type = filterTypeSelect.value;
  const category = filterCategorySelect.value;
  const dateFrom = filterFromInput.value;
  const dateTo = filterToInput.value;
  const sort = sortSelect.value;

  const result = transactions.filter(function (t) {
    if (query !== "" && !t.title.toLowerCase().includes(query)) return false;
    if (type !== "all" && t.type !== type) return false;
    if (category !== "all" && t.category !== category) return false;
    if (dateFrom !== "" && t.date < dateFrom) return false;
    if (dateTo !== "" && t.date > dateTo) return false;
    return true;
  });

  result.sort(function (a, b) {
    switch (sort) {
      case "date-asc":
        return a.date.localeCompare(b.date);
      case "amount-desc":
        return b.amount - a.amount;
      case "amount-asc":
        return a.amount - b.amount;
      default: // "date-desc"
        return b.date.localeCompare(a.date);
    }
  });

  return result;
}
/* ===== Отрисовка ===== */

function createTransactionItem(transaction) {
  const li = document.createElement("li");
  li.className = "tx-item";
  li.dataset.id = transaction.id;

  if (idInput.value === transaction.id) {
    li.classList.add("tx-item--editing");
  }

  const title = document.createElement("div");
  title.className = "tx-item__title";
  title.textContent = transaction.title;

  const meta = document.createElement("div");
  meta.className = "tx-item__meta";

  const categoryName = t(
    Object.hasOwn(CATEGORY_LABELS, transaction.category)
      ? transaction.category
      : "other",
  );

  meta.textContent = `${categoryName} · ${formatDate(transaction.date)}`;

  const amount = document.createElement("div");
  const sign = transaction.type === "income" ? "+" : "−";
  amount.className = `tx-item__amount tx-item__amount--${transaction.type}`;
  amount.textContent = `${sign}${formatAmount(transaction.amount)}`;

  const actions = document.createElement("div");
  actions.className = "tx-item__actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "tx-btn tx-btn--ghost tx-btn--small";
  editBtn.textContent = t("edit");
  editBtn.dataset.action = "edit";

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "tx-btn tx-btn--danger tx-btn--small";
  deleteBtn.textContent = t("delete");
  deleteBtn.dataset.action = "delete";

  actions.append(editBtn, deleteBtn);
  li.append(title, meta, amount, actions);

  return li;
}

function renderTransactions() {
  const visible = getVisibleTransactions();

  listEl.innerHTML = "";

  visible.forEach(function (transaction) {
    listEl.appendChild(createTransactionItem(transaction));
  });

  if (transactions.length === 0) {
    emptyEl.textContent = t("noTransactions");
  } else {
    emptyEl.textContent = t("noResults");
  }

  emptyEl.hidden = visible.length > 0;

  countEl.textContent = t("transactionsCount", {
    visible: visible.length,
    total: transactions.length,
  });
}

/* ===== Форма ===== */

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function showError(message) {
  errorEl.dataset.errorKey = message;
  errorEl.textContent = t(message);
  errorEl.hidden = false;
}

function hideError() {
  delete errorEl.dataset.errorKey;
  errorEl.textContent = "";
  errorEl.hidden = true;
}

// Читаем значения формы и возвращаем объект транзакции
function readFormData() {
  const type = formEl.elements["type"].value;

  return {
    id: idInput.value || generateId(),
    title: titleInput.value.trim(),
    amount: Number(amountInput.value),
    type: type,
    category: categoryInput.value,
    date: dateInput.value,
  };
}

// Возвращает текст ошибки или пустую строку, если всё хорошо
function validateTransaction(data) {
  if (data.title === "") {
    return "errorTitle";
  }

  if (!Number.isFinite(data.amount) || data.amount <= 0) {
    return "errorAmount";
  }

  if (!Number.isInteger(data.amount)) {
    return "errorInteger";
  }

  if (data.date === "") {
    return "errorDate";
  }

  if (data.type !== "income" && data.type !== "expense") {
    return "errorType";
  }

  if (!Object.hasOwn(CATEGORY_LABELS, data.category)) {
    return "errorCategory";
  }

  return "";
}
function resetForm() {
  formEl.reset();
  idInput.value = "";
  dateInput.value = getTodayString();
  hideError();
}

function handleFormSubmit(event) {
  event.preventDefault();

  const data = readFormData();
  const errorMessage = validateTransaction(data);

  if (errorMessage !== "") {
    showError(errorMessage);
    return;
  }

  // Пока только добавление. Редактирование подключим в шаге 3.3
  const isEditing = idInput.value !== "";

  if (isEditing) {
    transactions = transactions.map(function (t) {
      return t.id === data.id ? data : t;
    });
    saveTransactions(transactions);
    stopEditing();
  } else {
    transactions.push(data);
    saveTransactions(transactions);
    resetForm();
    renderTransactions();
  }
}
/* ===== Редактирование и удаление ===== */

function findTransaction(id) {
  return transactions.find(function (t) {
    return t.id === id;
  });
}

// Переключаем форму в режим "Редактирование"
function startEditing(id) {
  const transaction = findTransaction(id);
  if (!transaction) return;

  idInput.value = transaction.id;
  formEl.elements["type"].value = transaction.type;
  titleInput.value = transaction.title;
  amountInput.value = transaction.amount;
  categoryInput.value = transaction.category;
  dateInput.value = transaction.date;

  formTitleEl.dataset.i18n = "editTransaction";
  formTitleEl.textContent = t("editTransaction");

  submitBtn.dataset.i18n = "saveTransaction";
  submitBtn.textContent = t("saveTransaction");
  cancelBtn.hidden = false;
  hideError();

  // Подсвечиваем редактируемую строку
  renderTransactions();

  formEl.scrollIntoView({ behavior: "smooth", block: "start" });
  titleInput.focus();
}

// Возвращаем форму в режим "Добавление"
function stopEditing() {
  resetForm();
  formTitleEl.dataset.i18n = "newTransaction";
  formTitleEl.textContent = t("newTransaction");

  submitBtn.dataset.i18n = "addTransaction";
  submitBtn.textContent = t("addTransaction");
  cancelBtn.hidden = true;
  renderTransactions();
}

function deleteTransaction(id) {
  const transaction = findTransaction(id);
  if (!transaction) return;

  const confirmed = confirm(
    t("confirmDelete", {
      title: transaction.title,
    }),
  );
  if (!confirmed) return;

  transactions = transactions.filter(function (t) {
    return t.id !== id;
  });
  saveTransactions(transactions);

  // Если удалили ту, что сейчас редактируется, выходим из режима редактирования
  if (idInput.value === id) {
    stopEditing();
  } else {
    renderTransactions();
  }
}

// Один обработчик на весь список (делегирование событий)
function handleListClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const item = button.closest(".tx-item");
  const id = item.dataset.id;

  if (button.dataset.action === "edit") {
    startEditing(id);
  } else if (button.dataset.action === "delete") {
    deleteTransaction(id);
  }
}
function resetFilters() {
  searchInput.value = "";
  filterTypeSelect.value = "all";
  filterCategorySelect.value = "all";
  filterFromInput.value = "";
  filterToInput.value = "";
  sortSelect.value = "date-desc";
  renderTransactions();
}
/* ===== Запуск ===== */
function init() {
  transactions = getTransactions();
  dateInput.value = getTodayString();
  renderTransactions();

  formEl.addEventListener("submit", handleFormSubmit);
  listEl.addEventListener("click", handleListClick);
  cancelBtn.addEventListener("click", stopEditing);

  searchInput.addEventListener("input", renderTransactions);
  [
    filterTypeSelect,
    filterCategorySelect,
    filterFromInput,
    filterToInput,
    sortSelect,
  ].forEach(function (el) {
    el.addEventListener("change", renderTransactions);
  });
  resetFiltersBtn.addEventListener("click", resetFilters);
}
init();

document.addEventListener("languageChanged", () => {
  renderTransactions();

  if (!errorEl.hidden && errorEl.dataset.errorKey) {
    errorEl.textContent = t(errorEl.dataset.errorKey);
  }
});