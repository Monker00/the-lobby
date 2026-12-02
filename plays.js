(function () {
  var PLAY_KEY = "ugh-plays";
  var COUNT_API = "https://script.google.com/macros/s/AKfycbw8PucQQ3ekOMHHDbBK4INtzg97FVr8jSuEi-mG49ZDpL9ole2-gL0EXaXJJT-C7-C0/exec";
  var COUNT_SAME = new URL("plays/live", new URL("../", location.href)).href;
  var PENDING_KEY = "ugh-pending";
  var CLIENT_KEY = "ugh-client";
  var LAST_KEY = "ugh-last-hit";
  var TWO_MIN = 2 * 60 * 1000;
  var TEN_MIN = 4 * 60 * 1000;
  var plays = {};
  var globalPlays = null;
  var liveCounts = false;
  try { plays = JSON.parse(localStorage.getItem(PLAY_KEY) || "{}") || {}; } catch (e) { plays = {}; }

  var style = document.createElement("style");
  style.textContent = ".plays{display:inline-flex;margin-top:12px;margin-left:8px;height:30px;align-items:center;padding:0 8px;border-radius:9px;background:rgba(0,0,0,.45);color:#fff;font:600 12px system-ui,sans-serif}.plays[hidden]{display:none}.pack-total{margin:8px 0 0;color:#c9cfdb;font-size:13px}"
    + ".grid{perspective:1200px}"
    + "a.card{--rx:0deg;--ry:0deg;--ang:210deg;--gx:50%;--gy:18%;position:relative;transform:rotateX(var(--rx)) rotateY(var(--ry));transition:transform .12s linear,border-color .2s ease}"
    + "a.card::before{content:\"\";position:absolute;inset:0;z-index:5;border-radius:inherit;padding:1.5px;pointer-events:none;background:conic-gradient(from var(--ang), rgba(255,255,255,.14) 0 58%, #e8eef8 76%, #ffffff 84%, #9aa6ba 92%, rgba(255,255,255,.14) 100%);-webkit-mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);mask-composite:exclude}"
    + "a.card::after{content:\"\";position:absolute;inset:0;z-index:4;pointer-events:none;border-radius:inherit;opacity:0;background:radial-gradient(240px 140px at var(--gx) var(--gy), rgba(255,255,255,.2), transparent 62%);transition:opacity .15s}"
    + "a.card.tilting::after{opacity:1}"
    + "@media (prefers-reduced-motion: reduce){a.card{transform:none}a.card::before,a.card::after{display:none}}";
  document.head.appendChild(style);
  (function () {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var current = null;
    function clear(card) {
      card.classList.remove("tilting");
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
      card.style.removeProperty("--ang");
      card.style.removeProperty("--gx");
      card.style.removeProperty("--gy");
    }
    document.addEventListener("pointermove", function (e) {
      var card = e.target.closest && e.target.closest("a.card");
      if (current && current !== card) clear(current);
      current = card || null;
      if (!card) return;
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      card.classList.add("tilting");
      card.style.setProperty("--ry", ((px - 0.5) * 14).toFixed(2) + "deg");
      card.style.setProperty("--rx", ((0.5 - py) * 10).toFixed(2) + "deg");
      card.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
      card.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
      var ang = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI + 90;
      card.style.setProperty("--ang", ang.toFixed(1) + "deg");
    });
  })();

  function clientId() {
    var id = "";
    try { id = localStorage.getItem(CLIENT_KEY) || ""; } catch (e) {}
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      try { localStorage.setItem(CLIENT_KEY, id); } catch (e) {}
    }
    return id;
  }
  function readJson(key) {
    try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; }
  }
  function savePlays() {
    try { localStorage.setItem(PLAY_KEY, JSON.stringify(plays)); } catch (e) {}
  }
  function gameKey(href) {
    var base = location.href;
    if (!/\/$/.test(location.pathname) && !/\.[a-z0-9]+$/i.test(location.pathname)) base += "/";
    var path = new URL(href, base).pathname.replace(/^\/+/, "");
    if (path && !/\.[a-z0-9]+$/i.test(path) && path.slice(-1) !== "/") path += "/";
    return path;
  }
  function raw(key) {
    if (globalPlays && typeof globalPlays[key] === "number") return globalPlays[key];
    return (plays[key] || {}).n || 0;
  }
  function jsonp(params, base) {
    return new Promise(function (resolve, reject) {
      var cb = "ughf_" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
      var q = [];
      Object.keys(params || {}).forEach(function (k) {
        q.push(encodeURIComponent(k) + "=" + encodeURIComponent(params[k]));
      });
      q.push("callback=" + cb);
      var s = document.createElement("script");
      var done = false;
      function cleanup() {
        if (done) return;
        done = true;
        clearTimeout(timer);
        try { delete window[cb]; } catch (e) { window[cb] = undefined; }
        if (s.parentNode) s.parentNode.removeChild(s);
      }
      var timer = setTimeout(function () { cleanup(); reject(new Error("timeout")); }, 12000);
      window[cb] = function (data) { cleanup(); resolve(data); };
      s.onerror = function () { cleanup(); reject(new Error("script")); };
      s.src = base + (base.indexOf("?") >= 0 ? "&" : "?") + q.join("&");
      document.head.appendChild(s);
    });
  }
  function askCounts(params) {
    return jsonp(params, COUNT_SAME).catch(function () { return jsonp(params, COUNT_API); });
  }
  function folderKey() {
    var pack = document.body.getAttribute("data-pack") || "";
    if (pack) return pack;
    if (!document.querySelector("a.card[href], .grid a[href]")) return "";
    var path = location.pathname.replace(/^\/+/, "").replace(/index\.html?$/i, "");
    if (path && path.slice(-1) !== "/") path += "/";
    return path;
  }
  function paint() {
    var cards = document.querySelectorAll("a.card[href], .grid a[href]");
    var list = [];
    Array.prototype.forEach.call(cards, function (a) {
      if (list.indexOf(a) < 0) list.push(a);
    });
    var pack = folderKey();
    var sum = 0;
    list.forEach(function (a) {
      var n = raw(gameKey(a.getAttribute("href")));
      sum += n;
      var el = a.querySelector(".plays");
      if (!el) {
        el = document.createElement("span");
        el.className = "plays";
        var play = a.querySelector(".play");
        if (play && play.parentNode) play.parentNode.insertBefore(el, play.nextSibling);
        else a.appendChild(el);
      }
      el.hidden = false;
      el.textContent = n === 1 ? "1 play" : n + " plays";
    });
    var totalN = sum + (pack ? raw(pack) : 0);
    var total = document.getElementById("pack-total");
    if (!total) {
      var tag = document.querySelector(".tagline");
      if (tag) {
        total = document.createElement("p");
        total.id = "pack-total";
        total.className = "pack-total";
        tag.parentNode.insertBefore(total, tag.nextSibling);
      }
    }
    if (total) total.textContent = totalN === 1 ? "1 play in this folder" : totalN + " plays in this folder";
  }
  function applyGlobal(data) {
    if (!data || data.error || typeof data !== "object") return;
    if (data._file && liveCounts) return;
    if (!data._file) liveCounts = true;
    globalPlays = data;
    paint();
  }
  function commit(game) {
    var last = readJson(LAST_KEY) || {};
    if (last[game] && Date.now() - last[game] < TEN_MIN) return;
    askCounts({ action: "hit", game: game, id: clientId() }).then(function (data) {
      if (!data || data.error) return;
      last[game] = Date.now();
      try { localStorage.setItem(LAST_KEY, JSON.stringify(last)); } catch (e) {}
      var rec = plays[game] || { n: 0, t: 0 };
      if (typeof data[game] === "number") rec.n = data[game];
      else rec.n = (rec.n || 0) + 1;
      rec.t = Date.now();
      plays[game] = rec;
      savePlays();
      applyGlobal(data);
    }).catch(function () {});
  }
  function considerPending() {
    var p = readJson(PENDING_KEY);
    if (!p || !p.game) return;
    var wait = TWO_MIN - (Date.now() - p.t);
    if (wait <= 0) {
      try { localStorage.removeItem(PENDING_KEY); } catch (e) {}
      commit(p.game);
    } else setTimeout(considerPending, wait + 50);
  }
  function notePlay(game) {
    var now = Date.now();
    var p = readJson(PENDING_KEY);
    if (p && p.game && p.game !== game) {
      if (now - p.t >= TWO_MIN) commit(p.game);
      p = null;
    }
    var last = readJson(LAST_KEY) || {};
    if (p && p.game === game) return;
    if (last[game] && now - last[game] < TEN_MIN) {
      try { localStorage.removeItem(PENDING_KEY); } catch (e) {}
      return;
    }
    try { localStorage.setItem(PENDING_KEY, JSON.stringify({ game: game, t: now })); } catch (e) {}
    setTimeout(considerPending, TWO_MIN + 50);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.classList.contains("back")) return;
    var card = a.classList.contains("card") ? a : (a.closest ? a.closest("a.card") : null);
    var link = card || (a.closest && a.closest(".grid") ? a : null);
    if (!link || !link.getAttribute("href")) return;
    notePlay(gameKey(link.getAttribute("href")));
  });
  paint();
  considerPending();
  askCounts({ action: "counts" }).then(applyGlobal).catch(function () {});
})();
