import { requestOtp, confirmOtp, cancelOtpRequest, unmountRecaptcha } from "../auth/authService.js";

function setError(element, message) {
  if (!message) {
    element.hidden = true;
    element.textContent = "";
    return;
  }
  element.hidden = false;
  element.textContent = message;
}

function setBusy(button, busyLabel, idleLabel) {
  button.disabled = true;
  button.textContent = busyLabel;
  return () => {
    button.disabled = false;
    button.textContent = idleLabel;
  };
}

export function renderLoginScreen(container) {
  const screen = document.createElement("div");
  screen.className = "login-screen";
  screen.innerHTML = `
    <div class="login-brand">
      <div class="login-logo"><i data-lucide="layers"></i></div>
      <h1>SyncTeam</h1>
      <p>Sign in to your workspace</p>
    </div>
    <div class="login-card">
      <div class="login-step" id="login-step-phone">
        <div class="input-group">
          <label for="phone-input">Phone Number</label>
          <input type="tel" id="phone-input" placeholder="+1 234 567 8900" autocomplete="tel" />
        </div>
        <div id="recaptcha-container"></div>
        <p class="login-error" id="phone-error" hidden></p>
        <button type="button" class="btn-primary btn-full" id="send-otp-btn">Send Code</button>
      </div>
      <div class="login-step hidden" id="login-step-otp">
        <div class="input-group">
          <label for="otp-input">Verification Code</label>
          <input type="text" id="otp-input" inputmode="numeric" placeholder="123456" autocomplete="one-time-code" />
        </div>
        <p class="login-error" id="otp-error" hidden></p>
        <button type="button" class="btn-primary btn-full" id="verify-otp-btn">Verify &amp; Sign In</button>
        <button type="button" class="btn-secondary btn-full" id="back-to-phone-btn">Back</button>
      </div>
    </div>
  `;
  container.appendChild(screen);

  const phoneStep = screen.querySelector("#login-step-phone");
  const otpStep = screen.querySelector("#login-step-otp");
  const phoneInput = screen.querySelector("#phone-input");
  const otpInput = screen.querySelector("#otp-input");
  const phoneError = screen.querySelector("#phone-error");
  const otpError = screen.querySelector("#otp-error");
  const sendOtpBtn = screen.querySelector("#send-otp-btn");
  const verifyOtpBtn = screen.querySelector("#verify-otp-btn");
  const backBtn = screen.querySelector("#back-to-phone-btn");

  async function handleSendOtp() {
    const phoneNumber = phoneInput.value.trim();
    setError(phoneError, "");

    if (!phoneNumber) {
      setError(phoneError, "Enter a phone number in international format.");
      return;
    }

    const restore = setBusy(sendOtpBtn, "Sending...", "Send Code");
    try {
      await requestOtp(phoneNumber, "recaptcha-container");
      phoneStep.classList.add("hidden");
      otpStep.classList.remove("hidden");
      otpInput.focus();
    } catch (error) {
      unmountRecaptcha();
      setError(phoneError, error.message || "Failed to send verification code.");
    } finally {
      restore();
    }
  }

  async function handleVerifyOtp() {
    const code = otpInput.value.trim();
    setError(otpError, "");

    if (!code) {
      setError(otpError, "Enter the code you received.");
      return;
    }

    const restore = setBusy(verifyOtpBtn, "Verifying...", "Verify & Sign In");
    try {
      await confirmOtp(code);
      // Auth state listener in app.js takes over from here.
    } catch (error) {
      setError(otpError, error.message || "Invalid verification code.");
      restore();
    }
  }

  function handleBack() {
    cancelOtpRequest();
    otpInput.value = "";
    setError(otpError, "");
    otpStep.classList.add("hidden");
    phoneStep.classList.remove("hidden");
  }

  sendOtpBtn.addEventListener("click", handleSendOtp);
  verifyOtpBtn.addEventListener("click", handleVerifyOtp);
  backBtn.addEventListener("click", handleBack);

  return function destroyLoginScreen() {
    unmountRecaptcha();
  };
}
