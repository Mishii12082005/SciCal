const themeBtn = document.getElementById("theme-toggle");
const historyBtn = document.getElementById("history-btn");
const voiceBtn = document.getElementById("voice-btn");
const voiceLanguage = document.getElementById("voice-language");
const voiceStatus = document.getElementById("voice-status");
const headerAcBtn = document.getElementById("header-ac");
const headerDelBtn = document.getElementById("header-del");

const buttons = document.querySelectorAll(".buttons-container button");
const scientificButtons = document.querySelectorAll(".scientific-grid button");

const expressionDisplay = document.getElementById("expression-display");
const resultDisplay = document.getElementById("result-display");

const scientificBtn = document.getElementById("scientificplus-btn");
const scientificPanel = document.getElementById("scientific-panel");
const equationBtn = document.getElementById("equation-btn");
const equationPanel = document.getElementById("equation-panel");
const equationCloseBtn = document.getElementById("equation-close");
const equationDegree = document.getElementById("equation-degree");
const coefficientInputs = document.getElementById("coefficient-inputs");
const equationPreview = document.getElementById("equation-preview");
const solveEquationBtn = document.getElementById("solve-equation-btn");
const equationResult = document.getElementById("equation-result");
const matrixBtn = document.getElementById("matrix-btn");
const matrixPanel = document.getElementById("matrix-panel");
const matrixCloseBtn = document.getElementById("matrix-close");
const matrixARows = document.getElementById("matrix-a-rows");
const matrixACols = document.getElementById("matrix-a-cols");
const matrixBRows = document.getElementById("matrix-b-rows");
const matrixBCols = document.getElementById("matrix-b-cols");
const matrixAInputs = document.getElementById("matrix-a-inputs");
const matrixBInputs = document.getElementById("matrix-b-inputs");
const matrixResult = document.getElementById("matrix-result");
const matrixActionButtons = document.querySelectorAll("[data-matrix-action]");
const statisticsBtn = document.getElementById("statistics-btn");
const statisticsPanel = document.getElementById("statistics-panel");
const statisticsCloseBtn = document.getElementById("statistics-close");
const statisticsInput = document.getElementById("statistics-input");
const calculateStatisticsBtn = document.getElementById("calculate-statistics-btn");
const statisticsResult = document.getElementById("statistics-result");
const programmerBtn = document.getElementById("programmer-btn");
const programmerPanel = document.getElementById("programmer-panel");
const programmerCloseBtn = document.getElementById("programmer-close");
const programmerBase = document.getElementById("programmer-base");
const programmerA = document.getElementById("programmer-a");
const programmerB = document.getElementById("programmer-b");
const convertProgrammerBtn = document.getElementById("convert-programmer-btn");
const programmerActionButtons = document.querySelectorAll("[data-programmer-action]");
const programmerResult = document.getElementById("programmer-result");
const conversionBtn = document.getElementById("conversion-btn");
const conversionPanel = document.getElementById("conversion-panel");
const conversionCloseBtn = document.getElementById("conversion-close");
const conversionCategory = document.getElementById("conversion-category");
const conversionValue = document.getElementById("conversion-value");
const conversionFrom = document.getElementById("conversion-from");
const conversionTo = document.getElementById("conversion-to");
const convertUnitBtn = document.getElementById("convert-unit-btn");
const conversionResult = document.getElementById("conversion-result");

let expression = "";
let angleMode = "DEG";
let lastAnswer = 0;
let history = [];
let memoryValue = 0;
let lastExpression = "";
let displayFormat = "NORM";
let fixDigits = 2;
let speechRecognition = null;
let isListening = false;

/* ==========================
    SCIENTIFIC PANEL
========================== */

scientificBtn.addEventListener("click", () => {
    scientificPanel.classList.toggle("active");
});

/* ==========================
       EQUATION SOLVER
========================== */

const superscript = ["⁰", "¹", "²", "³", "⁴", "⁵"];

function coefficientLabel(power) {
    if (power === 0) return "Constant";
    if (power === 1) return "x coefficient";
    return `x${superscript[power]} coefficient`;
}

function renderCoefficientInputs() {
    const degree = Number(equationDegree.value);
    coefficientInputs.innerHTML = "";

    for (let power = degree; power >= 0; power--) {
        const field = document.createElement("div");
        field.className = "coefficient-field";

        const label = document.createElement("label");
        label.htmlFor = `coefficient-${power}`;
        label.textContent = coefficientLabel(power);

        const input = document.createElement("input");
        input.type = "number";
        input.id = `coefficient-${power}`;
        input.dataset.power = power;
        input.inputMode = "decimal";
        input.step = "any";
        input.placeholder = power === degree ? "1" : "0";
        input.value = power === degree ? "1" : "";
        input.addEventListener("input", updateEquationPreview);

        field.append(label, input);
        coefficientInputs.append(field);
    }

    updateEquationPreview();
}

function readCoefficients() {
    const degree = Number(equationDegree.value);
    const coefficients = [];

    for (let power = degree; power >= 0; power--) {
        const input = document.getElementById(`coefficient-${power}`);
        const rawValue = input.value.trim();
        const value = rawValue === "" ? 0 : Number(rawValue);

        if (!Number.isFinite(value)) {
            throw new Error("Please enter valid numbers for every coefficient.");
        }

        coefficients.push(value);
    }

    return coefficients;
}

function updateEquationPreview() {
    try {
        const coefficients = readCoefficients();
        const degree = Number(equationDegree.value);
        const terms = coefficients.map((coefficient, index) => {
            const power = degree - index;
            const suffix = power === 0 ? "" : power === 1 ? "x" : `x${superscript[power]}`;
            return `${coefficient}${suffix}`;
        });
        equationPreview.textContent = `${terms.join(" + ").replace(/\+ -/g, "− ")} = 0`;
    } catch {
        equationPreview.textContent = "Enter valid coefficients.";
    }
}

