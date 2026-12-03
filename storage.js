const TRANSACTIONS_KEY = "finance_transactions";
const BUDGETS_KEY = "finance_budgets";

// Current user

function getUserStorageKey(key) {
  const userId = localStorage.getItem("finance_current_user");

  if (!userId) {
    return null;
  }

  return `${key}_${userId}`;
}

// Transactions

function getTransactions() {
  const key = getUserStorageKey(TRANSACTIONS_KEY);

  if (!key) return [];

  return JSON.parse(localStorage.getItem(key) || "[]");
}

function saveTransactions(transactions) {
  const key = getUserStorageKey(TRANSACTIONS_KEY);

  if (!key) return;

  localStorage.setItem(key, JSON.stringify(transactions));
}

// Budgets

function getBudgets() {
  const key = getUserStorageKey(BUDGETS_KEY);

  if (!key) return [];

  return JSON.parse(localStorage.getItem(key) || "[]");
}

function saveBudgets(budgets) {
  const key = getUserStorageKey(BUDGETS_KEY);

  if (!key) return;

  localStorage.setItem(key, JSON.stringify(budgets));
}
