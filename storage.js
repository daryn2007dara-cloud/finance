const TRANSACTIONS_KEY = "finance_transactions";
const BUDGETS_KEY = "finance_budgets";

// Transactions

function getTransactions() {
    return JSON.parse(
        localStorage.getItem(TRANSACTIONS_KEY) || "[]"
    );
}

function saveTransactions(transactions) {
    localStorage.setItem(
        TRANSACTIONS_KEY,
        JSON.stringify(transactions)
    );
}

// Budgets

function getBudgets() {
    return JSON.parse(
        localStorage.getItem(BUDGETS_KEY) || "[]"
    );
}

function saveBudgets(budgets) {
    localStorage.setItem(
        BUDGETS_KEY,
        JSON.stringify(budgets)
    );
}