function simplifyPolynomial(coefficients) {
    const epsilon = 1e-12;
    const simplified = coefficients.slice();

    while (simplified.length > 1 && Math.abs(simplified[0]) < epsilon) {
        simplified.shift();
    }

    return simplified;
}

function solveLinear(coefficients) {
    const [a, b] = coefficients;
    return [{ re: -b / a, im: 0 }];
}

function solveQuadratic(coefficients) {
    const [a, b, c] = coefficients;
    const discriminant = b * b - 4 * a * c;

    if (discriminant >= 0) {
        const root = Math.sqrt(discriminant);
        return [
            { re: (-b + root) / (2 * a), im: 0 },
            { re: (-b - root) / (2 * a), im: 0 }
        ];
    }

    const real = -b / (2 * a);
    const imaginary = Math.sqrt(-discriminant) / (2 * a);
    return [{ re: real, im: imaginary }, { re: real, im: -imaginary }];
}

function complexAdd(a, b) { return { re: a.re + b.re, im: a.im + b.im }; }

function complexSubtract(a, b) { return { re: a.re - b.re, im: a.im - b.im }; }

function complexMultiply(a, b) {
    return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re };
}

function complexDivide(a, b) {
    const denominator = b.re * b.re + b.im * b.im;
    return { re: (a.re * b.re + a.im * b.im) / denominator, im: (a.im * b.re - a.re * b.im) / denominator };
}

function complexMagnitude(value) { return Math.hypot(value.re, value.im); }

function evaluatePolynomial(coefficients, value) {
    return coefficients.reduce(
        (total, coefficient) => complexAdd(complexMultiply(total, value), { re: coefficient, im: 0 }), { re: 0, im: 0 }
    );
}

// Durand–Kerner finds all real and complex roots numerically (used for degrees 3–5).
function solveNumerically(coefficients) {
    const degree = coefficients.length - 1;
    const leading = coefficients[0];
    const normalized = coefficients.map(value => value / leading);
    const radius = 1 + Math.max(...normalized.slice(1).map(Math.abs));
    const roots = Array.from({ length: degree }, (_, index) => {
        const angle = (2 * Math.PI * index) / degree + 0.137;
        return { re: radius * Math.cos(angle), im: radius * Math.sin(angle) };
    });

    for (let iteration = 0; iteration < 500; iteration++) {
        let largestChange = 0;

        for (let index = 0; index < degree; index++) {
            let denominator = { re: 1, im: 0 };
            for (let other = 0; other < degree; other++) {
                if (index !== other) {
                    denominator = complexMultiply(denominator, complexSubtract(roots[index], roots[other]));
                }
            }

            const correction = complexDivide(evaluatePolynomial(normalized, roots[index]), denominator);
            roots[index] = complexSubtract(roots[index], correction);
            largestChange = Math.max(largestChange, complexMagnitude(correction));
        }

        if (largestChange < 1e-10) break;
    }

    return roots;
}

function formatNumber(value) {
    const rounded = Math.abs(value) < 1e-10 ? 0 : value;
    return Number(rounded.toPrecision(10)).toString();
}

function formatRoot(root) {
    const real = Math.abs(root.re) < 1e-9 ? 0 : root.re;
    const imaginary = Math.abs(root.im) < 1e-9 ? 0 : root.im;

    if (imaginary === 0) return formatNumber(real);
    if (real === 0) return `${formatNumber(imaginary)}i`;
    return `${formatNumber(real)} ${imaginary < 0 ? "−" : "+"} ${formatNumber(Math.abs(imaginary))}i`;
}

function solveEquation() {
    try {
        let coefficients = simplifyPolynomial(readCoefficients());
        const degree = coefficients.length - 1;

        if (degree === 0) {
            throw new Error(coefficients[0] === 0 ? "Every number is a solution." : "This equation has no solution.");
        }

        let roots;
        if (degree === 1) roots = solveLinear(coefficients);
        else if (degree === 2) roots = solveQuadratic(coefficients);
        else roots = solveNumerically(coefficients);

        roots.sort((first, second) => first.re - second.re || first.im - second.im);
        equationResult.textContent = roots.map((root, index) => `x${subscript(index + 1)} = ${formatRoot(root)}`).join("\n");
    } catch (error) {
        equationResult.textContent = error.message || "Unable to solve this equation.";
    }
}

function subscript(number) {
    return String(number).split("").map(digit => "₀₁₂₃₄₅₆₇₈₉" [Number(digit)]).join("");
}

equationBtn.addEventListener("click", () => {
    equationPanel.classList.add("active");
    scientificPanel.classList.remove("active");
});
equationCloseBtn.addEventListener("click", () => equationPanel.classList.remove("active"));
equationDegree.addEventListener("change", renderCoefficientInputs);
solveEquationBtn.addEventListener("click", solveEquation);
renderCoefficientInputs();

/* ==========================
       MATRIX CALCULATOR
========================== */

function matrixDimension(input) {
    const dimension = Math.round(Number(input.value));
    return Math.min(6, Math.max(1, Number.isFinite(dimension) ? dimension : 1));
}

function renderMatrixInputs(container, prefix, rows, columns) {
    const previousValues = new Map(
        [...container.querySelectorAll("input")].map(input => [input.dataset.position, input.value])
    );

    container.innerHTML = "";
    container.style.gridTemplateColumns = `repeat(${columns}, 58px)`;

    for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
            const position = `${row}-${column}`;
            const input = document.createElement("input");
            input.type = "number";
            input.step = "any";
            input.inputMode = "decimal";
            input.dataset.position = position;
            input.id = `${prefix}-${position}`;
            input.value = previousValues.has(position) ? previousValues.get(position) : "0";
            input.setAttribute("aria-label", `${prefix.toUpperCase()} row ${row + 1}, column ${column + 1}`);
            container.append(input);
        }
    }
}

