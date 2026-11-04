/* Saved copy of the hub password page. Pages no longer load this. */
(function () {
  var KEY = "ugh-gate";
  var THREE_DAYS = 3 * 24 * 60 * 60 * 1000;
  var EXPECTED = "a7f5397443359ea76c50be82c77f1f893a060925b51a332cc5da906f83d3344e";
  try {
    var saved = localStorage.getItem(KEY);
    var at = +saved;
    if (saved === "1") {
      localStorage.setItem(KEY, String(Date.now()));
      return;
    }
    if (at && Date.now() - at < THREE_DAYS) return;
  } catch (e) {}

  var previousTitle = "";
  var titled = false;
  function armTitle() {
    previousTitle = document.title;
    document.title = "Protected";
    titled = true;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", armTitle);
  else armTitle();
  document.documentElement.classList.add("ugh-lock");

  var style = document.createElement("style");
  style.textContent = [
    "html.ugh-lock,html.ugh-lock body{overflow:hidden!important}",
    "html.ugh-lock body{visibility:hidden!important}",
    ":root{color-scheme:light dark}",
    ".ugh-gate{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;",
    "font-family:ui-sans-serif,system-ui,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;",
    "background:#ffffff;color:#09090b}",
    ".ugh-gate form{width:100%;max-width:400px;padding:32px;background:#fafafa;border:1px solid #e4e4e7;border-radius:16px;box-sizing:border-box}",
    ".ugh-gate h1{font-size:1.25rem;line-height:1.25;letter-spacing:-0.01em;font-weight:600;margin:0 0 8px}",
    ".ugh-gate .hint{margin:0 0 20px;font-size:14px;line-height:1.4;color:#71717a}",
    ".ugh-gate .error{color:#b91c1c;background:#fef2f2;padding:10px 12px;margin:0 0 16px;font-size:13px;border-radius:8px}",
    ".ugh-gate input{width:100%;padding:11px 14px;font-size:16px;background:#ffffff;border:1px solid #d4d4d8;border-radius:8px;color:#09090b;outline:none;margin-bottom:10px;box-sizing:border-box;-webkit-text-security:disc;text-security:disc}",
    ".ugh-gate input::placeholder{-webkit-text-security:none;text-security:none;color:#a1a1aa}",
    ".ugh-gate input:focus{border-color:#71717a}",
    ".ugh-gate button{width:100%;padding:12px 14px;font-family:inherit;font-size:0.95rem;font-weight:500;background:#18181b;color:#ffffff;border:none;border-radius:8px;cursor:pointer}",
    ".ugh-gate button:hover{background:#27272a}",
    "@media (prefers-color-scheme:dark){",
    ".ugh-gate{background:#131316;color:#fafafa}",
    ".ugh-gate form{background:#1a1a1e;border-color:#2e2e33}",
    ".ugh-gate .hint{color:#a1a1aa}",
    ".ugh-gate .error{color:#f1a3a3;background:#2a1518}",
    ".ugh-gate input{background:#202024;border-color:#3f3f46;color:#fafafa}",
    ".ugh-gate input::placeholder{color:#7c7c85}",
    ".ugh-gate input:focus{border-color:#9c9ca4}",
    ".ugh-gate button{background:#fafafa;color:#131316}",
    ".ugh-gate button:hover{background:#e8e8ec}",
    "}"
  ].join("");
  document.documentElement.appendChild(style);

  var gate = document.createElement("div");
  gate.className = "ugh-gate";
  gate.innerHTML = '<form>'
    + '<h1>This site is password-protected</h1>'
    + '<p class="hint">hint: 3 unique letters</p>'
    + '<input type="text" name="password" placeholder="Enter password" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" inputmode="text" required>'
    + '<button type="submit">Unlock</button>'
    + '</form>';
  document.documentElement.appendChild(gate);

  var form = gate.querySelector("form");
  var input = gate.querySelector("input");
  var secret = "";
  function showDots(caret) {
    input.value = new Array(secret.length + 1).join("•");
    if (caret == null) return;
    try { input.setSelectionRange(caret, caret); } catch (e) {}
  }
  input.addEventListener("beforeinput", function (event) {
    var start = input.selectionStart || 0;
    var end = input.selectionEnd || 0;
    var kind = event.inputType || "";
    if (kind === "insertText" || kind === "insertFromPaste" || kind === "insertFromDrop") {
      event.preventDefault();
      var data = event.data || "";
      secret = secret.slice(0, start) + data + secret.slice(end);
      showDots(start + data.length);
    } else if (kind === "deleteContentBackward" || kind === "deleteContentForward" || kind === "deleteByCut") {
      event.preventDefault();
      if (kind === "deleteContentBackward" && start === end && start > 0) start -= 1;
      if (kind === "deleteContentForward" && start === end && end < secret.length) end += 1;
      secret = secret.slice(0, start) + secret.slice(end);
      showDots(start);
    }
  });
  input.addEventListener("input", function () {
    if (/[^•]/.test(input.value)) {
      secret = input.value;
      showDots(input.selectionStart);
    }
  });
  function lockBody() {
    if (!document.body) return;
    document.body.setAttribute("aria-hidden", "true");
    try { document.body.inert = true; } catch (e) {}
  }
  if (document.body) lockBody();
  else document.addEventListener("DOMContentLoaded", lockBody);
  setTimeout(function () { try { input.focus(); } catch (e) {} }, 0);

  function hex(buffer) {
    var bytes = new Uint8Array(buffer);
    var out = "";
    for (var i = 0; i < bytes.length; i++) out += (bytes[i] + 256).toString(16).slice(1);
    return out;
  }
  function showError() {
    var old = form.querySelector(".error");
    if (old) old.remove();
    var err = document.createElement("div");
    err.className = "error";
    err.textContent = "Wrong password.";
    form.insertBefore(err, input);
    input.focus();
    input.select();
  }
  function unlock() {
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
    if (titled) document.title = previousTitle;
    document.documentElement.classList.remove("ugh-lock");
    if (document.body) {
      document.body.removeAttribute("aria-hidden");
      try { document.body.inert = false; } catch (e) {}
    }
    gate.remove();
    style.remove();
  }
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var value = secret;
    if (!window.crypto || !crypto.subtle) {
      showError();
      return;
    }
    crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)).then(function (buffer) {
      if (hex(buffer) === EXPECTED) unlock();
      else showError();
    }).catch(function () { showError(); });
  });
})();
