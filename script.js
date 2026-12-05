
console.log("Aakars.dev is running!");

// PROJECT CARD INTERACTION
document.querySelectorAll(".project-card").forEach(card => {
    card.addEventListener("click", () => {
        card.classList.toggle("selected");
    });
});

// DEMO OPEN AND CLOSE
const demoArea = document.getElementById("demo-area");
const demoTitle = document.getElementById("demo-title");
const demoPanels = document.querySelectorAll(".demo-panel");

document.querySelectorAll(".demo-button").forEach(button => {
    button.addEventListener("click", event => {
        event.stopPropagation();

        const demo = button.dataset.demo;

        demoPanels.forEach(panel => panel.hidden = true);

        const panel = document.getElementById(demo + "-demo");
        panel.hidden = false;

        const titles = {
            study: "Study Hunter Demo",
            business: "Business Website Demo",
            calculator: "Smart Calculator Demo"
        };

        demoTitle.textContent = titles[demo];
        demoArea.hidden = false;
        demoArea.scrollIntoView({ behavior: "smooth" });
    });
});

document.getElementById("close-demo").addEventListener("click", () => {
    demoArea.hidden = true;
    pauseTimer();
});

// STUDY HUNTER TIMER
let remaining = 25 * 60;
let timerInterval = null;

const timerDisplay = document.getElementById("timer-display");
const timerStatus = document.getElementById("timer-status");

function updateTimer() {
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

function pauseTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

document.getElementById("timer-start").addEventListener("click", () => {
    if (timerInterval || remaining === 0) return;

    timerStatus.textContent = "Focus session in progress!";

    timerInterval = setInterval(() => {
        remaining--;
        updateTimer();

        if (remaining <= 0) {
            pauseTimer();
            timerStatus.textContent = "Session complete! Great work!";
        }
    }, 1000);
});

document.getElementById("timer-pause").addEventListener("click", () => {
    pauseTimer();
    timerStatus.textContent = "Timer paused.";
});

document.getElementById("timer-reset").addEventListener("click", () => {
    pauseTimer();
    remaining = 25 * 60;
    updateTimer();
    timerStatus.textContent = "Ready for a fresh session?";
});

updateTimer();

// SMART CALCULATOR
const calcDisplay = document.getElementById("calc-display");
let expression = "";

function calculateExpression(input) {
    const tokens = input.match(/\d*\.?\d+|[+\-*/]/g);

    if (!tokens || tokens.join("") !== input) {
        throw new Error("Invalid expression");
    }

    const numbers = [];
    const operators = [];
    const precedence = { "+": 1, "-": 1, "*": 2, "/": 2 };

    for (const token of tokens) {
        if (!isNaN(token)) {
            numbers.push(Number(token));
        } else {
            while (
                operators.length &&
                precedence[operators[operators.length - 1]] >= precedence[token]
            ) {
                applyOperator();
            }
            operators.push(token);
        }
    }

    while (operators.length) {
        applyOperator();
    }

    function applyOperator() {
        const operator = operators.pop();
        const b = numbers.pop();
        const a = numbers.pop();

        if (a === undefined || b === undefined) {
            throw new Error("Invalid expression");
        }

        let result;

        if (operator === "+") result = a + b;
        if (operator === "-") result = a - b;
        if (operator === "*") result = a * b;

        if (operator === "/") {
            if (b === 0) throw new Error("Cannot divide by zero");
            result = a / b;
        }

        numbers.push(result);
    }

    if (numbers.length !== 1 || !Number.isFinite(numbers[0])) {
        throw new Error("Invalid calculation");
    }

    return Number(numbers[0].toPrecision(10)).toString();
}

document.querySelectorAll("[data-calc]").forEach(button => {
    button.addEventListener("click", () => {
        const key = button.dataset.calc;

        if (key === "clear") {
            expression = "";
            calcDisplay.value = "0";
            return;
        }

        if (key === "delete") {
            expression = expression.slice(0, -1);
            calcDisplay.value = expression || "0";
            return;
        }

        if (key === "=") {
            try {
                expression = calculateExpression(expression);
                calcDisplay.value = expression;
            } catch {
                calcDisplay.value = "Error";
                expression = "";
            }
            return;
        }

        if (["+", "-", "*", "/"].includes(key)) {
            if (!expression || /[+\-*/]$/.test(expression)) return;
        }

        if (key === ".") {
            const currentNumber = expression.split(/[+\-*/]/).pop();
            if (currentNumber.includes(".")) return;
            if (!currentNumber) expression += "0";
        }

        if (expression.length >= 30) return;

        expression += key;
        calcDisplay.value = expression;
    });
});

// GOOGLE SHEETS CONTACT FORM
const contactForm = document.getElementById("contact-form");

if (contactForm) {
    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const status = document.getElementById("form-status");
        const submitButton = contactForm.querySelector('button[type="submit"]');

        status.textContent = "Sending your enquiry...";
        submitButton.disabled = true;

        const formData = new FormData(contactForm);

        try {
            await fetch("https://script.google.com/macros/s/AKfycbw6YtVig9OBS0X9IoEvWcAmW5DKJTm2_mYLLStA1pmHqrk2MhHHlTx1Hj_qTCD1CwIV/exec", {
                method: "POST",
                body: new URLSearchParams(formData)
            });

            status.textContent = "Your enquiry has been submitted! Thank you.";
            contactForm.reset();

        } catch (error) {
            status.textContent = "Something went wrong. Please try again.";
        } finally {
            submitButton.disabled = false;
        }
    });
}