function renderAllMatrices() {
    const aRows = matrixDimension(matrixARows);
    const aColumns = matrixDimension(matrixACols);
    const bRows = matrixDimension(matrixBRows);
    const bColumns = matrixDimension(matrixBCols);

    matrixARows.value = aRows;
    matrixACols.value = aColumns;
    matrixBRows.value = bRows;
    matrixBCols.value = bColumns;
    renderMatrixInputs(matrixAInputs, "a", aRows, aColumns);
    renderMatrixInputs(matrixBInputs, "b", bRows, bColumns);
}

function readMatrix(container, rows, columns) {
    const values = [];
    for (let row = 0; row < rows; row++) {
        const currentRow = [];
        for (let column = 0; column < columns; column++) {
            const input = container.querySelector(`[data-position="${row}-${column}"]`);
            const value = Number(input.value);
            if (!Number.isFinite(value)) throw new Error("Matrix values must be valid numbers.");
            currentRow.push(value);
        }
        values.push(currentRow);
    }
    return values;
}

function addMatrices(first, second, sign = 1) {
    return first.map((row, rowIndex) => row.map((value, columnIndex) => value + sign * second[rowIndex][columnIndex]));
}

function multiplyMatrices(first, second) {
    return first.map(row => second[0].map((_, columnIndex) =>
        row.reduce((sum, value, index) => sum + value * second[index][columnIndex], 0)
    ));
}

function transposeMatrix(matrix) {
    return matrix[0].map((_, columnIndex) => matrix.map(row => row[columnIndex]));
}

function determinant(matrix) {
    const values = matrix.map(row => row.slice());
    let result = 1;

    for (let column = 0; column < values.length; column++) {
        let pivotRow = column;
        for (let row = column + 1; row < values.length; row++) {
            if (Math.abs(values[row][column]) > Math.abs(values[pivotRow][column])) pivotRow = row;
        }

        if (Math.abs(values[pivotRow][column]) < 1e-12) return 0;
        if (pivotRow !== column) {
            [values[pivotRow], values[column]] = [values[column], values[pivotRow]];
            result *= -1;
        }

        const pivot = values[column][column];
        result *= pivot;
        for (let row = column + 1; row < values.length; row++) {
            const factor = values[row][column] / pivot;
            for (let nextColumn = column + 1; nextColumn < values.length; nextColumn++) {
                values[row][nextColumn] -= factor * values[column][nextColumn];
            }
        }
    }

    return result;
}

function inverseMatrix(matrix) {
    const size = matrix.length;
    const augmented = matrix.map((row, index) => [
        ...row,
        ...Array.from({ length: size }, (_, column) => index === column ? 1 : 0)
    ]);

    for (let column = 0; column < size; column++) {
        let pivotRow = column;
        for (let row = column + 1; row < size; row++) {
            if (Math.abs(augmented[row][column]) > Math.abs(augmented[pivotRow][column])) pivotRow = row;
        }
        if (Math.abs(augmented[pivotRow][column]) < 1e-12) throw new Error("This matrix is singular, so it has no inverse.");

        [augmented[column], augmented[pivotRow]] = [augmented[pivotRow], augmented[column]];
        const pivot = augmented[column][column];
        augmented[column] = augmented[column].map(value => value / pivot);

        for (let row = 0; row < size; row++) {
            if (row === column) continue;
            const factor = augmented[row][column];
            augmented[row] = augmented[row].map((value, index) => value - factor * augmented[column][index]);
        }
    }

    return augmented.map(row => row.slice(size));
}

function matrixRank(matrix) {
    const values = matrix.map(row => row.slice());
    let rank = 0;

    for (let column = 0; column < values[0].length && rank < values.length; column++) {
        let pivotRow = rank;
        for (let row = rank + 1; row < values.length; row++) {
            if (Math.abs(values[row][column]) > Math.abs(values[pivotRow][column])) pivotRow = row;
        }
        if (Math.abs(values[pivotRow][column]) < 1e-10) continue;

        [values[rank], values[pivotRow]] = [values[pivotRow], values[rank]];
        const pivot = values[rank][column];
        for (let nextColumn = column; nextColumn < values[0].length; nextColumn++) values[rank][nextColumn] /= pivot;
        for (let row = 0; row < values.length; row++) {
            if (row === rank) continue;
            const factor = values[row][column];
            for (let nextColumn = column; nextColumn < values[0].length; nextColumn++) {
                values[row][nextColumn] -= factor * values[rank][nextColumn];
            }
        }
        rank++;
    }
    return rank;
}

function identityMatrix(size) {
    return Array.from({ length: size }, (_, row) =>
        Array.from({ length: size }, (_, column) => row === column ? 1 : 0)
    );
}

function formatMatrixNumber(value) {
    const cleaned = Math.abs(value) < 1e-10 ? 0 : value;
    return Number(cleaned.toPrecision(10)).toString();
}

function showMatrix(matrix) {
    const rows = matrix.map(row => `<tr>${row.map(value => `<td>${formatMatrixNumber(value)}</td>`).join("")}</tr>`).join("");
    matrixResult.innerHTML = `<table class="result-matrix" aria-label="Matrix result">${rows}</table>`;
}

function showMatrixMessage(message) {
    matrixResult.innerHTML = `<p class="matrix-result-message">${message}</p>`;
}

