/* ===== Language Management ===== */

const LANGUAGE_KEY = "finance_language";

let currentLanguage = localStorage.getItem(LANGUAGE_KEY) || "en";

if (!TRANSLATIONS[currentLanguage]) {
  currentLanguage = "en";
}

/* ===== Translation Function ===== */

function t(key) {
  return TRANSLATIONS[currentLanguage][key] ?? TRANSLATIONS.en[key] ?? key;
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

document.querySelectorAll(".lang-btn").forEach((button) => {
  button.addEventListener("click", () => {
    applyLanguage(button.dataset.lang);
  });
});

/* ===== Initialization ===== */

applyLanguage(currentLanguage);
