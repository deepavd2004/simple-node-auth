async function checkLogin() {
  const res = await fetch("/api/me");
  const data = await res.json();

  const welcomeText = document.getElementById("welcomeText");

  if (!data.loggedIn) {
    window.location.href = "login.html";
  } else {
    welcomeText.textContent = "Hello, " + data.username + "! You are logged in.";
  }
}

async function logout() {
  await fetch("/api/logout", {
    method: "POST"
  });
  window.location.href = "login.html";
}

document.getElementById("logoutBtn").addEventListener("click", logout);

// On load
checkLogin();