function performMatrixOperation(action) {
    try {
        const aRows = matrixDimension(matrixARows);
        const aColumns = matrixDimension(matrixACols);
        const bRows = matrixDimension(matrixBRows);
        const bColumns = matrixDimension(matrixBCols);
        const first = readMatrix(matrixAInputs, aRows, aColumns);
        const second = readMatrix(matrixBInputs, bRows, bColumns);

        if (action === "add" || action === "subtract") {
            if (aRows !== bRows || aColumns !== bColumns) throw new Error("Addition and subtraction require matrices of the same size.");
            showMatrix(addMatrices(first, second, action === "add" ? 1 : -1));
        } else if (action === "multiply") {
            if (aColumns !== bRows) throw new Error("For A × B, A columns must equal B rows.");
            showMatrix(multiplyMatrices(first, second));
        } else if (action === "determinant") {
            if (aRows !== aColumns) throw new Error("Determinant requires a square Matrix A.");
            showMatrixMessage(`det(A) = ${formatMatrixNumber(determinant(first))}`);
        } else if (action === "inverse") {
            if (aRows !== aColumns) throw new Error("Inverse requires a square Matrix A.");
            showMatrix(inverseMatrix(first));
        } else if (action === "transpose") {
            showMatrix(transposeMatrix(first));
        } else if (action === "rank") {
            showMatrixMessage(`rank(A) = ${matrixRank(first)}`);
        } else if (action === "identity") {
            if (aRows !== aColumns) throw new Error("Set Matrix A to a square size to create an identity matrix.");
            showMatrix(identityMatrix(aRows));
        }
    } catch (error) {
        showMatrixMessage(error.message || "Unable to calculate this matrix operation.");
    }
}

matrixBtn.addEventListener("click", () => {
    matrixPanel.classList.add("active");
    scientificPanel.classList.remove("active");
    equationPanel.classList.remove("active");
});
matrixCloseBtn.addEventListener("click", () => matrixPanel.classList.remove("active"));
[matrixARows, matrixACols, matrixBRows, matrixBCols].forEach(input => input.addEventListener("change", renderAllMatrices));
matrixActionButtons.forEach(button => button.addEventListener("click", () => performMatrixOperation(button.dataset.matrixAction)));
renderAllMatrices();

/* ==========================
          STATISTICS
========================== */

function parseStatisticsInput(value) {
    const entries = value.trim().split(/[\s,]+/).filter(Boolean);
    if (entries.length === 0) throw new Error("Enter at least one number.");

    const values = entries.map(Number);
    if (values.some(value => !Number.isFinite(value))) {
        throw new Error("Use only valid numbers, separated by commas, spaces, or new lines.");
    }

    return values;
}

function calculateStatistics() {
    try {
        const values = parseStatisticsInput(statisticsInput.value);
        const sorted = values.slice().sort((first, second) => first - second);
        const count = values.length;
        const sum = values.reduce((total, value) => total + value, 0);
        const mean = sum / count;
        const median = count % 2 === 1
            ? sorted[Math.floor(count / 2)]
            : (sorted[count / 2 - 1] + sorted[count / 2]) / 2;
        const frequency = new Map();
        values.forEach(value => frequency.set(value, (frequency.get(value) || 0) + 1));
        const highestFrequency = Math.max(...frequency.values());
        const modes = [...frequency.entries()]
            .filter(([, occurrences]) => occurrences === highestFrequency)
            .map(([value]) => value)
            .sort((first, second) => first - second);
        const variance = values.reduce((total, value) => total + (value - mean) ** 2, 0) / count;
        const standardDeviation = Math.sqrt(variance);

        const results = [
            ["Mean", mean],
            ["Median", median],
            ["Mode", highestFrequency === 1 ? "No mode" : modes.map(formatMatrixNumber).join(", ")],
            ["Variance", variance],
            ["Standard Deviation", standardDeviation],
            ["Sum", sum],
            ["Count", count],
            ["Maximum", Math.max(...values)],
            ["Minimum", Math.min(...values)]
        ];

        statisticsResult.innerHTML = results.map(([label, result]) =>
            `<div class="statistic-card"><span>${label}</span><strong>${typeof result === "number" ? formatMatrixNumber(result) : result}</strong></div>`
        ).join("");
    } catch (error) {
        statisticsResult.innerHTML = `<div class="statistic-card"><span>Input error</span><strong>${error.message || "Unable to calculate statistics."}</strong></div>`;
    }
}

statisticsBtn.addEventListener("click", () => {
    statisticsPanel.classList.add("active");
    scientificPanel.classList.remove("active");
    equationPanel.classList.remove("active");
    matrixPanel.classList.remove("active");
});
statisticsCloseBtn.addEventListener("click", () => statisticsPanel.classList.remove("active"));
calculateStatisticsBtn.addEventListener("click", calculateStatistics);

/* ==========================
        PROGRAMMER MODE
========================== */

function parseProgrammerNumber(rawValue) {
    const base = Number(programmerBase.value);
    const value = rawValue.trim().toUpperCase();
    const patterns = {
        2: /^-?[01]+$/,
        8: /^-?[0-7]+$/,
        10: /^-?\d+$/,
        16: /^-?(?:0X)?[0-9A-F]+$/
    };

    if (!patterns[base].test(value)) {
        throw new Error(`Enter a valid base-${base} integer.`);
    }

    const normalized = base === 16 ? value.replace(/^-?0X/, match => match.startsWith("-") ? "-" : "") : value;
    const result = parseInt(normalized, base);
    if (!Number.isSafeInteger(result)) throw new Error("Use an integer within the safe number range.");
    return result;
}

function programmerRows(value, title = "Result") {
    const unsigned = value >>> 0;
    const rows = [
        ["Value", title],
        ["BIN", unsigned.toString(2)],
        ["DEC", String(value)],
        ["OCT", unsigned.toString(8)],
        ["HEX", unsigned.toString(16).toUpperCase()]
    ];

    programmerResult.innerHTML = rows.map(([label, result]) =>
        `<div class="programmer-result-row"><span>${label}</span><strong>${result}</strong></div>`
    ).join("");
}

function convertProgrammerValue() {
    try {
        const value = parseProgrammerNumber(programmerA.value);
        programmerRows(value, "A converted");
    } catch (error) {
        programmerResult.innerHTML = `<div class="programmer-result-row"><span>Error</span><strong>${error.message || "Unable to convert this value."}</strong></div>`;
    }
}

