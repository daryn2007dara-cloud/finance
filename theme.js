/* ===== Theme Management ===== */

const THEME_KEY = "finance_theme";

const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);

  const isDark = theme === "dark";

  themeIcon.innerHTML = isDark
    ? `<svg width="20" height="20" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="4"/>
        <path d="M12 2v2 M12 20v2 M2 12h2 M20 12h2
                 M4.93 4.93l1.42 1.42
                 M17.65 17.65l1.42 1.42
                 M4.93 19.07l1.42-1.42
                 M17.65 6.35l1.42-1.42"/>
       </svg>`
    : `<svg width="20" height="20" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round">
        <path d="M20.9 13.35A9 9 0 0 1 10.65 3.1
                 9 9 0 1 0 20.9 13.35Z"/>
       </svg>`;

  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode",
  );

  localStorage.setItem(THEME_KEY, theme);
}

/* ===== Load Saved Theme ===== */

const savedTheme = localStorage.getItem(THEME_KEY) || "light";

applyTheme(savedTheme);

/* ===== Toggle Theme ===== */

themeToggle.addEventListener("click", () => {
  const currentTheme = document.documentElement.getAttribute("data-theme");

  const newTheme = currentTheme === "dark" ? "light" : "dark";

  applyTheme(newTheme);
});
