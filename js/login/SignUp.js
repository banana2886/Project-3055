const title = document.querySelector("#login-title");
const intro = document.querySelector("#form-intro");
const modeToggle = document.querySelector("#mode-toggle");
const submitButton = document.querySelector("#submit-button");

let isSignUp = false;
modeToggle.dataset.mode = "login";

modeToggle.addEventListener("click", () => {
  isSignUp = !isSignUp;
  modeToggle.dataset.mode = isSignUp ? "signup" : "login";
  
  title.textContent = isSignUp ? "Create your account" : "Welcome back";
  intro.textContent = isSignUp
    ? "Enter your email to sign up."
    : "Enter your email to continue.";
  modeToggle.textContent = isSignUp ? "Already have an account? Sign in" : "Create an account";
  submitButton.textContent = isSignUp ? "Sign up" : "Continue";
});