function runProgrammerOperation(action) {
    try {
        const first = parseProgrammerNumber(programmerA.value) | 0;
        let result;

        if (action === "not") {
            result = ~first;
        } else {
            const secondInput = parseProgrammerNumber(programmerB.value);
            if ((action === "left-shift" || action === "right-shift") && (secondInput < 0 || secondInput > 31)) {
                throw new Error("Shift amount must be between 0 and 31.");
            }
            const second = secondInput | 0;

            if (action === "and") result = first & second;
            else if (action === "or") result = first | second;
            else if (action === "xor") result = first ^ second;
            else if (action === "left-shift") result = first << second;
            else if (action === "right-shift") result = first >> second;
        }

        programmerRows(result, `Operation: ${action.toUpperCase().replace("-", " ")}`);
    } catch (error) {
        programmerResult.innerHTML = `<div class="programmer-result-row"><span>Error</span><strong>${error.message || "Unable to run this operation."}</strong></div>`;
    }
}

programmerBtn.addEventListener("click", () => {
    programmerPanel.classList.add("active");
    scientificPanel.classList.remove("active");
    equationPanel.classList.remove("active");
    matrixPanel.classList.remove("active");
    statisticsPanel.classList.remove("active");
});
programmerCloseBtn.addEventListener("click", () => programmerPanel.classList.remove("active"));
convertProgrammerBtn.addEventListener("click", convertProgrammerValue);
programmerActionButtons.forEach(button => button.addEventListener("click", () => runProgrammerOperation(button.dataset.programmerAction)));

/* ==========================
        UNIT CONVERSIONS
========================== */

const conversionUnits = {
    length: {
        label: "Length",
        units: { meter: "Meter", kilometer: "Kilometer", mile: "Mile", inch: "Inch", feet: "Feet" },
        toBase: { meter: value => value, kilometer: value => value * 1000, mile: value => value * 1609.344, inch: value => value * 0.0254, feet: value => value * 0.3048 },
        fromBase: { meter: value => value, kilometer: value => value / 1000, mile: value => value / 1609.344, inch: value => value / 0.0254, feet: value => value / 0.3048 }
    },
    weight: {
        label: "Weight",
        units: { kilogram: "Kilogram (KG)", gram: "Gram", pound: "Pound" },
        toBase: { kilogram: value => value, gram: value => value / 1000, pound: value => value * 0.45359237 },
        fromBase: { kilogram: value => value, gram: value => value * 1000, pound: value => value / 0.45359237 }
    },
    temperature: {
        label: "Temperature",
        units: { celsius: "Celsius (°C)", fahrenheit: "Fahrenheit (°F)", kelvin: "Kelvin (K)" },
        toBase: { celsius: value => value, fahrenheit: value => (value - 32) * 5 / 9, kelvin: value => value - 273.15 },
        fromBase: { celsius: value => value, fahrenheit: value => value * 9 / 5 + 32, kelvin: value => value + 273.15 }
    },
    angle: {
        label: "Angle",
        units: { degree: "Degree", radian: "Radian" },
        toBase: { degree: value => value, radian: value => value * 180 / Math.PI },
        fromBase: { degree: value => value, radian: value => value * Math.PI / 180 }
    },
    time: {
        label: "Time",
        units: { hour: "Hour", minute: "Minute", second: "Second" },
        toBase: { hour: value => value * 3600, minute: value => value * 60, second: value => value },
        fromBase: { hour: value => value / 3600, minute: value => value / 60, second: value => value }
    }
};

function populateConversionUnits() {
    const category = conversionUnits[conversionCategory.value];
    const options = Object.entries(category.units)
        .map(([value, label]) => `<option value="${value}">${label}</option>`)
        .join("");
    conversionFrom.innerHTML = options;
    conversionTo.innerHTML = options;
    conversionTo.selectedIndex = Object.keys(category.units).length > 1 ? 1 : 0;
}

function convertUnit() {
    const value = Number(conversionValue.value);
    if (!Number.isFinite(value)) {
        conversionResult.innerHTML = "Enter a valid value to convert.";
        return;
    }

    const category = conversionUnits[conversionCategory.value];
    const from = conversionFrom.value;
    const to = conversionTo.value;
    const baseValue = category.toBase[from](value);
    const converted = category.fromBase[to](baseValue);
    const fromLabel = category.units[from];
    const toLabel = category.units[to];

    conversionResult.innerHTML = `<span>${formatMatrixNumber(value)} ${fromLabel}</span><strong>= ${formatMatrixNumber(converted)} ${toLabel}</strong>`;
}

conversionBtn.addEventListener("click", () => {
    conversionPanel.classList.add("active");
    scientificPanel.classList.remove("active");
    equationPanel.classList.remove("active");
    matrixPanel.classList.remove("active");
    statisticsPanel.classList.remove("active");
    programmerPanel.classList.remove("active");
});
conversionCloseBtn.addEventListener("click", () => conversionPanel.classList.remove("active"));
conversionCategory.addEventListener("change", populateConversionUnits);
convertUnitBtn.addEventListener("click", convertUnit);
populateConversionUnits();

/* ==========================
      THEME TOGGLE
========================== */

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");

    if (document.body.classList.contains("light-mode")) {
        themeBtn.textContent = "☀️";
    } else {
        themeBtn.textContent = "🌙";
    }
});

/* ==========================
       VOICE CALCULATOR
========================== */

function setVoiceStatus(message) {
    voiceStatus.textContent = message;
}

function calculatorButton(label) {
    return [...buttons].find(button => button.textContent.trim() === label);
}

