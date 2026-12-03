let spendingChart = null;

/* ===== Currency ===== */

function formatCurrency(amount) {
    return amount.toLocaleString("ru-KZ") + " ₸";
}

/* ===== Summary ===== */

function updateSummary() {
    const transactions = getTransactions();

    let income = 0;
    let expenses = 0;

    transactions.forEach(transaction => {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else if (transaction.type === "expense") {
            expenses += transaction.amount;
        }
    });

    const balance = income - expenses;

    document.getElementById("total-balance").textContent =
        formatCurrency(balance);

    document.getElementById("total-income").textContent =
        formatCurrency(income);

    document.getElementById("total-expenses").textContent =
        formatCurrency(expenses);
}

/* ===== Spending Chart ===== */

function renderSpendingChart() {
    const transactions = getTransactions();

    const expensesByCategory = {};

    transactions.forEach(transaction => {
        if (transaction.type === "expense") {
            const category = transaction.category;

            expensesByCategory[category] =
                (expensesByCategory[category] || 0)
                + transaction.amount;
        }
    });

    const labels = Object.keys(expensesByCategory)
        .map(category => t(category));

    const values = Object.values(expensesByCategory);

    // Update existing chart
    if (spendingChart) {
        spendingChart.data.labels = labels;
        spendingChart.data.datasets[0].data = values;
        spendingChart.data.datasets[0].label =
            t("totalExpenses");

        spendingChart.update();
        return;
    }

    const canvas = document.getElementById("spending-chart");

    spendingChart = new Chart(canvas, {
        type: "bar",

        data: {
            labels: labels,

            datasets: [
                {
                    label: t("totalExpenses"),
                    data: values,
                    backgroundColor: "#237653",
                    borderRadius: 6,
                    maxBarThickness: 60,
                },
            ],
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false,
                },
            },

            scales: {
                y: {
                    beginAtZero: true,

                    ticks: {
                        callback: value => formatCurrency(value),
                    },
                },

                x: {
                    grid: {
                        display: false,
                    },
                },
            },
        },
    });
}

/* ===== Recent Transactions ===== */

function renderRecentTransactions() {
    const transactions = getTransactions();

    const container =
        document.getElementById("recent-transactions");

    container.innerHTML = "";

    const recentTransactions = [...transactions]
        .reverse()
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5);

    if (recentTransactions.length === 0) {
        const emptyState = document.createElement("p");

        emptyState.className = "empty-state";
        emptyState.textContent = t("noTransactions");

        container.appendChild(emptyState);
        return;
    }

    recentTransactions.forEach(transaction => {
        const item = document.createElement("div");
        item.className = "transaction-item";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = transaction.title;

        const details = document.createElement("p");

        details.textContent =
            `${t(transaction.category)} · ${transaction.date}`;

        info.append(title, details);

        const amount = document.createElement("span");

        amount.className =
            `transaction-amount ${transaction.type}`;

        const sign =
            transaction.type === "income" ? "+" : "-";

        amount.textContent =
            sign + formatCurrency(transaction.amount);

        item.append(info, amount);
        container.appendChild(item);
    });
}

/* ===== Language Update ===== */

document.addEventListener("languageChanged", () => {
    renderSpendingChart();
    renderRecentTransactions();
});

/* ===== Initialization ===== */

updateSummary();
renderSpendingChart();
renderRecentTransactions();