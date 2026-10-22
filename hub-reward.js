(function () {
  var key = window.UGH_REWARD_KEY;
  if (!key) return;
  function on() {
    try { return localStorage.getItem(key) === "1"; } catch (e) { return false; }
  }
  var box = document.createElement("div");
  box.style.cssText = "position:fixed;right:8px;bottom:8px;z-index:80;display:none;background:rgba(8,10,16,.92);color:#d5dbe8;border:1px solid rgba(255,255,255,.14);border-radius:6px;padding:8px 10px;font:12px/1.3 system-ui,sans-serif";
  var label = document.createElement("label");
  label.style.cssText = "display:flex;align-items:center;gap:6px;cursor:pointer";
  var input = document.createElement("input");
  input.type = "checkbox";
  input.checked = on();
  label.appendChild(input);
  label.appendChild(document.createTextNode("rewards"));
  box.appendChild(label);
  var mark = document.createElement("div");
  mark.style.cssText = "position:fixed;right:6px;bottom:4px;width:10px;height:2px;background:rgba(255,255,255,.35);z-index:70;display:none";
  function paint() { mark.style.display = on() ? "block" : "none"; }
  input.addEventListener("change", function () {
    try { localStorage.setItem(key, input.checked ? "1" : "0"); } catch (e) {}
    paint();
  });
  box.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
  function mount() {
    if (!document.body || box.parentNode) return;
    document.body.appendChild(box);
    document.body.appendChild(mark);
    paint();
  }
  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
  window.addEventListener("keydown", function (e) {
    if (e.code !== "KeyB" || !e.altKey || e.repeat || e.ctrlKey || e.metaKey) return;
    var tag = e.target && e.target.tagName;
    var type = e.target && e.target.type;
    if (tag === "TEXTAREA" || (tag === "INPUT" && type !== "checkbox" && type !== "radio")) return;
    e.preventDefault();
    e.stopPropagation();
    box.style.display = box.style.display === "block" ? "none" : "block";
  }, true);
})();
