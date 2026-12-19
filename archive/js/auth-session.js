const logoutButton = document.querySelector("[data-logout]");

if (!getAccessToken() && !getRefreshToken()) {
  window.location.replace("/start.html");
}

document.querySelectorAll("[data-admin-only]").forEach((element) => {
  element.hidden = !isAdmin();
});

logoutButton?.addEventListener("click", async () => {
  logoutButton.disabled = true;

  try {
    await logoutUser();
  } finally {
    window.location.href = "/start.html";
  }
});
