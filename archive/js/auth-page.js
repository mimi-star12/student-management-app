const authForm = document.getElementById("auth-form");
const loginTab = document.getElementById("login-tab");
const registerTab = document.getElementById("register-tab");
const emailField = document.getElementById("email-field");
const emailInput = document.getElementById("email");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const submitButton = document.getElementById("auth-submit");
const authMessage = document.getElementById("auth-message");

let currentMode = "login";

function showAuthMode(mode) {
  currentMode = mode;
  const registration = mode === "register";

  emailField.hidden = !registration;
  emailInput.required = registration;

  loginTab.classList.toggle("active", !registration);
  registerTab.classList.toggle("active", registration);
  loginTab.setAttribute("aria-selected", !registration);
  registerTab.setAttribute("aria-selected", registration);

  submitButton.textContent = registration
    ? "Зарегистрироваться"
    : "Войти";

  authMessage.textContent = "";
}

loginTab.addEventListener("click", () => showAuthMode("login"));
registerTab.addEventListener("click", () => showAuthMode("register"));

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const username = usernameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const buttonText = submitButton.textContent;

  authMessage.textContent = "";
  submitButton.disabled = true;
  submitButton.textContent = "Подождите...";

  try {
    if (currentMode === "register") {
      await registerUser(username, email, password);
    }

    await loginUser(username, password);
    window.location.href = "table+form.html";
  } catch (error) {
    authMessage.textContent = error.message;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = buttonText;
  }
});

showAuthMode("login");
