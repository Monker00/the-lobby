(function () {
  var path = location.pathname;
  var noil = path.indexOf("/noillirk") === 0;
  if (path.indexOf("/krillion") !== 0 && !noil) return;
  var storeKey = noil ? "ugh-no-tokens" : "ugh-kr-tokens";
  var channel = noil ? "noillirk:wallet" : "krillion:wallet";
  var shopBit = noil ? "/api/noillirk/shop" : "/api/krillion/shop";
  var prices = { plankton: 1500, tooclever: 4000, schooler: 10000, rare: 25000, deepcut: 60000, krillion: 150000 };
  var rarity = {
    "emote-laugh": "plankton", "emote-cry": "plankton", "emote-thumbs": "plankton", "emote-angry": "plankton",
    "emote-hello": "plankton", "emote-yawn": "plankton", "emote-shrug": "plankton", "emote-think": "plankton", "emote-sweat": "plankton",
    "emote-facepalm": "tooclever", "emote-smug": "tooclever", "emote-clap": "tooclever", "emote-blush": "tooclever",
    "emote-peace": "tooclever", "emote-wow": "tooclever", "emote-sleepy": "tooclever", "emote-raspberry": "tooclever",
    "emote-shush": "tooclever", "emote-talk": "tooclever",
    "emote-kiss": "schooler", "emote-nerd": "schooler", "emote-drool": "schooler", "emote-love": "schooler",
    "emote-plead": "schooler", "emote-flex": "schooler", "emote-gg": "schooler", "emote-ez": "schooler",
    "emote-ticktock": "schooler", "emote-loser": "schooler",
    "emote-scream": "rare", "emote-cool": "rare", "emote-popcorn": "rare", "emote-clown": "rare", "emote-party": "rare",
    "emote-salty": "rare", "emote-bonk": "rare",
    "emote-pirate": "deepcut", "emote-bugeyes": "deepcut", "emote-rip": "deepcut", "emote-mugshot": "deepcut",
    "emote-rich": "krillion", "emote-bow": "krillion"
  };
  var free = { "emote-laugh": 1, "emote-cry": 1, "emote-thumbs": 1, "emote-angry": 1 };

  function read() {
    try {
      var raw = localStorage.getItem(storeKey);
      if (raw == null || raw === "") return null;
      var n = parseInt(raw, 10);
      return isFinite(n) && n >= 0 ? n : null;
    } catch (e) { return null; }
  }
  function save(n) {
    try { localStorage.setItem(storeKey, String(n)); } catch (e) {}
  }
  function costOf(id) {
    if (!id || free[id]) return 0;
    var tier = rarity[id];
    if (!tier || prices[tier] == null) return null;
    return prices[tier];
  }
  function jsonResponse(data) {
    return new Response(JSON.stringify(data), { status: 200, headers: { "content-type": "application/json" } });
  }
  function pushBalance(n) {
    try {
      var bus = new BroadcastChannel(channel);
      bus.postMessage({ balance: n, tokens: 0 });
      bus.close();
    } catch (e) {}
  }
  var orig = window.fetch;
  if (orig) {
    window.fetch = function (input, init) {
      var url = typeof input === "string" ? input : (input && input.url) || "";
      if (url.indexOf(shopBit) === -1) return orig.apply(this, arguments);
      var method = ((init && init.method) || (input && input.method) || "GET").toUpperCase();
      var bodyText = init && typeof init.body === "string" ? init.body : "";
      return orig.apply(this, arguments).then(function (res) {
        var n = read();
        if (n == null) return res;
        return res.clone().json().then(function (data) {
          if (!data || typeof data !== "object") return res;
          if (method === "GET") {
            data.balance = n;
            return jsonResponse(data);
          }
          if (method !== "POST") {
            data.balance = n;
            return jsonResponse(data);
          }
          var req = {};
          try { req = JSON.parse(bodyText || "{}"); } catch (e) {}
          if (req.action === "buy" && req.item) {
            var cost = costOf(req.item);
            if (data.ok === true && cost != null) {
              n = Math.max(0, n - cost);
              save(n);
            } else if ((data.why === "short" || data.ok !== true) && cost != null && n >= cost) {
              n -= cost;
              save(n);
              data.ok = true;
              delete data.why;
              var list = req.item.indexOf("emote-") === 0 ? "emotes" : "items";
              data[list] = Array.isArray(data[list]) ? data[list].slice() : [];
              if (data[list].indexOf(req.item) === -1) data[list].push(req.item);
            }
          }
          data.balance = read() == null ? n : read();
          return jsonResponse(data);
        }).catch(function () { return res; });
      });
    };
  }

  var box = document.createElement("div");
  box.style.cssText = "position:fixed;right:8px;bottom:8px;z-index:2147483646;display:none;background:rgba(8,10,16,.94);color:#d5dbe8;border:1px solid rgba(255,255,255,.16);border-radius:8px;padding:8px 10px;font:12px/1.3 system-ui,sans-serif";
  var label = document.createElement("div");
  label.textContent = "tokens";
  label.style.marginBottom = "6px";
  var row = document.createElement("div");
  row.style.cssText = "display:flex;gap:6px;align-items:center";
  var input = document.createElement("input");
  input.type = "number";
  input.min = "0";
  input.step = "1";
  input.placeholder = "amount";
  input.style.cssText = "width:96px;height:26px;border-radius:6px;border:1px solid rgba(255,255,255,.2);background:#111;color:#fff;padding:0 6px";
  var button = document.createElement("button");
  button.type = "button";
  button.textContent = "Set";
  button.style.cssText = "height:26px;border:0;border-radius:6px;background:#fff;color:#000;font-weight:700;padding:0 8px;cursor:pointer";
  row.appendChild(input);
  row.appendChild(button);
  box.appendChild(label);
  box.appendChild(row);
  box.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
  button.addEventListener("click", function () {
    var n = parseInt(input.value, 10);
    if (!isFinite(n) || n < 0) return;
    save(Math.floor(n));
    pushBalance(Math.floor(n));
  });
  function mount() {
    if (!document.body || box.parentNode) return;
    document.body.appendChild(box);
    var have = read();
    if (have != null) input.value = String(have);
  }
  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
  window.addEventListener("keydown", function (e) {
    if (e.code !== "KeyB" || !e.altKey || e.repeat || e.ctrlKey || e.metaKey) return;
    if (box.contains(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    box.style.display = box.style.display === "block" ? "none" : "block";
  }, true);
})();
