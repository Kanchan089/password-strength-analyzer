const passwordInput = document.getElementById("password");
const strengthText = document.getElementById("strengthText");
const strengthBar = document.getElementById("strengthBar");
const suggestion = document.getElementById("suggestion");
const securityScore = document.getElementById("securityScore");
const strengthProgress = document.getElementById("strengthProgress");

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

const passwordLength = document.getElementById("passwordLength");
const lengthValue = document.getElementById("lengthValue");
const generatorMessage = document.getElementById("generatorMessage");

const characterSets = {
  uppercase: "ABCDEFGHJKLMNPQRSTUVWXYZ",
  lowercase: "abcdefghijkmnopqrstuvwxyz",
  numbers: "23456789",
  symbols: "!@#$%&*_-+="
};

const commonPasswords = [
  "password", "password123", "12345678",
  "123456789", "qwerty", "qwerty123",
  "admin", "admin123", "letmein",
  "welcome", "iloveyou", "abc123"
];

function updateCheck(element, condition) {
  if (!element) return;

  element.classList.toggle("valid", condition);
  const originalText = element.textContent.replace(/^[✓○]\s*/, "");
  element.textContent = (condition ? "✓ " : "○ ") + originalText;
}

function isCommonPassword(password) {
  return commonPasswords.includes(password.toLowerCase());
}

function hasPredictablePattern(password) {
  const value = password.toLowerCase();
  const sequences = [
    "123456", "234567", "345678", "456789",
    "abcdef", "bcdefg", "qwerty", "asdfgh", "zxcvbn"
  ];

  if (sequences.some(sequence => value.includes(sequence))) return true;
  if (/(.)\1{3,}/.test(value)) return true;
  return false;
}

function analyzePassword() {
  const password = passwordInput.value;

  if (!password) {
    strengthText.textContent = "Not Checked";
    strengthText.style.color = "#fbbf24";
    strengthBar.style.width = "0%";
    strengthBar.style.background = "#ef4444";
    strengthProgress.setAttribute("aria-valuenow", "0");
    suggestion.textContent = "Enter a password to see suggestions.";
    securityScore.textContent = "0/100";

    Object.values(checks).forEach(element => updateCheck(element, false));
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

  Object.keys(results).forEach(key => updateCheck(checks[key], results[key]));

  const passedChecks = Object.values(results).filter(Boolean).length;
  const numericalScore = Math.round((passedChecks / 8) * 100);
  securityScore.textContent = numericalScore + "/100";

  let strength;
  let color;
  if (!results.common || !results.pattern || numericalScore < 38) {
    strength = "Weak";
    color = "#ef4444";
  } else if (numericalScore < 63) {
    strength = "Medium";
    color = "#f59e0b";
  } else if (numericalScore < 100) {
    strength = "Strong";
    color = "#3b82f6";
  } else {
    strength = "Very Strong";
    color = "#22c55e";
  }

  strengthText.textContent = strength;
  strengthText.style.color = color;
  strengthBar.style.width = numericalScore + "%";
  strengthBar.style.background = color;
  strengthProgress.setAttribute("aria-valuenow", String(numericalScore));

  const suggestions = [];
  if (!results.length) suggestions.push("Use at least 12 characters.");
  if (!results.uppercase) suggestions.push("Add uppercase letters.");
  if (!results.lowercase) suggestions.push("Add lowercase letters.");
  if (!results.number) suggestions.push("Include numbers.");
  if (!results.special) suggestions.push("Include special characters.");
  if (!results.unique) suggestions.push("Use a more varied mix of characters.");
  if (!results.common) suggestions.push("Avoid commonly used passwords.");
  if (!results.pattern) suggestions.push("Avoid predictable sequences and repeated patterns.");

  suggestion.textContent = suggestions.length
    ? suggestions.join(" ")
    : "Excellent! All eight basic security checks passed.";
}

function secureRandomIndex(max) {
  // Rejection sampling avoids modulo bias.
  const range = 0x100000000;
  const limit = Math.floor(range / max) * max;
  const values = new Uint32Array(1);
  let value;

  do {
    crypto.getRandomValues(values);
    value = values[0];
  } while (value >= limit);

  return value % max;
}

function randomCharacter(characters) {
  return characters[secureRandomIndex(characters.length)];
}

function shuffleSecurely(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = secureRandomIndex(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function showGeneratorMessage(message, type = "") {
  generatorMessage.textContent = message;
  generatorMessage.className = "generator-message" + (type ? " " + type : "");
}

function generatePassword() {
  if (!window.crypto || !crypto.getRandomValues) {
    showGeneratorMessage("Secure password generation is unavailable in this browser.", "error");
    return;
  }

  const selectedSets = [];

  if (document.getElementById("includeUppercase").checked) {
    selectedSets.push(characterSets.uppercase);
  }
  if (document.getElementById("includeLowercase").checked) {
    selectedSets.push(characterSets.lowercase);
  }
  if (document.getElementById("includeNumbers").checked) {
    selectedSets.push(characterSets.numbers);
  }
  if (document.getElementById("includeSymbols").checked) {
    selectedSets.push(characterSets.symbols);
  }

  if (selectedSets.length === 0) {
    showGeneratorMessage("Select at least one character type before generating.", "error");
    return;
  }

  const requestedLength = Number(passwordLength.value);
  if (requestedLength < selectedSets.length) {
    showGeneratorMessage("Increase the password length to match the selected character types.", "error");
    return;
  }

  const allCharacters = selectedSets.join("");
  const generatedCharacters = selectedSets.map(set => randomCharacter(set));

  while (generatedCharacters.length < requestedLength) {
    generatedCharacters.push(randomCharacter(allCharacters));
  }

  const newPassword = shuffleSecurely(generatedCharacters).join("");
  passwordInput.value = newPassword;
  analyzePassword();

  // Keep generated passwords hidden by default.
  passwordInput.type = "password";
  document.getElementById("togglePassword").textContent = "Show";

  showGeneratorMessage("A secure password was generated using your selected settings.", "success");
}

passwordInput.addEventListener("input", analyzePassword);

document.getElementById("togglePassword").addEventListener("click", function () {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  this.textContent = isHidden ? "Hide" : "Show";
});

passwordLength.addEventListener("input", function () {
  lengthValue.textContent = this.value;
});

document.getElementById("generateBtn").addEventListener("click", generatePassword);

document.getElementById("copyBtn").addEventListener("click", async function () {
  if (!passwordInput.value) {
    showGeneratorMessage("Enter or generate a password first.", "error");
    return;
  }

  try {
    await navigator.clipboard.writeText(passwordInput.value);
    this.textContent = "Copied!";
    showGeneratorMessage("Password copied to your clipboard.", "success");

    setTimeout(() => {
      this.textContent = "Copy Password";
    }, 1500);
  } catch (error) {
    showGeneratorMessage("Copy is unavailable. Please copy the password manually.", "error");
  }
});

// Start with a clean analyzer state.
analyzePassword();
