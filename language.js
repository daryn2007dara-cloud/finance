/* ===== Language Management ===== */

const LANGUAGE_KEY = "finance_language";

let currentLanguage = localStorage.getItem(LANGUAGE_KEY) || "en";

if (!TRANSLATIONS[currentLanguage]) {
  currentLanguage = "en";
}

/* ===== Translation Function ===== */

function t(key, params = {}) {
    const translation =
        TRANSLATIONS[currentLanguage][key]
        ?? TRANSLATIONS.en[key]
        ?? key;

    return translation.replace(/\{(\w+)\}/g, (match, name) => {
        return params[name] ?? match;
    });
}

/* ===== Apply Language ===== */

function applyLanguage(language) {
  if (!TRANSLATIONS[language]) return;

  currentLanguage = language;

  document.documentElement.lang = language;

  localStorage.setItem(LANGUAGE_KEY, language);

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });

  document.querySelectorAll(".lang-btn").forEach((button) => {
    const isActive = button.dataset.lang === language;

    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  document.dispatchEvent(
    new CustomEvent("languageChanged", {
      detail: { language },
    }),
  );
}

/* ===== Event Listeners ===== */

document.addEventListener("click", (event) => {
  const button = event.target.closest(".lang-btn");

  if (!button) return;

  const language = button.dataset.lang;

  applyLanguage(language);
});

/* ===== Initialization ===== */

applyLanguage(currentLanguage);

document.documentElement.classList.remove("language-loading");