function normalizeSpokenNumbers(text) {
    const englishNumbers = {
        zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
        ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
        seventeen: 17, eighteen: 18, nineteen: 19
    };
    const tens = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
    const bengaliNumbers = { "শূন্য": 0, "এক": 1, "দুই": 2, "তিন": 3, "চার": 4, "পাঁচ": 5, "ছয়": 6, "সাত": 7, "আট": 8, "নয়": 9, "দশ": 10 };

    text = text.replace(/[০-৯]/g, digit => "০১২৩৪৫৬৭৮৯".indexOf(digit));
    text = text.replace(/\b(one|two|three|four|five|six|seven|eight|nine)\s+hundred\b/g,
        (_, one) => String(englishNumbers[one] * 100));
    text = text.replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\s+(one|two|three|four|five|six|seven|eight|nine)\b/g,
        (_, ten, one) => String(tens[ten] + englishNumbers[one]));

    for (const [word, number] of Object.entries({ ...englishNumbers, ...tens })) {
        text = text.replace(new RegExp(`\\b${word}\\b`, "g"), String(number));
    }
    for (const [word, number] of Object.entries(bengaliNumbers)) {
        text = text.replaceAll(word, String(number));
    }

    return text;
}

function voiceExpression(transcript) {
    let text = normalizeSpokenNumbers(transcript.toLowerCase().trim());

    const replacements = [
        [/\b(square root of|root of)\b|বর্গমূল/g, "sqrt("],
        [/\b(to the power of|raised to|power)\b/g, "**"],
        [/\b(divided by|divide by|over)\b|ভাগ/g, "/"],
        [/\b(multiplied by|multiply by|times|into)\b|গুণ/g, "*"],
        [/\b(plus|add)\b|যোগ/g, "+"],
        [/\b(minus|subtract)\b|বিয়োগ/g, "-"],
        [/\b(open parenthesis|open bracket)\b/g, "("],
        [/\b(close parenthesis|close bracket)\b/g, ")"],
        [/\b(sine|sin)\b/g, "sin("],
        [/\b(cosine|cos)\b/g, "cos("],
        [/\b(tangent|tan)\b/g, "tan("],
        [/\b(logarithm|log)\b/g, "log("],
        [/\b(natural log|ln)\b/g, "ln("],
        [/\b(pi)\b|পাই/g, "π"],
        [/\b(point|dot)\b|দশমিক/g, "."],
        [/\b(percent|percentage)\b|শতাংশ/g, "%"],
        [/\b(squared)\b/g, "**2"],
        [/\b(cubed)\b/g, "**3"],
        [/\b(degrees?|degree)\b|ডিগ্রি/g, ""]
    ];

    replacements.forEach(([pattern, replacement]) => { text = text.replace(pattern, replacement); });
    text = text.replace(/\b(what is|calculate|compute|solve|please|equals?|equal to)\b|হিসাব করো|হিসাব করুন|সমান/g, "");
    text = text.replace(/\s+/g, "");

    const remaining = text.replace(/sqrt|sin|cos|tan|log|ln|[0-9+\-*/().,%πe]/g, "");
    if (!text || remaining) throw new Error("I could not understand that math expression.");
    return text;
}

function runVoiceCommand(transcript) {
    const command = transcript.toLowerCase();
    setVoiceStatus(`Heard: “${transcript}”`);

    if (/\b(clear|all clear)\b|মুছ/.test(command)) {
        calculatorButton("AC").click();
        return;
    }
    if (/\b(history)\b|ইতিহাস/.test(command)) {
        historyBtn.click();
        return;
    }
    if (/\b(degree|deg)\b|ডিগ্রি/.test(command) && !/\b(open|calculate|solve)\b/.test(command)) {
        calculatorButton("DEG").click();
        return;
    }
    if (/\b(radian|rad)\b|রেডিয়ান/.test(command)) {
        calculatorButton("RAD").click();
        return;
    }
    if (/\b(open )?equation/.test(command)) { equationBtn.click(); return; }
    if (/\b(open )?matrix/.test(command)) { matrixBtn.click(); return; }
    if (/\b(open )?statistics/.test(command)) { statisticsBtn.click(); return; }
    if (/\b(open )?programmer/.test(command)) { programmerBtn.click(); return; }
    if (/\b(open )?(conversion|converter)/.test(command)) { conversionBtn.click(); return; }
    if (/\b(open )?scientific/.test(command)) { scientificBtn.click(); return; }
    if (/\b(memory recall|recall memory)\b/.test(command)) { calculatorButton("MR").click(); return; }
    if (/\b(memory clear|clear memory)\b/.test(command)) { calculatorButton("MC").click(); return; }

    try {
        expression = voiceExpression(transcript);
        updateDisplay();
        calculatorButton("=").click();
    } catch (error) {
        setVoiceStatus(error.message || "Voice command could not be processed.");
    }
}

function createSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        setVoiceStatus("Voice recognition is available in Chrome or Edge.");
        return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = voiceLanguage.value;
    recognition.onstart = () => {
        isListening = true;
        voiceBtn.classList.add("listening");
        voiceBtn.setAttribute("aria-pressed", "true");
        setVoiceStatus("Listening… say a calculation or command.");
    };
    recognition.onresult = event => runVoiceCommand(event.results[event.resultIndex][0].transcript);
    recognition.onerror = event => {
        const message = event.error === "not-allowed" ? "Microphone permission was denied." : `Voice error: ${event.error}`;
        setVoiceStatus(message);
    };
    recognition.onend = () => {
        isListening = false;
        voiceBtn.classList.remove("listening");
        voiceBtn.setAttribute("aria-pressed", "false");
    };
    return recognition;
}

voiceBtn.addEventListener("click", () => {
    if (isListening && speechRecognition) {
        speechRecognition.stop();
        return;
    }

    speechRecognition = createSpeechRecognition();
    if (speechRecognition) speechRecognition.start();
});

/* ==========================
          HISTORY
========================== */

historyBtn.addEventListener("click", () => {

    if (history.length === 0) {
        alert("No history yet.");
        return;
    }

    alert(history.join("\n"));
});

/* ==========================
      DISPLAY UPDATE
========================== */

function updateDisplay() {
    expressionDisplay.textContent = expression || "0";
}

function clearCalculator() {
    expression = "";
    resultDisplay.textContent = "0";
    updateDisplay();
}

