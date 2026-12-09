
const passwordInput = document.getElementById("password");
const strengthText = document.getElementById("strengthText");
const strengthBar = document.getElementById("strengthBar");
const suggestion = document.getElementById("suggestion");

const checks = {
  length: document.getElementById("length"),
  uppercase: document.getElementById("uppercase"),
  lowercase: document.getElementById("lowercase"),
  number: document.getElementById("number"),
  special: document.getElementById("special"),
  unique: document.getElementById("unique"),
  common: document.getElementById("common"),
  pattern: document.getElementById("pattern")
};

const commonPasswords = [
  "password", "password123", "12345678",
  "123456789", "qwerty", "qwerty123",
  "admin", "admin123", "letmein",
  "welcome", "iloveyou", "abc123"
];


function updateCheck(element, condition) {
  // Prevent errors if an HTML element is missing
  if (!element) {
    console.warn("Password requirement element is missing.");
    return;
  }

  element.classList.toggle("valid", condition);

  const originalText = element.textContent.replace(/^[✓○]\s*/, "");

  element.textContent =
    (condition ? "✓ " : "○ ") + originalText;
}


function isCommonPassword(password) {
  return commonPasswords.includes(password.toLowerCase());
}

function hasPredictablePattern(password) {
  const value = password.toLowerCase();

  // Detect sequential numbers and letters
  const sequences = [
    "123456", "234567", "345678",
    "456789", "abcdef", "bcdefg",
    "qwerty", "asdfgh", "zxcvbn"
  ];

  if (sequences.some(pattern => value.includes(pattern))) {
    return true;
  }

  // Detect four or more repeated characters
  if (/(.)\1{3,}/.test(value)) {
    return true;
  }

  return false;
}

function analyzePassword() {
  const password = passwordInput.value;

  if (!password) {
    strengthText.textContent = "Not Checked";
    strengthBar.style.width = "0%";
    strengthBar.style.background = "#ef4444";
    suggestion.textContent =
      "Enter a password to see suggestions.";
    document.getElementById("securityScore").textContent = "0/100";

    Object.values(checks).forEach(element => {
      updateCheck(element, false);
    });

    return;
  }

  const results = {
    length: password.length >= 12,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
    unique: new Set(password).size >= password.length * 0.6,
    common: !isCommonPassword(password),
    pattern: !hasPredictablePattern(password)
  };

  Object.keys(results).forEach(key => {
    updateCheck(checks[key], results[key]);
  });

  // Calculate strength
  const score = Object.values(results).filter(Boolean).length;
  const numericalScore = Math.round((score / 8) * 100);

document.getElementById("securityScore").textContent =
  numericalScore + "/100";

  let strength;
  let color;
  let percentage;

  if (!results.common || !results.pattern) {
    strength = "Weak";
    color = "#ef4444";
    percentage = 20;
  } else if (score <= 3) {
    strength = "Weak";
    color = "#ef4444";
    percentage = 25;
  } else if (score <= 5) {
    strength = "Medium";
    color = "#f59e0b";
    percentage = 50;
  } else if (score <= 7) {
    strength = "Strong";
    color = "#3b82f6";
    percentage = 75;
  } else {
    strength = "Very Strong";
    color = "#22c55e";
    percentage = 100;
  }

  strengthText.textContent = strength;
  strengthText.style.color = color;
  strengthBar.style.width = percentage + "%";
  strengthBar.style.background = color;

  // Security suggestions
  const suggestions = [];

  if (!results.length)
    suggestions.push("Use at least 12 characters.");

  if (!results.uppercase)
    suggestions.push("Add uppercase letters.");

  if (!results.lowercase)
    suggestions.push("Add lowercase letters.");

  if (!results.number)
    suggestions.push("Include numbers.");

  if (!results.special)
    suggestions.push("Include special characters.");

  if (!results.unique)
    suggestions.push("Avoid excessive repeated characters.");

  if (!results.common)
    suggestions.push("Avoid commonly used passwords.");

  if (!results.pattern)
    suggestions.push("Avoid predictable sequences and patterns.");

  suggestion.textContent = suggestions.length
    ? suggestions.join(" ")
    : "Excellent! All eight basic security checks passed.";
}

// Live password analysis
passwordInput.addEventListener("input", analyzePassword);

// Show and hide password
document.getElementById("togglePassword")
  .addEventListener("click", function () {
    const hidden = passwordInput.type === "password";

    passwordInput.type = hidden ? "text" : "password";
    this.textContent = hidden ? "Hide" : "Show";
  });

// Secure random password generator
document.getElementById("generateBtn")
  .addEventListener("click", function () {
    const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    const lower = "abcdefghijkmnopqrstuvwxyz";
    const numbers = "23456789";
    const symbols = "!@#$%&*";

    const all = upper + lower + numbers + symbols;

    function randomIndex(max) {
      const array = new Uint32Array(1);
      const limit = Math.floor(4294967296 / max) * max;

      let value;

      do {
        crypto.getRandomValues(array);
        value = array[0];
      } while (value >= limit);

      return value % max;
    }

    function randomChar(chars) {
      return chars[randomIndex(chars.length)];
    }

    let password = [
      randomChar(upper),
      randomChar(lower),
      randomChar(numbers),
      randomChar(symbols)
    ];

    while (password.length < 16) {
      password.push(randomChar(all));
    }

    // Shuffle password characters
    for (let i = password.length - 1; i > 0; i--) {
      const j = randomIndex(i + 1);
      [password[i], password[j]] = [password[j], password[i]];
    }

    passwordInput.value = password.join("");
    analyzePassword();
  });

// Copy password
document.getElementById("copyBtn")
  .addEventListener("click", async function () {
    if (!passwordInput.value) {
      suggestion.textContent = "Enter or generate a password first.";
      return;
    }

    try {
      await navigator.clipboard.writeText(passwordInput.value);

      this.textContent = "Copied!";

      setTimeout(() => {
        this.textContent = "Copy Password";
      }, 1500);

    } catch (error) {
      suggestion.textContent =
        "Copy unavailable. Please copy the password manually.";
    }
  });

