/* ===== Ключи LocalStorage ===== */
const USERS_KEY = "finance_users";
const CURRENT_USER_KEY = "finance_current_user";

/* ===== Работа с хранилищем ===== */

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function getUsers() {
  return readJSON(USERS_KEY, []);
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function setCurrentUser(userId) {
  localStorage.setItem(CURRENT_USER_KEY, userId);
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function findUserByEmail(email) {
  const normalized = normalizeEmail(email);
  return getUsers().find(function (user) {
    return user.email === normalized;
  });
}

function generateUserId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/* ===== Хеширование пароля ===== */

// Превращает массив байтов в строку из букв и цифр: [255, 1] -> "ff01"
function bytesToHex(bytes) {
  return Array.from(bytes)
    .map(function (byte) {
      return byte.toString(16).padStart(2, "0");
    })
    .join("");
}

// Случайная "соль": у каждого пользователя своя
function generateSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

// SHA-256 от (соль + пароль). Функция асинхронная, поэтому возвращает Promise
async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(salt + password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return bytesToHex(new Uint8Array(hashBuffer));
}

function isCryptoAvailable() {
  return Boolean(window.crypto && window.crypto.subtle);
}

/* ===== Проверки ===== */

function validateName(name) {
  if (name.trim() === "") return "Введите имя.";
  if (name.trim().length < 2) return "Имя слишком короткое.";
  return "";
}

function validateEmail(email) {
  const value = email.trim();
  if (value === "") return "Введите email.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "Введите корректный email, например name@example.com.";
  }
  return "";
}

function validatePassword(password) {
  if (password.length < 8) return "Пароль должен быть не короче 8 символов.";
  if (!/[A-Za-zА-Яа-яЁё]/.test(password)) return "Добавьте хотя бы одну букву.";
  if (!/[0-9]/.test(password)) return "Добавьте хотя бы одну цифру.";
  return "";
}

// 1 = слабый, 2 = средний, 3 = сильный
function getPasswordStrength(password) {
  if (validatePassword(password) !== "") return 1;
  const hasSpecial = /[^A-Za-zА-Яа-яЁё0-9]/.test(password);
  if (password.length >= 12 || hasSpecial) return 3;
  return 2;
}

/* ===== Показ ошибок ===== */

function setFieldError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const errorEl = document.getElementById(errorId);
  const field = input.closest(".auth-field");

  if (message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    field.classList.add("auth-field--invalid");
  } else {
    errorEl.textContent = "";
    errorEl.hidden = true;
    field.classList.remove("auth-field--invalid");
  }
}

function showFormError(elementId, message) {
  const el = document.getElementById(elementId);
  el.textContent = message;
  el.hidden = false;
}

function hideFormError(elementId) {
  const el = document.getElementById(elementId);
  el.textContent = "";
  el.hidden = true;
}

/* ===== Кнопки «Показать / Скрыть» пароль ===== */

function initPasswordToggles() {
  document.querySelectorAll("[data-toggle-for]").forEach(function (button) {
    if (button.dataset.bound === "1") return; // уже подключена
    button.dataset.bound = "1";

    button.addEventListener("click", function () {
      const input = document.getElementById(button.dataset.toggleFor);
      const isHidden = input.type === "password";

      input.type = isHidden ? "text" : "password";
      button.textContent = isHidden ? "Скрыть" : "Показать";
      button.setAttribute("aria-label", isHidden ? "Скрыть пароль" : "Показать пароль");
    });
  });
}

/* ===== Индикатор надёжности ===== */

const STRENGTH_LABELS = { 1: "Слабый", 2: "Средний", 3: "Сильный" };

function bindStrengthMeter(inputId, meterId, labelId) {
  const input = document.getElementById(inputId);
  const meter = document.getElementById(meterId);
  const label = document.getElementById(labelId);
  if (!input || !meter) return;

  input.addEventListener("input", function () {
    if (input.value === "") {
      meter.hidden = true;
      return;
    }
    const level = getPasswordStrength(input.value);
    meter.hidden = false;
    meter.dataset.level = level;
    label.textContent = STRENGTH_LABELS[level];
  });
}

/* ===== Регистрация ===== */

