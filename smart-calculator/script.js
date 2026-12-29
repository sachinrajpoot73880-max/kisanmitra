let display = document.getElementById("display");
let isDeg = true;
let isInv = false;
function addValue(value) {
    if (display.value === "Not a number") {
        display.value = "";
    }
    display.value += value;
    display.scrollLeft = display.scrollWidth;
}
function clearAll() {
    display.value = "";
}
function deleteOne() {
    display.value = display.value.slice(0, -1);
}
function setMode(mode) {
    isDeg = (mode === 'DEG');
    document.getElementById("deg-btn").classList.toggle("active", isDeg);
    document.getElementById("rad-btn").classList.toggle("active", !isDeg);
    document.getElementById("deg-btn").setAttribute("aria-pressed", String(isDeg));
    document.getElementById("rad-btn").setAttribute("aria-pressed", String(!isDeg));
}
function toggleInv() {
    isInv = !isInv;
    document.getElementById("sin-btn").innerText = isInv ? "sin^-1" : "sin";
    document.getElementById("cos-btn").innerText = isInv ? "cos^-1" : "cos";
    document.getElementById("tan-btn").innerText = isInv ? "tan^-1" : "tan";
    document.getElementById("In-btn").innerText = isInv ? "e^x" : "In";
    document.getElementById("log-btn").innerText = isInv ? "10^x" : "log";
    document.getElementById("inv-btn").style.background = isInv ? "orange" : "";
}
function applyFunc(func) {
    let val = display.value;
    if (isInv) {
        if (func === 'sin') func = 'asin';
        else if (func === 'cos') func = 'acos';
        else if (func === 'tan') func = 'atan';
        else if (func === 'In') func = 'exp';
        else if (func === 'log') func = 'pow10';
    }
    let showName = func;
    if (func === 'asin') showName = 'sin^-1';
    else if (func === 'acos') showName = 'cos^-1';
    else if (func === 'atan') showName = 'tan^-1';
    else if (func === 'exp') showName = 'e^x';
    else if (func === 'pow10') showName = '10^x';
    if (val === "" || /[+\-x/^%]$/.test(val)) {
        if (func === 'sqrt') {
            display.value += "√(";
        } else {
            display.value += showName + "(";
        }
        return;
    }
    if (val.endsWith("(")) {
        display.value += func === 'sqrt' ? "√(" : showName + "(";
        return;
    }
    let num;
    try {
        num = Function('"use strict"; return (' + val + ')')();
    } catch {
        display.value = "Not a number";
        return;
    }
    if (typeof num !== "number" || !Number.isFinite(num)) {
        display.value = "Not a number";
        return;
    }
    let result;

    let toRad = (x) => isDeg ? x * Math.PI / 180 : x;
    let toDeg = (x) => isDeg ? x * 180 / Math.PI : x;

    if (func === 'sin') {
        result = Math.sin(toRad(num));
    } else if (func === 'cos') {
        result = Math.cos(toRad(num));
    } else if (func === 'tan') {
        result = Math.tan(toRad(num));
    } else if (func === 'asin') {
        result = toDeg(Math.asin(num));
    } else if (func === 'acos') {
        result = toDeg(Math.acos(num));
    } else if (func === 'atan') {
        result = toDeg(Math.atan(num));
    } else if (func === 'In') {
        result = Math.log(num);
    } else if (func === 'log') {
        result = Math.log10(num);
    } else if (func === 'exp') {
        result = Math.exp(num);
    } else if (func === 'pow10') {
        result = Math.pow(10, num);
    } else if (func === 'sqrt') {
        result = Math.sqrt(num);
    }
    display.value = result;
}
function calculate() {
    if (!display.value.trim()) return;
    try {
        let expression = display.value
        expression = expression.toLowerCase();
        expression = expression
            .replaceAll("e^x(", "ePower(")
            .replaceAll("10^x(", "powTen(")
            .replaceAll("sin^-1(", "asin(")
            .replaceAll("cos^-1(", "acos(")
            .replaceAll("tan^-1(", "atan(")
            .replaceAll(/\bin\(/g, "In(")
            .replace(/(\d)π/g, "$1*π")
            .replace(/(\d)e/g, "$1*e")
            .replace(/(\d)\(/g, "$1*(")
            .replace(/\)\(/g, ")*(")
            .replaceAll("π", "(Math.PI)")
            .replace(/\be\b/g, "(Math.E)")
            .replaceAll("^", "**")
            .replaceAll("x", "*")
            .replaceAll("√", "Math.sqrt")
            .replace(/%/g, "/100")
            .replace(/(\d+(?:\.\d+)?)!/g, "factorial($1)");
        while (/\([^()]+\)!/.test(expression)) {
            expression = expression.replace(/\(([^()]+)\)!/g, "factorial($1)");
        }
        let sin = (x) => isDeg ? Math.sin(x * Math.PI / 180) : Math.sin(x);
        let cos = (x) => isDeg ? Math.cos(x * Math.PI / 180) : Math.cos(x);
        let tan = (x) => isDeg ? Math.tan(x * Math.PI / 180) : Math.tan(x);
        let asin = (x) => isDeg ? Math.asin(x) * 180 / Math.PI : Math.asin(x);
        let acos = (x) => isDeg ? Math.acos(x) * 180 / Math.PI : Math.acos(x);
        let atan = (x) => isDeg ? Math.atan(x) * 180 / Math.PI : Math.atan(x);
        let In = (x) => Math.log(x);
        let log = (x) => Math.log10(x);
        let ePower = (x) => Math.exp(x);
        let powTen = (x) => Math.pow(10, x);
        let factorial = (n) => {
            if (!Number.isInteger(n) || n < 0) {
                throw new Not_a_number("Factorial requires a non-negative integer");
            }
            let result = 1;
            for (let i = 2; i <= n; i++) result *= i;
            return result;
        };
        let open = (expression.match(/\(/g) || []).length;
        let close = (expression.match(/\)/g) || []).length;
        for (let i = 0; i < open - close; i++) {
            expression += ")";
        }
        let finalResult = Function(
            "sin", "cos", "tan", "asin", "acos", "atan", "In", "log",
            "ePower", "powTen", "factorial",
            '"use strict"; return (' + expression + ')'
        )(sin, cos, tan, asin, acos, atan, In, log, ePower, powTen, factorial);
        if (typeof finalResult !== "number" || !Number.isFinite(finalResult)) {
            display.value = "Not a number";
            return;
        }
        finalResult = Math.abs(finalResult) < 1e-12
            ? 0
            : Number(finalResult.toPrecision(12));
        historyArry.push(display.value + "=" + finalResult);
        localStorage.setItem("calcHistory", JSON.stringify(historyArry));
        showHistory();
        let originalQ = display.value;
        originalQ = originalQ.toLowerCase();
        display.value = finalResult;
        try { showSteps(originalQ, finalResult); } catch { }
    } catch (e) {
        console.log("Not a number:", e);
        display.value = "Not a number";
    }
}
let historyArry = JSON.parse(localStorage.getItem("calcHistory")) || [];
function showHistory() {
    let list = document.getElementById("historyList");
    list.innerHTML = "";
    historyArry.slice().reverse().forEach(item => {
        let div = document.createElement("div");
        div.className = "history-item";
        div.innerText = item;
        div.onclick = () => {
            display.value = item.split("=")[1];
        };
        list.appendChild(div);
    });
}
function clearHistory() {
    historyArry = [];
    localStorage.removeItem("calcHistory");
    showHistory();
}
function doCopy(text, msg) {
    let ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    alert(msg);
}
function copyStep(i) {
    doCopy(lastSteps[i], "Step copy ho gaya!");
}
function copyAllSteps() {
    doCopy(lastSteps.join("\n"), "Poore Q ke steps copy ho gaye!");
}
showHistory();
function showSteps(original, finalResult) {
    let box = document.getElementById("stepsList");
    if (!box) {
        return;
    }
    let steps = [];
    steps.push("1. Question: " + original);
    let expr = original
        .replaceAll("x", "*")
        .replaceAll("÷", "/")
        .replace(/(\d)(π|e)/g, "$1*$2")
        .replaceAll("π", String(Math.PI))
        .replace(/\be\b/g, String(Math.E));
    let stepNo = 2;
    let m;
    while ((m = expr.match(/10\^\*\(([^)]+)\)/))) {
        let p = eval(m[1]);
        let val = Math.pow(10, p);
        let expand = Number.isInteger(p) && p > 0 && p <= 10 ? Array(p).fill(10).join("x") : "10^" + p;
        steps.push(stepNo + ". 10^x(" + p + ") = " + expand + " = " + val + " ➡️ " + expr.replace(m[0], val));
        expr = expr.replace(m[0], val);
        stepNo++;
    }
    while ((m = expr.match(/2\.718281828459045\^\*\(([^)]+)\)/))) {
        let p = eval(m[1]);
        let val = Math.exp(p);
        val = Math.round(val * 10000) / 10000;
        steps.push(stepNo + ". e^x(" + p + ") = " + val + " ➡️ " + expr.replace(m[0], val));
        expr = expr.replace(m[0], val);
        stepNo++;
    }
    while ((m = expr.match(/√\(([^()]+)\)/))) {
        let inside = m[1];
        let insideVal = eval(inside);
        let val = Math.sqrt(insideVal);
        steps.push(stepNo + ". " + inside + " = " + insideVal + " ➡️√ " + insideVal + " = " + val);
        expr = expr.replace(m[0], val);
        stepNo++;
    }
    while ((m = expr.match(/(\d+)!/))) {
        let n = parseInt(m[1]);
        let f = 1;
        for (let i = 2; i <= n; i++) {
            f = f * i;
        }
        let expand = n === 0 ? "1" : Array.from({ length: n }, (_, i) => n - i).join("x");
        steps.push(stepNo + ". " + n + "! = " + expand + " = " + f + " ▶️ " + expr.replace(m[0], f));
        expr = expr.replace(m[0], f);
        stepNo++;
    }
    while ((m = expr.match(/(sin|cos|tan)\^-1\(([^)]+)\)/))) {
        let fn = m[1];
        let inner = m[2].replaceAll("x", "*").replaceAll("÷", "/");
        let v = eval(inner);
        let val = 0;
        if (fn === "sin") {
            val = Math.asin(v) * 180 / Math.PI;
        }
        if (fn === "cos") {
            val = Math.acos(v) * 180 / Math.PI;
        }
        if (fn === "tan") {
            val = Math.atan(v) * 180 / Math.PI;
        }
        val = Math.round(val * 10000) / 10000;
        steps.push(stepNo + ". " + fn + "^-1(" + v + ") = " + val + " ➡️ " + expr.replace(m[0], val));
        expr = expr.replace(m[0], val);
        stepNo++;
    }
    while ((m = expr.match(/(sin|cos|tan|log|In|sqrt)\((\d+\.?\d*)\)/))) {
        let fn = m[1];
        let ang = parseFloat(m[2]);
        let val = 0;
        if (fn === "sin") {
            val = Math.sin(ang * Math.PI / 180);
        }
        if (fn === "cos") {
            val = Math.cos(ang * Math.PI / 180);
        }
        if (fn === "tan") {
            val = Math.tan(ang * Math.PI / 180);
        }
        if (fn === "log") {
            val = Math.log10(ang);
        }
        if (fn === "In") {
            val = Math.log(ang);
        }
        if (fn === "sqrt") {
            val = Math.sqrt(ang);
        }
        val = Math.round(val * 10000) / 10000;
        steps.push(stepNo + ". " + fn + "(" + ang + ") = " + val + " ➡️ " + expr.replace(m[0], val));
        expr = expr.replace(m[0], val);
        stepNo++;
    }
    while ((m = expr.match(/(-?\d+\.?\d*)\^(-?\d+\.?\d*)(?!.*\^)/))) {
        let base = parseFloat(m[1]);
        let pow = parseFloat(m[2]);
        let val = Math.pow(base, pow);
        let expand = Number.isInteger(base) && Number.isInteger(pow) && pow >= 0 && pow <= 10 ? Array(pow).fill(base).join("x") : base + "^" + pow;
        steps.push(stepNo + ". " + m[1] + " ^ " + m[2] + " = " + expand + " = " + val + " ➡️ " + expr.replace(m[0], val));
        expr = expr.replace(m[0], val);
        stepNo++;
    }
    while ((m = expr.match(/(\d+\.?\d*)%/))) {
        let n = parseFloat(m[1]);
        let val = n / 100;
        steps.push(stepNo + ". " + n + "% = " + n + "/100 = " + val + " ➡️ " + expr.replace(m[0], val));
        expr = expr.replace(m[0], val);
        stepNo++;
    }
    while ((m = expr.match(/(-?\d+\.?\d*)([*\/])(\d+\.?\d*)/))) {
        let val = m[2] === "*" ? parseFloat(m[1]) * parseFloat(m[3]) : parseFloat(m[1]) / parseFloat(m[3]);
        let sym = m[2] === "*" ? "x" : "÷";
        steps.push(stepNo + ". " + m[1] + " " + sym + " " + m[3] + " = " + val + " ➡️ " + expr.replace(m[0], val));
        expr = expr.replace(m[0], val);
        stepNo++;
    }
    while ((m = expr.match(/(-?\d+\.?\d*)([+-])(\d+\.?\d*)/))) {
        let val = m[2] === "+" ? parseFloat(m[1]) + parseFloat(m[3]) : parseFloat(m[1]) - parseFloat(m[3]);
        steps.push(stepNo + ". " + m[1] + " " + m[2] + " " + m[3] + " = " + val + " ➡️ " + expr.replace(m[0], val));
        expr = expr.replace(m[0], val);
        stepNo++;
    }
    while ((m = expr.match(/(?<![a-zA-Z])\((-?\d+\.?\d*)\)/))) {
        steps.push(stepNo + ". Bracket hataya: (" + m[1] + ") = " + m[1] + " ➡️ " + expr.replace(m[0], m[1]));
        expr = expr.replace(m[0], m[1]);
        stepNo++;
    }
    while ((m = expr.match(/(\d+)!/))) {
        let n = parseInt(m[1]);
        let f = 1;
        for (let i = 2; i <= n; i++) {
            f = f * i;
        }
        let expand = n === 0 ? "1" : Array.from({ length: n }, (_, i) => n - i).join("x");
        steps.push(stepNo + ". " + n + "! = " + expand + " = " + f + " ➡️ " + expr.replace(m[0], f));
        expr = expr.replace(m[0], f);
        stepNo++;
    }
    while ((m = expr.match(/(-?\d+\.?\d*)\^(-?\d+\.?\d*)(?!.*\^)/))) {
        let base = parseFloat(m[1]);
        let pow = parseFloat(m[2]);
        let val = Math.pow(base, pow);
        let expand = Number.isInteger(base) && Number.isInteger(pow) && pow >= 0 && pow <= 10 ? Array(pow).fill(base).join("x") : base + "^" + pow;
        steps.push(stepNo + ". " + m[1] + "^" + m[2] + " = " + expand + " = " + val + " ➡️ " + expr.replace(m[0], val));
        expr = expr.replace(m[0], val);
        stepNo++;
    }
    while ((m = expr.match(/(-?\d+\.?\d*)([*\/])(\d+\.?\d*)/))) {
        let val = m[2] === "*" ? parseFloat(m[1]) * parseFloat(m[3]) : parseFloat(m[1]) / parseFloat(m[3]);
        let sym = m[2] === "*" ? "x" : "÷";
        steps.push(stepNo + ". " + m[1] + " " + sym + " " + m[3] + " = " + val + " ➡️ " + expr.replace(m[0], val));
        expr = expr.replace(m[0], val);
        stepNo++;
    }
    while ((m = expr.match(/(-?\d+\.?\d*)([+-])(\d+\.?\d*)/))) {
        let val = m[2] === "+" ? parseFloat(m[1]) + parseFloat(m[3]) : parseFloat(m[1]) - parseFloat(m[3]);
        steps.push(stepNo + ". " + m[1] + " " + m[2] + " " + m[3] + " = " + val + " ➡️ " + expr.replace(m[0], val));
        expr = expr.replace(m[0], val);
        stepNo++;
    }
    while ((m = expr.match(/(sin|cos|tan|log|In|sqrt)\((\d+\.?\d*)\)/))) {
        let fn = m[1];
        let ang = parseFloat(m[2]);
        let val = 0;
        if (fn === "sin") val = Math.sin(ang * Math.PI / 180);
        if (fn === "cos") val = Math.cos(ang * Math.PI / 180);
        if (fn === "tan") val = Math.tan(ang * Math.PI / 180);
        if (fn === "log") val = Math.log10(ang);
        if (fn === "In") val = Math.log(ang);
        if (fn === "sqrt") val = Math.sqrt(ang);
        val = Math.round(val * 10000) / 10000;
        steps.push(stepNo + ". " + fn + "(" + ang + ") = " + val + " ➡️ " + expr.replace(m[0], val));
        expr = expr.replace(m[0], val);
        stepNo++;
    }
    steps.push("✅ Final Answer: " + finalResult);
    lastSteps = [...steps];
    box.innerHTML = `<button onclick="copyAllSteps()" style="background:#22c55e;color:white;border:none;padding:4px 8px;border-radius:6px;cursor:pointer;margin-bottom:8px;font-size:12px;">📋 Copy All Steps</button><br>` + steps.map((s, i) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;"><span>${s}</span><button onclick="copyStep(${i})" style="background:#3b82f6;color:white;border:none;padding:1px 6px;border-radius:5px;cursor:pointer;font-size:11px;">📋</button></div>`).join("");
}
