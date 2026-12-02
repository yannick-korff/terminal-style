// Ratios required by WCAG AA.
const contrastChecks = [
    { color: "--text", on: "--background", needed: 4.5 },
    { color: "--text", on: "--card", needed: 4.5 },
    { color: "--text", on: "--highlight", needed: 4.5 },
    { color: "--muted", on: "--background", needed: 4.5 },
    { color: "--muted", on: "--card", needed: 4.5 },
    { color: "--accent", on: "--background", needed: 4.5 },
    { color: "--accent", on: "--card", needed: 4.5 },
    { color: "--accent", on: "--highlight", needed: 4.5 },
    { color: "--error", on: "--background", needed: 4.5 },
    { color: "--error", on: "--card", needed: 4.5 },
    { color: "--warning", on: "--background", needed: 4.5 },
    { color: "--warning", on: "--card", needed: 4.5 },
    { color: "--control-border", on: "--background", needed: 3 },
    { color: "--control-border", on: "--card", needed: 3 },
];

// Reads both themes from terminal.css, so the page always shows the real values.
function readThemeVariables() {
    const themes = { light: null, dark: null };
    const styleSheet = [...document.styleSheets].find(sheet => sheet.href?.endsWith("/terminal.css"));
    const layer = [...styleSheet.cssRules].find(rule => rule instanceof CSSLayerBlockRule);

    for (const rule of layer.cssRules) {
        if (rule instanceof CSSStyleRule && rule.selectorText === ":root") {
            themes.light = rule.style;
        }

        if (rule instanceof CSSMediaRule && rule.media.mediaText.includes("prefers-color-scheme: dark")) {
            themes.dark = rule.cssRules[0].style;
        }
    }

    return themes;
}

function setVariables(element, style) {
    for (const name of style) {
        if (name.startsWith("--")) {
            element.style.setProperty(name, style.getPropertyValue(name));
        }
    }
}

// Lets the browser resolve the color, so any CSS color notation works.
function resolveColor(element, variableName) {
    const probe = document.createElement("span");
    probe.style.color = `var(${variableName})`;
    element.append(probe);
    const channels = getComputedStyle(probe).color.match(/[\d.]+/g).slice(0, 3).map(Number);
    probe.remove();
    return channels;
}

// As defined in WCAG 2.
function relativeLuminance([red, green, blue]) {
    const linear = [red, green, blue].map(channel => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(foreground, background) {
    const lighter = Math.max(relativeLuminance(foreground), relativeLuminance(background));
    const darker = Math.min(relativeLuminance(foreground), relativeLuminance(background));
    return (lighter + 0.05) / (darker + 0.05);
}

function fillContrastTable(theme) {
    const tableBody = theme.querySelector(".contrast-table tbody");

    for (const check of contrastChecks) {
        const ratio = contrastRatio(resolveColor(theme, check.color), resolveColor(theme, check.on));
        const isTooLow = ratio < check.needed;

        const row = tableBody.insertRow();
        row.insertCell().textContent = check.color;
        row.insertCell().textContent = check.on;

        const ratioCell = row.insertCell();
        ratioCell.textContent = `${ratio.toFixed(2)}:1${isTooLow ? " too low" : ""}`;
        ratioCell.classList.toggle("contrast-too-low", isTooLow);

        row.insertCell().textContent = `${check.needed}:1`;
    }
}

function showErrorBar() {
    document.getElementById("blazor-error-ui").style.display = "block";
}

function hideErrorBar() {
    document.getElementById("blazor-error-ui").style.display = "none";
}

const sampleCards = document.getElementById("sample-cards");

for (const theme of document.querySelectorAll(".theme")) {
    theme.querySelector(".cards").append(sampleCards.content.cloneNode(true));
}

try {
    const themeVariables = readThemeVariables();

    for (const theme of document.querySelectorAll(".theme")) {
        setVariables(theme, themeVariables[theme.dataset.theme]);
        fillContrastTable(theme);
    }
} catch {
    document.getElementById("theme-error").textContent =
        "The themes could not be read from terminal.css. Open this page through a web server, see README.md.";
}

document.getElementById("show-error-bar").addEventListener("click", showErrorBar);
document.querySelector("#blazor-error-ui .dismiss").addEventListener("click", hideErrorBar);