function initRegisterForm() {
  const form = document.getElementById("register-form");
  if (!form) return; // мы не на странице регистрации

  const nameInput = document.getElementById("reg-name");
  const emailInput = document.getElementById("reg-email");
  const passwordInput = document.getElementById("reg-password");
  const confirmInput = document.getElementById("reg-confirm");
  const submitBtn = document.getElementById("register-btn");

  bindStrengthMeter("reg-password", "reg-strength", "reg-strength-label");

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    hideFormError("register-error");

    const name = nameInput.value.trim();
    const email = normalizeEmail(emailInput.value);
    const password = passwordInput.value;
    const confirm = confirmInput.value;

    // 1. Проверяем все поля и показываем ошибки сразу везде, где они есть
    const nameError = validateName(name);
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    const confirmError = password !== confirm ? "Пароли не совпадают." : "";

    setFieldError("reg-name", "reg-name-error", nameError);
    setFieldError("reg-email", "reg-email-error", emailError);
    setFieldError("reg-password", "reg-password-error", passwordError);
    setFieldError("reg-confirm", "reg-confirm-error", confirmError);

    if (nameError || emailError || passwordError || confirmError) return;

    // 2. Такой email уже есть?
    if (findUserByEmail(email)) {
      setFieldError("reg-email", "reg-email-error", "Аккаунт с таким email уже существует.");
      return;
    }

    // 3. Хеширование недоступно? (см. примечание в инструкции)
    if (!isCryptoAvailable()) {
      showFormError(
        "register-error",
        "Браузер блокирует шифрование на этой странице. Откройте проект через Live Server."
      );
      return;
    }

    // 4. Создаём пользователя
    submitBtn.disabled = true;
    try {
      const salt = generateSalt();
      const passwordHash = await hashPassword(password, salt);

      const user = {
        id: generateUserId(),
        name: name,
        email: email,
        salt: salt,
        passwordHash: passwordHash,
        createdAt: new Date().toISOString(),
      };

      const users = getUsers();
      users.push(user);
      saveUsers(users);
      setCurrentUser(user.id);

      window.location.href = "index.html";
    } catch (error) {
      showFormError("register-error", "Не удалось создать аккаунт. Попробуйте ещё раз.");
      submitBtn.disabled = false;
    }
  });
}
/* ===== Текущий пользователь ===== */

function getCurrentUserId() {
  return localStorage.getItem(CURRENT_USER_KEY);
}

// Возвращает объект текущего пользователя или null, если никто не вошёл
function getCurrentUser() {
  const id = getCurrentUserId();
  if (!id) return null;

  const user = getUsers().find(function (u) {
    return u.id === id;
  });
  return user || null;
}

function logout() {
  localStorage.removeItem(CURRENT_USER_KEY);
  window.location.href = "login.html";
}

/* ===== Вход ===== */

function initLoginForm() {
  const form = document.getElementById("login-form");
  if (!form) return; // мы не на странице входа

  const emailInput = document.getElementById("login-email");
  const passwordInput = document.getElementById("login-password");
  const submitBtn = document.getElementById("login-btn");

  const GENERIC_ERROR = "Неверный email или пароль.";

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    hideFormError("login-error");

    const email = normalizeEmail(emailInput.value);
    const password = passwordInput.value;

    if (email === "" || password === "") {
      showFormError("login-error", "Введите email и пароль.");
      return;
    }

    if (!isCryptoAvailable()) {
      showFormError(
        "login-error",
        "Браузер блокирует шифрование на этой странице. Откройте проект через Live Server."
      );
      return;
    }

    submitBtn.disabled = true;
    try {
      const user = findUserByEmail(email);

      // Если пользователя нет, всё равно считаем хеш, чтобы ответ не выдавал,
      // существует ли такой email
      const salt = user ? user.salt : generateSalt();
      const hash = await hashPassword(password, salt);

      if (!user || hash !== user.passwordHash) {
        showFormError("login-error", GENERIC_ERROR);
        submitBtn.disabled = false;
        return;
      }

      setCurrentUser(user.id);
      window.location.href = "index.html";
    } catch (error) {
      showFormError("login-error", "Не удалось выполнить вход. Попробуйте ещё раз.");
      submitBtn.disabled = false;
    }
  });
}

/* ===== Выход (кнопка на странице профиля) ===== */

function initLogoutButtons() {
  const button = document.getElementById("profile-logout-btn");
  if (button) {
    button.addEventListener("click", logout);
  }
}

/* ===== Профиль ===== */

function showFormSuccess(elementId, message) {
  const el = document.getElementById(elementId);
  el.textContent = message;
  el.hidden = false;
}

// Заменяет пользователя в списке на обновлённый объект и сохраняет
function updateUser(updatedUser) {
  const users = getUsers().map(function (u) {
    return u.id === updatedUser.id ? updatedUser : u;
  });
  saveUsers(users);
}

