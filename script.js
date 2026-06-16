/* ---------- cipher logic (unchanged) ---------- */

function caesar(str, k, decrypt = false) {
    k = parseInt(k) || 0;
    if (decrypt) k = -k;
    return str.replace(/[a-z]/gi, c => {
        let base = c >= 'a' ? 97 : 65;
        return String.fromCharCode((c.charCodeAt(0) - base + k + 26) % 26 + base);
    });
}

function vigenere(str, key, decrypt = false) {
    key = key || "a";
    let j = 0;
    return str.replace(/[a-z]/gi, c => {
        let base = c >= 'a' ? 97 : 65;
        let shift = key[j % key.length].toLowerCase().charCodeAt(0) - 97;
        if (decrypt) shift = -shift;
        j++;
        return String.fromCharCode((c.charCodeAt(0) - base + shift + 26) % 26 + base);
    });
}

function atbash(str) {
    return str.replace(/[a-z]/gi, c => {
        let base = c >= 'a' ? 97 : 65;
        return String.fromCharCode(base + (25 - (c.charCodeAt(0) - base)));
    });
}

function xorCipher(str, key) {
    key = key || "1";
    return str.split('').map((c, i) =>
        String.fromCharCode(c.charCodeAt(0) ^ key.charCodeAt(i % key.length))
    ).join('');
}

function reverse(str) {
    return str.split('').reverse().join('');
}

/* ---------- UI wiring ---------- */

const cipherInfo = {
    caesar:   { needsKey: true,  placeholder: "e.g. 3",        hint: "Caesar shifts every letter by a number, like 3." },
    vigenere: { needsKey: true,  placeholder: "e.g. LEMON",    hint: "Vigen\u00e8re repeats a word as the key, like LEMON." },
    atbash:   { needsKey: false, placeholder: "No key needed", hint: "Atbash mirrors the alphabet \u2014 no key needed." },
    xor:      { needsKey: true,  placeholder: "e.g. password", hint: "XOR uses any text as the key, like a password." },
    reverse:  { needsKey: false, placeholder: "No key needed", hint: "Reverse just flips the message \u2014 no key needed." }
};

const dials = document.querySelectorAll(".dial");
const keyInput = document.getElementById("key");
const keyHint = document.getElementById("keyHint");
const textInput = document.getElementById("text");
const errorMsg = document.getElementById("errorMsg");
const outputEl = document.getElementById("output");
const copyBtn = document.getElementById("copyBtn");

let currentCipher = "caesar";
let typeTimer = null;

function selectCipher(type) {
    currentCipher = type;
    dials.forEach(d => d.setAttribute("aria-pressed", d.dataset.cipher === type ? "true" : "false"));

    const info = cipherInfo[type];
    keyInput.placeholder = info.placeholder;
    keyHint.textContent = info.hint;
    keyInput.disabled = !info.needsKey;
    if (!info.needsKey) keyInput.value = "";
    hideError();
}

dials.forEach(dial => {
    dial.addEventListener("click", () => selectCipher(dial.dataset.cipher));
});

function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.hidden = false;
}

function hideError() {
    errorMsg.hidden = true;
}

function typeOut(text) {
    clearInterval(typeTimer);
    outputEl.textContent = "";
    copyBtn.textContent = "Copy";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || text.length === 0) {
        outputEl.textContent = text;
        return;
    }

    let i = 0;
    typeTimer = setInterval(() => {
        outputEl.textContent += text[i];
        i++;
        if (i >= text.length) clearInterval(typeTimer);
    }, Math.max(8, Math.min(25, 400 / text.length)));
}

function run(mode) {
    const text = textInput.value;
    const key = keyInput.value;
    const info = cipherInfo[currentCipher];

    if (info.needsKey && !key.trim()) {
        showError(`${capitalize(currentCipher)} needs a key before it can run.`);
        outputEl.textContent = "";
        return;
    }
    hideError();

    let result = "";
    if (currentCipher === "caesar") result = caesar(text, key, mode === "decrypt");
    else if (currentCipher === "vigenere") result = vigenere(text, key, mode === "decrypt");
    else if (currentCipher === "atbash") result = atbash(text);
    else if (currentCipher === "xor") result = xorCipher(text, key);
    else if (currentCipher === "reverse") result = reverse(text);

    typeOut(result);
}

function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}

document.getElementById("encryptBtn").addEventListener("click", () => run("encrypt"));
document.getElementById("decryptBtn").addEventListener("click", () => run("decrypt"));

copyBtn.addEventListener("click", async () => {
    const value = outputEl.textContent;
    if (!value) return;
    try {
        await navigator.clipboard.writeText(value);
        copyBtn.textContent = "Copied";
        setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
    } catch (e) {
        showError("Couldn't copy automatically \u2014 select the text manually.");
    }
});

/* initialize default state */
selectCipher(currentCipher);