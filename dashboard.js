function formatCurrency(amount) {
  return amount.toLocaleString("ru-KZ") + " ₸";
}

function updateSummary() {
  const transactions = getTransactions();

  let income = 0;
  let expenses = 0;

  transactions.forEach((transaction) => {
    if (transaction.type === "income") {
      income += transaction.amount;
    } else if (transaction.type === "expense") {
      expenses += transaction.amount;
    }
  });

  const balance = income - expenses;

  document.getElementById("total-balance").textContent =
    formatCurrency(balance);

  document.getElementById("total-income").textContent = formatCurrency(income);

  document.getElementById("total-expenses").textContent =
    formatCurrency(expenses);
}

updateSummary();

function renderSpendingChart() {
  const transactions = getTransactions();

  const expensesByCategory = {};

  transactions.forEach((transaction) => {
    if (transaction.type === "expense") {
      const category = transaction.category;

      expensesByCategory[category] =
        (expensesByCategory[category] || 0) + transaction.amount;
    }
  });

  const labels = Object.keys(expensesByCategory);
  const values = Object.values(expensesByCategory);

  const canvas = document.getElementById("spending-chart");

  new Chart(canvas, {
    type: "bar",

    data: {
      labels: labels,
      datasets: [
        {
          label: "Expenses",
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
            callback: (value) => formatCurrency(value),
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

renderSpendingChart();

function renderRecentTransactions() {
    const transactions = getTransactions();

    const container = document.getElementById("recent-transactions");

    container.innerHTML = "";

    const recentTransactions = [...transactions]
        .reverse()
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5);

    if (recentTransactions.length === 0) {
        container.innerHTML = `
            <p class="empty-state">No transactions yet</p>
        `;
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
            `${transaction.category} · ${transaction.date}`;

        info.append(title, details);

        const amount = document.createElement("span");
        amount.className = `transaction-amount ${transaction.type}`;

        const sign = transaction.type === "income" ? "+" : "-";

        amount.textContent =
            sign + formatCurrency(transaction.amount);

        item.append(info, amount);
        container.appendChild(item);
    });
}

renderRecentTransactions();