function initProfilePage() {
  const profileForm = document.getElementById("profile-form");
  const passwordForm = document.getElementById("password-form");
  if (!profileForm || !passwordForm) return; // мы не на странице профиля

  const user = getCurrentUser();
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  /* --- Подставляем данные --- */
  const nameInput = document.getElementById("profile-name");
  const emailInput = document.getElementById("profile-email");
  const createdEl = document.getElementById("profile-created");

  nameInput.value = user.name;
  emailInput.value = user.email;
  createdEl.textContent = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("ru-RU")
    : "—";

  /* --- Смена имени --- */
  profileForm.addEventListener("submit", function (event) {
    event.preventDefault();
    document.getElementById("profile-success").hidden = true;

    const name = nameInput.value.trim();
    const nameError = validateName(name);
    setFieldError("profile-name", "profile-name-error", nameError);
    if (nameError) return;

    const current = getCurrentUser();
    updateUser({ ...current, name: name });

    showFormSuccess("profile-success", "Имя сохранено.");
  });

  /* --- Смена пароля --- */
  const oldInput = document.getElementById("pw-old");
  const newInput = document.getElementById("pw-new");
  const confirmInput = document.getElementById("pw-confirm");

  bindStrengthMeter("pw-new", "pw-strength", "pw-strength-label");

  passwordForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    document.getElementById("password-success").hidden = true;

    const oldPassword = oldInput.value;
    const newPassword = newInput.value;
    const confirm = confirmInput.value;

    // 1. Проверяем поля
    const oldError = oldPassword === "" ? "Введите текущий пароль." : "";
    let newError = validatePassword(newPassword);
    if (!newError && newPassword === oldPassword) {
      newError = "Новый пароль должен отличаться от текущего.";
    }
    const confirmError = newPassword !== confirm ? "Пароли не совпадают." : "";

    setFieldError("pw-old", "pw-old-error", oldError);
    setFieldError("pw-new", "pw-new-error", newError);
    setFieldError("pw-confirm", "pw-confirm-error", confirmError);

    if (oldError || newError || confirmError) return;

    if (!isCryptoAvailable()) {
      setFieldError(
        "pw-old",
        "pw-old-error",
        "Браузер блокирует шифрование. Откройте проект через Live Server."
      );
      return;
    }

    // 2. Проверяем текущий пароль
    const submitBtn = passwordForm.querySelector("button[type='submit']");
    submitBtn.disabled = true;

    try {
      const current = getCurrentUser();
      const oldHash = await hashPassword(oldPassword, current.salt);

      if (oldHash !== current.passwordHash) {
        setFieldError("pw-old", "pw-old-error", "Текущий пароль указан неверно.");
        submitBtn.disabled = false;
        return;
      }

      // 3. Сохраняем новый пароль с новой солью
      const newSalt = generateSalt();
      const newHash = await hashPassword(newPassword, newSalt);
      updateUser({ ...current, salt: newSalt, passwordHash: newHash });

      passwordForm.reset();
      document.getElementById("pw-strength").hidden = true;
      showFormSuccess("password-success", "Пароль изменён.");
    } catch (error) {
      setFieldError("pw-old", "pw-old-error", "Не удалось изменить пароль. Попробуйте ещё раз.");
    }

    submitBtn.disabled = false;
  });
}
/* ===== Защита страниц ===== */

// Возвращает true, если страницу можно показывать
function guardPage() {
  const page = window.location.pathname.split("/").pop() || "index.html";
  const isAuthPage = page === "login.html" || page === "register.html";
  const loggedIn = getCurrentUser() !== null;

  if (!loggedIn && !isAuthPage) {
    window.location.replace("login.html");
    return false;
  }
  if (loggedIn && isAuthPage) {
    window.location.replace("index.html");
    return false;
  }
  return true;
}
/* ===== Меню аккаунта в topbar ===== */

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(function (part) {
      return part[0];
    })
    .join("")
    .toUpperCase();
}

function initUserMenu() {
  const menu = document.getElementById("user-menu");
  if (!menu) return;

  const user = getCurrentUser();
  if (!user) return;

  document.getElementById("user-initials").textContent = getInitials(user.name);
  document.getElementById("user-menu-name").textContent = user.name;
  document.getElementById("user-menu-email").textContent = user.email;
  menu.hidden = false;

  // Не подключаем обработчики второй раз
  if (menu.dataset.bound === "1") return;
  menu.dataset.bound = "1";

  const button = document.getElementById("user-menu-btn");
  const dropdown = document.getElementById("user-menu-dropdown");

  function setOpen(isOpen) {
    dropdown.hidden = !isOpen;
    button.setAttribute("aria-expanded", String(isOpen));
  }

  // Один обработчик на весь документ (делегирование событий)
  document.addEventListener("click", function (event) {
    if (event.target.closest("#user-menu-btn")) {
      setOpen(dropdown.hidden);
      return;
    }
    if (event.target.closest("#logout-btn")) {
      logout();
      return;
    }
    if (!event.target.closest("#user-menu-dropdown")) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setOpen(false);
  });
}
/* ===== Запуск ===== */

function initAuth() {
  if (!guardPage()) return;

  initPasswordToggles();
  initRegisterForm();
  initLoginForm();
  initLogoutButtons();
  initProfilePage();
  initUserMenu();
}

initAuth();
/* ===== Запуск ===== */

function initAuth() {
  if (!guardPage()) return;

  initPasswordToggles();
  initRegisterForm();
  initLoginForm();
  initLogoutButtons();
  initProfilePage();
  initUserMenu();
}

initAuth();