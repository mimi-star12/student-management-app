async function loginUser(username, password) {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      username,
      password
    })
  });

  if (!response.ok) {
    await throwAuthError(response);
  }

  const tokens = await response.json();
  saveTokens(tokens.accessToken, tokens.refreshToken);
}

async function registerUser(username, email, password) {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      username,
      email,
      password
    })
  });

  if (!response.ok) {
    await throwAuthError(response);
  }
}

async function refreshTokens() {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    clearTokens();
    throw new Error("Нужно снова войти в аккаунт");
  }

  const response = await fetch("/api/auth/refresh", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      refreshToken
    })
  });

  if (!response.ok) {
    clearTokens();
    throw new Error("Сессия закончилась. Войдите снова");
  }

  const tokens = await response.json();

  saveTokens(
    tokens.accessToken,
    tokens.refreshToken
  );
}

async function logoutUser() {
  const refreshToken = getRefreshToken();

  try {
    if (refreshToken) {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          refreshToken
        })
      });
    }
  } finally {
    clearTokens();
  }
}

async function throwAuthError(response) {
  let message = `Ошибка авторизации (${response.status})`;

  try {
    const data = await response.json();

    if (typeof data.error === "string") {
      message = data.error;
    } else if (data?.error?.message) {
      message = data.error.message;
    }
  } catch {
    // backend вернул пустой ответ или не JSON
  }

  throw new Error(message);
}
