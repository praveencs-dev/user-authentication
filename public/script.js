// ✅ This runs only on the dashboard page
document.addEventListener("DOMContentLoaded", () => {
  const welcome = document.getElementById("welcome");
  if (welcome) {
    fetch("/api/user")
      .then(res => {
        if (!res.ok) {
          window.location.href = "/login.html"; // redirect if not logged in
        }
        return res.json();
      })
      .then(data => {
        welcome.textContent = `Welcome, ${data.username}! 👋`;
      })
      .catch(() => {
        window.location.href = "/login.html";
      });
  }
});
