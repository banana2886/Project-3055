(() => {
  const loginForm = document.querySelector("#login-form");
  const title = document.querySelector("#login-title");
  const intro = document.querySelector("#form-intro");
  const modeToggle = document.querySelector("#mode-toggle");

  if (!loginForm || !title || !intro || !modeToggle) { //debugging
    return;
  }

  const getRegisteredEmails = () => { //get email if it already sign up
    const storedEmails = JSON.parse(localStorage.getItem("userEmail") || "[]");
    const emailValues = Array.isArray(storedEmails)
      ? storedEmails
      : Object.values(storedEmails && typeof storedEmails === "object" ? storedEmails : {});

    return emailValues
      .filter((email) => typeof email === "string")
      .map((email) => email.trim().toLowerCase());
  };

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const emailInput = loginForm.querySelector("#email"); //check if email is real
    if (!emailInput.checkValidity()) {
      emailInput.reportValidity();
      return;
    }

    const email = emailInput.value.trim().toLowerCase();
    const isSignUp = modeToggle.dataset.mode === "signup";
    let registeredEmails;

    try { //debugging if unable to read local storage
      registeredEmails = getRegisteredEmails();
    } catch (error) {
      intro.textContent = "Could not read saved accounts in this browser.";
      console.error("Unable to read saved accounts:", error);
      return;
    }

    if (isSignUp && registeredEmails.includes(email)) { //Sign Up check if it already has an account
      intro.textContent = "That email already has an account. Sign in instead.";
      return;
    }

    if (!isSignUp && !registeredEmails.includes(email)) { //Login check if it hasnt signed up yet
      intro.textContent = "Email not found. Please sign up first.";
      return;
    }

    const previousTitle = title.textContent; //use to go back later
    const previousIntro = intro.textContent;
    let codeNumber = generateCode();

    title.textContent = "Enter the OTP";
    intro.textContent = `OTP for ${email}: ${codeNumber}`;
    loginForm.style.display = "none";

    const otpForm = document.createElement("form");
    otpForm.className = "login-form";
    otpForm.setAttribute("aria-label", "OTP verification");

    const codeLabel = document.createElement("label");
    codeLabel.htmlFor = "otp-code";
    codeLabel.textContent = "One-time code";

    const codeInput = document.createElement("input"); //set up OTP variable
    codeInput.id = "otp-code";
    codeInput.name = "otp";
    codeInput.type = "text";
    codeInput.inputMode = "numeric";
    codeInput.autocomplete = "one-time-code";
    codeInput.pattern = "[0-9]{6}";
    codeInput.maxLength = 6;
    codeInput.placeholder = "123456";
    codeInput.required = true;

    const verifyButton = document.createElement("button"); //submit OTP
    verifyButton.type = "submit";
    verifyButton.textContent = "Verify OTP";

    const resendButton = document.createElement("button"); //Resend OTP
    resendButton.type = "button";
    resendButton.textContent = "Resend OTP";

    const status = document.createElement("p"); 
    status.className = "intro";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");

    const changeEmailButton = document.createElement("button"); //back to change email
    changeEmailButton.type = "button";
    changeEmailButton.textContent = "Change email";

    let cooldownIntervalId = null;
    const ResendCooldown = () => { //cooldown for resend button
      let secondsRemaining = 60;
      resendButton.disabled = true;
      resendButton.textContent = `Resend OTP (${secondsRemaining}s)`;
      window.clearInterval(cooldownIntervalId);
      cooldownIntervalId = window.setInterval(() => {
        secondsRemaining -= 1;
        if (secondsRemaining <= 0) {
          window.clearInterval(cooldownIntervalId);
          cooldownIntervalId = null;
          resendButton.disabled = false;
          resendButton.textContent = "Resend OTP";
          return;
        }

        resendButton.textContent = `Resend OTP (${secondsRemaining}s)`;
      }, 1000);
    };

    otpForm.append(codeLabel, codeInput, verifyButton, resendButton, status, changeEmailButton);
    loginForm.after(otpForm);
    codeInput.focus();
    ResendCooldown();

    resendButton.addEventListener("click", () => { //generate a new OTP
      codeNumber = generateCode();
      codeInput.value = "";
      intro.textContent = `OTP for ${email}: ${codeNumber}`;
      status.textContent = "OTP has been generated.";
      codeInput.focus();
      ResendCooldown();
    });

    otpForm.addEventListener("submit", (otpEvent) => { //check if OTP is valid
      otpEvent.preventDefault();
      if (!codeInput.checkValidity()) {
        codeInput.reportValidity();
        return;
      }

      if (codeInput.value !== codeNumber) {
        status.textContent = "Invalid OTP. Please try again.";
        return;
      }

      status.textContent = "OTP verified successfully.";
      window.clearInterval(cooldownIntervalId);

      if (isSignUp) {
        try {
          localStorage.setItem("userEmail", JSON.stringify([...registeredEmails, email]));
        } catch (error) { //debugging if unable to save to local storage
          status.textContent = "Could not save your account in this browser.";
          console.error("Unable to save account:", error);
          return;
        }
      }

      window.setTimeout(() => {
        window.location.href = isSignUp ? "index.html" : "MainMenu.html"; //go to main menu if success login or go to login page if success sign up
      }, 1000);
    });

    changeEmailButton.addEventListener("click", () => { //change email function
      window.clearInterval(cooldownIntervalId);
      otpForm.remove();
      loginForm.style.display = "";
      title.textContent = previousTitle;
      intro.textContent = previousIntro;
      emailInput.focus();
    });
  });

  function generateCode() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }
})();
