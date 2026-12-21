const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const buttonsContainer = document.querySelector(".buttons");

let currentInput = "";

const OPERATORS = ["+", "-", "*", "/", "%"];

function appendValue(value) {
  const lastChar = currentInput.slice(-1);

  // Prevent starting with invalid operators (except minus)
  if (currentInput === "" && ["+", "*", "/", "%"].includes(value)) {
    return;
  }

  // Replace the previous operator if two operators are pressed in a row
  if (OPERATORS.includes(lastChar) && OPERATORS.includes(value)) {
    currentInput = currentInput.slice(0, -1) + value;
  } else {
    currentInput += value;
  }

  updateDisplay();
}

function clearDisplay() {
  currentInput = "";
  expressionDisplay.textContent = "";
  resultDisplay.textContent = "0";
}

function deleteLast() {
  currentInput = currentInput.slice(0, -1);
  updateDisplay();
}

function calculate() {
  if (currentInput === "") return;

  try {
    expressionDisplay.textContent = `${formatForDisplay(currentInput)} =`;

    // Convert percentage tokens and evaluate safely
    const sanitized = currentInput.replace(/%/g, "/100");
    let evalResult = Function(`"use strict"; return (${sanitized})`)();

    // Fix common floating-point rounding drift (e.g., 0.1 + 0.2)
    evalResult = Math.round(evalResult * 1e10) / 1e10;

    if (!Number.isFinite(evalResult)) {
      resultDisplay.textContent = "Error";
      currentInput = "";
    } else {
      resultDisplay.textContent = evalResult;
      currentInput = evalResult.toString();
    }
  } catch (error) {
    resultDisplay.textContent = "Error";
    currentInput = "";
  }
}

function formatForDisplay(str) {
  return str
    .replace(/\*/g, "×")
    .replace(/\//g, "÷")
    .replace(/-/g, "−");
}

function updateDisplay() {
  resultDisplay.textContent = currentInput === "" ? "0" : formatForDisplay(currentInput);
}

// Event delegation for keypad clicks
buttonsContainer.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const { action, value } = button.dataset;

  if (action === "clear") {
    clearDisplay();
  } else if (action === "delete") {
    deleteLast();
  } else if (action === "calculate") {
    calculate();
  } else if (value) {
    appendValue(value);
  }
});

// Keyboard support
document.addEventListener("keydown", (event) => {
  const { key } = event;

  if ((key >= "0" && key <= "9") || ["+", "-", "*", "/", ".", "%"].includes(key)) {
    appendValue(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
  } else if (key === "Backspace") {
    deleteLast();
  } else if (key === "Escape" || key.toLowerCase() === "c") {
    clearDisplay();
  }
});