function deleteLastInput() {
    expression = expression.slice(0, -1);
    updateDisplay();
}

headerAcBtn.addEventListener("click", clearCalculator);
headerDelBtn.addEventListener("click", deleteLastInput);

function formatCalculatorAnswer(value) {
    if (displayFormat === "FIX") return value.toFixed(fixDigits);
    if (displayFormat === "SCI") return value.toExponential(8);
    return Number(value.toPrecision(12)).toString();
}

function engineeringNotation(value) {
    if (value === 0) return "0";
    const exponent = Math.floor(Math.log10(Math.abs(value)) / 3) * 3;
    const mantissa = value / 10 ** exponent;
    return `${Number(mantissa.toPrecision(10))} × 10^${exponent}`;
}

function prepareExpression(rawExpression) {
    let prepared = rawExpression.trim();
    if (!prepared) throw new Error("Enter an expression first.");

    const openingParentheses = (prepared.match(/\(/g) || []).length;
    const closingParentheses = (prepared.match(/\)/g) || []).length;
    if (closingParentheses > openingParentheses) throw new Error("Too many closing parentheses.");

    prepared += ")".repeat(openingParentheses - closingParentheses);

    // For addition and subtraction, calculators treat 10% as 10 percent of the running value.
    const relativePercentage = prepared.match(/^(.+)([+-])(\d+(?:\.\d+)?)%$/);
    if (relativePercentage) {
        const [, base, operator, percentage] = relativePercentage;
        return `(${base})${operator}((${base})*${percentage}/100)`;
    }

    return prepared.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");
}

/* ==========================
         FACTORIAL
========================== */

function factorial(n) {

    if (n < 0 || !Number.isInteger(n)) {
        return NaN;
    }

    let result = 1;

    for (let i = 2; i <= n; i++) {
        result *= i;
    }

    return result;
}

function nPr(n, r) {

    if (!Number.isInteger(n) ||
        !Number.isInteger(r) ||
        n < 0 ||
        r < 0 ||
        r > n
    ) {
        return NaN;
    }

    return factorial(n) / factorial(n - r);
}

function nCr(n, r) {

    if (!Number.isInteger(n) ||
        !Number.isInteger(r) ||
        n < 0 ||
        r < 0 ||
        r > n
    ) {
        return NaN;
    }

    return factorial(n) /
        (factorial(r) * factorial(n - r));
}

updateDisplay();

/* ==========================
       MAIN BUTTONS
========================== */

