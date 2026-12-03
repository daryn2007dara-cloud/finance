/* ===== Category Labels ===== */

const BUDGET_CATEGORIES = {
  food: "Food",
  transport: "Transport",
  shopping: "Shopping",
  entertainment: "Entertainment",
  health: "Health",
  education: "Education",
  housing: "Housing",
  other: "Other",
};

/* ===== DOM Elements ===== */

const monthInput = document.getElementById("budget-month");
const budgetForm = document.getElementById("budget-form");
const budgetId = document.getElementById("budget-id");
const categoryInput = document.getElementById("budget-category");
const limitInput = document.getElementById("budget-limit");
const errorElement = document.getElementById("budget-error");
const submitButton = document.getElementById("budget-submit");
const cancelButton = document.getElementById("budget-cancel");
const budgetList = document.getElementById("budget-list");
const budgetEmpty = document.getElementById("budget-empty");

/* ===== Application State ===== */

let budgets = getBudgets();
let transactions = getTransactions();

/* ===== Helper Functions ===== */

function formatCurrency(amount) {
  return amount.toLocaleString("ru-KZ") + " ₸";
}

function getCurrentMonth() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

function getSelectedMonth() {
  return monthInput.value;
}

function getMonthlyBudgets() {
  return budgets.filter((budget) => budget.month === getSelectedMonth());
}

/* ===== Initialization ===== */

monthInput.value = getCurrentMonth();

/* ===== Create Budget ===== */

function handleBudgetSubmit(event) {
  event.preventDefault();

  const id = budgetId.value;
  const category = categoryInput.value;
  const limit = Number(limitInput.value);
  const month = getSelectedMonth();

  errorElement.hidden = true;

  if (
    !month ||
    !BUDGET_CATEGORIES[category] ||
    !Number.isInteger(limit) ||
    limit <= 0
  ) {
    errorElement.dataset.errorKey = "errorBudgetInvalid";
    errorElement.textContent = t("errorBudgetInvalid");
    errorElement.hidden = false;
    return;
  }

  const existingBudget = budgets.find(
    (budget) =>
      budget.category === category &&
      budget.month === month &&
      budget.id !== id,
  );

  if (existingBudget) {
    errorElement.dataset.errorKey = "errorBudgetDuplicate";
    errorElement.textContent = t("errorBudgetDuplicate");
    errorElement.hidden = false;
    return;
  }

  if (id) {
    budgets = budgets.map((budget) =>
      budget.id === id ? { ...budget, category, limit, month } : budget,
    );
  } else {
    budgets.push({
      id: crypto.randomUUID(),
      category,
      limit,
      month,
    });
  }

  saveBudgets(budgets);

  resetBudgetForm();
  updateBudgetSummary();
  renderBudgets();
}

/* ===== Event Listeners ===== */

budgetForm.addEventListener("submit", handleBudgetSubmit);

/* ===== Expense Calculations ===== */

function getCategoryExpenses(category, month) {
  return transactions
    .filter(
      (transaction) =>
        transaction.type === "expense" &&
        transaction.category === category &&
        transaction.date.startsWith(month + "-"),
    )
    .reduce((total, transaction) => total + transaction.amount, 0);
}

function getBudgetStats(budget) {
  const spent = getCategoryExpenses(budget.category, budget.month);

  const remaining = budget.limit - spent;
  const percentage = (spent / budget.limit) * 100;

  let status = "safe";

  if (percentage >= 100) {
    status = "danger";
  } else if (percentage >= 80) {
    status = "warning";
  }

  return {
    spent,
    remaining,
    percentage,
    status,
  };
}

/* ===== Budget Summary ===== */

function updateBudgetSummary() {
  const monthlyBudgets = getMonthlyBudgets();

  const totalBudget = monthlyBudgets.reduce(
    (total, budget) => total + budget.limit,
    0,
  );

  const totalSpent = monthlyBudgets.reduce(
    (total, budget) => total + getBudgetStats(budget).spent,
    0,
  );

  const remaining = totalBudget - totalSpent;

  document.getElementById("total-budget").textContent =
    formatCurrency(totalBudget);

  document.getElementById("budget-spent").textContent =
    formatCurrency(totalSpent);

  const remainingElement = document.getElementById("budget-remaining");

  remainingElement.textContent = formatCurrency(remaining);

  remainingElement.style.color =
    remaining < 0 ? "var(--expense)" : "var(--primary)";
}

