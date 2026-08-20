// Find the things we need from register.html
const form = document.getElementById("registerForm");
const message = document.getElementById("message");

// "submit" happens when the user clicks Create Account
form.addEventListener("submit", async (event) => {
  // Stop the browser from reloading the page, which is what forms
  // normally do. We want to send the data with fetch() instead.
  event.preventDefault();

  // Read what the user typed
  const username = document.getElementById("username").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  try {
    // Send the data to our Express server.
    // Note the address is just "/api/auth/register" - no http://localhost:3000,
    // because the page and the server are at the same address.
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password, confirmPassword }),
    });

    // Turn the server's JSON answer into a normal JavaScript object
    const data = await response.json();

    // response.ok is true when the status is 200-299
    if (!response.ok) {
      message.textContent = data.message;
      message.className = "error";
      return;
    }

    message.textContent = "Account created. Taking you to login...";
    message.className = "success";

    // Wait a moment so the user can read the message, then go to login
    setTimeout(() => {
      window.location.href = "/login.html";
    }, 1000);
  } catch (error) {
    message.textContent = "Could not reach the server";
    message.className = "error";
  }
});