buttons.forEach(button => {

    button.addEventListener("click", () => {

        const value = button.textContent;

        if (value === "AC") {
            clearCalculator();
            return;
        }

        if (value === "DEL") {
            deleteLastInput();
            return;
        }

        if (value === "DEG") {
            angleMode = "DEG";
            resultDisplay.textContent = "DEG MODE";
            return;
        }

        if (value === "RAD") {
            angleMode = "RAD";
            resultDisplay.textContent = "RAD MODE";
            return;
        }

        if (value === "ANS") {
            expression += lastAnswer;
            updateDisplay();
            return;
        }

        if (value === "M+") {
            memoryValue += lastAnswer;
            resultDisplay.textContent = "Memory added";
            return;
        }

        if (value === "M-") {
            memoryValue -= lastAnswer;
            resultDisplay.textContent = "Memory subtracted";
            return;
        }

        if (value === "MR") {
            expression += memoryValue;
            updateDisplay();
            return;
        }

        if (value === "MC") {
            memoryValue = 0;
            resultDisplay.textContent = "Memory cleared";
            return;
        }

        if (value === "ENG") {
            resultDisplay.textContent = engineeringNotation(lastAnswer);
            return;
        }

        if (value === "FIX") {
            if (displayFormat === "FIX") {
                fixDigits = (fixDigits + 1) % 10;
            }
            displayFormat = "FIX";
            resultDisplay.textContent = formatCalculatorAnswer(lastAnswer);
            return;
        }

        if (value === "SCI") {
            displayFormat = "SCI";
            resultDisplay.textContent = formatCalculatorAnswer(lastAnswer);
            return;
        }

        if (value === "NORM") {
            displayFormat = "NORM";
            resultDisplay.textContent = formatCalculatorAnswer(lastAnswer);
            return;
        }

        if (value === "REPLAY") {
            if (lastExpression) {
                expression = lastExpression;
                updateDisplay();
            } else {
                resultDisplay.textContent = "No previous expression";
            }
            return;
        }

        if (value === "π") {
            expression += "π";
            updateDisplay();
            return;
        }

        if (value === "e") {
            expression += "e";
            updateDisplay();
            return;
        }

        if (value === "sin") {
            expression += "sin(";
            updateDisplay();
            return;
        }

        if (value === "cos") {
            expression += "cos(";
            updateDisplay();
            return;
        }

        if (value === "tan") {
            expression += "tan(";
            updateDisplay();
            return;
        }

        if (value === "sin⁻¹") {
            expression += "asin(";
            updateDisplay();
            return;
        }

        if (value === "cos⁻¹") {
            expression += "acos(";
            updateDisplay();
            return;
        }

        if (value === "tan⁻¹") {
            expression += "atan(";
            updateDisplay();
            return;
        }

        if (value === "log") {
            expression += "log(";
            updateDisplay();
            return;
        }

        if (value === "ln") {
            expression += "ln(";
            updateDisplay();
            return;
        }

        if (value === "√") {
            expression += "sqrt(";
            updateDisplay();
            return;
        }

        if (value === "x²") {
            expression += "**2";
            updateDisplay();
            return;
        }

        if (value === "x³") {
            expression += "**3";
            updateDisplay();
            return;
        }

        if (value === "xʸ") {
            expression += "**";
            updateDisplay();
            return;
        }

        if (value === "%") {
            expression += "%";
            updateDisplay();
            return;
        }

        if (value === "!") {
            expression += "!";
            updateDisplay();
            return;
        }

        if (value === "x⁻¹") {
            expression = `1/(${expression})`;
            updateDisplay();
            return;
        }

        if (value === "=") {

            try {

                lastExpression = expression;
                let exp = prepareExpression(expression);

                exp = exp.replace(/π/g, Math.PI);
                exp = exp.replace(/\be\b/g, Math.E);

                exp = exp.replace(
                    /sqrt\(([^)]+)\)/g,
                    (_, x) => Math.sqrt(eval(x))
                );

                exp = exp.replace(
                    /log\(([^)]+)\)/g,
                    (_, x) => Math.log10(eval(x))
                );

                exp = exp.replace(
                    /ln\(([^)]+)\)/g,
                    (_, x) => Math.log(eval(x))
                );

                exp = exp.replace(
                    /Math\.exp\(([^)]+)\)/g,
                    (_, x) => Math.exp(eval(x))
                );

                exp = exp.replace(
                    /abs\(([^)]+)\)/g,
                    (_, x) => Math.abs(eval(x))
                );

                exp = exp.replace(
                    /cbrt\(([^)]+)\)/g,
                    (_, x) => Math.cbrt(eval(x))
                );

                exp = exp.replace(
                    /round\(([^)]+)\)/g,
                    (_, x) => Math.round(eval(x))
                );

                exp = exp.replace(
                    /floor\(([^)]+)\)/g,
                    (_, x) => Math.floor(eval(x))
                );

                exp = exp.replace(
                    /ceil\(([^)]+)\)/g,
                    (_, x) => Math.ceil(eval(x))
                );

                exp = exp.replace(/(\d+)!/g, (_, x) => factorial(Number(x)));

                exp = exp.replace(
                    /nPr\(([^,]+),([^)]+)\)/g,
                    (_, n, r) => nPr(
                        Number(eval(n)),
                        Number(eval(r))
                    )
                );

                exp = exp.replace(
                    /nCr\(([^,]+),([^)]+)\)/g,
                    (_, n, r) => nCr(
                        Number(eval(n)),
                        Number(eval(r))
                    )
                );

                exp = exp.replace(/asin\(([^)]+)\)/g, (_, x) => {

                    let result = Math.asin(eval(x));

                    if (angleMode === "DEG") {
                        result = result * 180 / Math.PI;
                    }

                    return result;
                });

                exp = exp.replace(/acos\(([^)]+)\)/g, (_, x) => {

                    let result = Math.acos(eval(x));

                    if (angleMode === "DEG") {
                        result = result * 180 / Math.PI;
                    }

                    return result;
                });

                exp = exp.replace(/atan\(([^)]+)\)/g, (_, x) => {

                    let result = Math.atan(eval(x));

                    if (angleMode === "DEG") {
                        result = result * 180 / Math.PI;
                    }

                    return result;
                });

                exp = exp.replace(/sin\(([^)]+)\)/g, (_, x) => {

                    let val = eval(x);

                    if (angleMode === "DEG") {
                        val = val * Math.PI / 180;
                    }

                    return Math.sin(val);
                });

                exp = exp.replace(/cos\(([^)]+)\)/g, (_, x) => {

                    let val = eval(x);

                    if (angleMode === "DEG") {
                        val = val * Math.PI / 180;
                    }

                    return Math.cos(val);
                });

                exp = exp.replace(/tan\(([^)]+)\)/g, (_, x) => {

                    let val = eval(x);

                    if (angleMode === "DEG") {
                        val = val * Math.PI / 180;
                    }

                    return Math.tan(val);
                });

                const answer = eval(exp);

                if (!Number.isFinite(answer)) {
                    throw new Error("Result is not a finite number");
                }

                history.push(`${lastExpression} = ${answer}`);

                if (history.length > 50) {
                    history.shift();
                }

                lastAnswer = answer;

                resultDisplay.textContent = formatCalculatorAnswer(answer);

                expression = answer.toString();

                updateDisplay();

            } catch (error) {

                resultDisplay.textContent = error.message || "Invalid expression";
            }

            return;
        }

        expression += value;
        updateDisplay();

    });

});

/* ==========================
    SCIENTIFIC+ BUTTONS
========================== */

scientificButtons.forEach(button => {

    button.addEventListener("click", () => {

        const value = button.textContent;

        if (value === "nPr") {
            expression += "nPr(";
        } else if (value === "nCr") {
            expression += "nCr(";
        } else if (value === "EXP") {
            // JavaScript accepts scientific notation: 2e3 means 2 × 10³.
            // Starting with 1 keeps EXP usable when it is the first key pressed.
            expression += expression ? "e" : "1e";
        } else if (value === ",") {
            expression += ",";
        } else if (value === "10ˣ") {
            expression += "10**(";
        } else if (value === "eˣ") {
            expression += "Math.exp(";
        } else if (value === "|x|") {
            expression += "abs(";
        } else if (value === "∛x") {
            expression += "cbrt(";
        } else if (value === "Rand()") {
            expression += Math.random().toFixed(6);
        } else if (value === "Round()") {
            expression += "round(";
        } else if (value === "Floor()") {
            expression += "floor(";
        } else if (value === "Ceil()") {
            expression += "ceil(";
        } else {
            resultDisplay.textContent =
                `${value} coming soon`;
        }

        updateDisplay();

    });

});

/* ==========================
     KEYBOARD SUPPORT
========================== */

document.addEventListener("keydown", (event) => {

    if ("0123456789+-*/().%,".includes(event.key)) {
        expression += event.key;
        updateDisplay();
    }

    if (event.key === "Enter") {

        event.preventDefault();

        const equalButton = [...buttons]
            .find(btn => btn.textContent === "=");

        if (equalButton) {
            equalButton.click();
        }
    }

    if (event.key === "Backspace") {
        expression = expression.slice(0, -1);
        updateDisplay();
    }

    if (event.key === "Escape") {
        expression = "";
        resultDisplay.textContent = "0";
        updateDisplay();
    }
});