updateBudgetSummary();

/* ===== Render Budget Cards ===== */

function renderBudgets() {
  const monthlyBudgets = getMonthlyBudgets();

  budgetList.innerHTML = "";

  budgetEmpty.hidden = monthlyBudgets.length > 0;

  monthlyBudgets.forEach((budget) => {
    const stats = getBudgetStats(budget);

    const card = document.createElement("article");

    card.className = "budget-card";

    card.innerHTML = `
      <div class="budget-card-header">
        <h3>${t(budget.category)}</h3>

        <div class="budget-card-actions">
          <button class="budget-edit">
            ${t("edit")}
          </button>

          <button class="budget-delete">
            ${t("delete")}
          </button>
        </div>
      </div>

      <div class="budget-amounts">
        <div>
          <p>${t("spent")}</p>
          <strong>${formatCurrency(stats.spent)}</strong>
        </div>

        <div>
          <p>${t("budgetLimit")}</p>
          <strong>${formatCurrency(budget.limit)}</strong>
        </div>
      </div>

      <div class="budget-progress">
        <div
          class="budget-progress-fill ${stats.status}"
          style="width: ${Math.min(stats.percentage, 100)}%">
        </div>
      </div>

      <div class="budget-card-footer">
        <span class="${stats.status}">
          ${formatCurrency(Math.abs(stats.remaining))}
          ${t(stats.remaining < 0 ? "overBudget" : "remaining")}
        </span>

        <span>
          ${Math.round(stats.percentage)}%
        </span>
      </div>
    `;

    card.querySelector(".budget-edit").addEventListener("click", () => {
      editBudget(budget.id);
    });

    card.querySelector(".budget-delete").addEventListener("click", () => {
      deleteBudget(budget.id);
    });

    budgetList.appendChild(card);
  });
}

renderBudgets();

/* ===== Edit Budget ===== */

function editBudget(id) {
  const budget = budgets.find((item) => item.id === id);

  if (!budget) return;

  budgetId.value = budget.id;
  categoryInput.value = budget.category;
  limitInput.value = budget.limit;

  submitButton.dataset.i18n = "saveBudget";
  submitButton.textContent = t("saveBudget");

  cancelButton.hidden = false;

  delete errorElement.dataset.errorKey;
  errorElement.textContent = "";
  errorElement.hidden = true;

  const formHeading = document.querySelector(".budget-form-card h2");

  formHeading.dataset.i18n = "editBudget";
  formHeading.textContent = t("editBudget");

  budgetForm.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });
}

function resetBudgetForm() {
  budgetForm.reset();

  budgetId.value = "";

  submitButton.dataset.i18n = "addBudget";
  submitButton.textContent = t("addBudget");

  cancelButton.hidden = true;

  delete errorElement.dataset.errorKey;
  errorElement.textContent = "";
  errorElement.hidden = true;

  const formHeading = document.querySelector(".budget-form-card h2");

  formHeading.dataset.i18n = "createBudget";
  formHeading.textContent = t("createBudget");
}

cancelButton.addEventListener("click", resetBudgetForm);

/* ===== Delete Budget ===== */

function deleteBudget(id) {
  const budget = budgets.find((item) => item.id === id);

  if (!budget) return;

  const confirmed = confirm(
    t("confirmDeleteBudget", {
      category: t(budget.category),
    }),
  );

  if (!confirmed) return;

  budgets = budgets.filter((budget) => budget.id !== id);

  saveBudgets(budgets);

  if (budgetId.value === id) {
    resetBudgetForm();
  }

  updateBudgetSummary();
  renderBudgets();
}

/* ===== Month Selection ===== */

monthInput.addEventListener("change", () => {
  if (!monthInput.value) {
    monthInput.value = getCurrentMonth();
  }

  resetBudgetForm();

  budgets = getBudgets();
  transactions = getTransactions();

  updateBudgetSummary();
  renderBudgets();
});

document.addEventListener("languageChanged", () => {
  renderBudgets();

  if (!errorElement.hidden && errorElement.dataset.errorKey) {
    errorElement.textContent = t(errorElement.dataset.errorKey);
  }
});