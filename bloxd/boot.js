(function () {
  try { localStorage.setItem("cookieConsentDate", new Date().toISOString()); } catch (e) {}

  var LIVE = ["/static/", "/textures/", "/index/", "/assets/", "/media/", "/audio/", "/sounds/", "/models/", "/auth-callback/", "/game-assets/", "/favicon", "/manifest.json", "/apple-touch", "/android-chrome"];

  function needsLive(path) {
    for (var i = 0; i < LIVE.length; i++) if (path.indexOf(LIVE[i]) === 0) return true;
    return false;
  }

  function rewrite(raw) {
    if (raw == null || typeof raw !== "string") return raw;
    if (!raw || raw.indexOf("data:") === 0 || raw.indexOf("blob:") === 0 || raw.indexOf("javascript:") === 0) return raw;
    var u;
    try { u = new URL(raw, location.href); } catch (e) { return raw; }
    if (u.protocol === "ws:" || u.protocol === "wss:") return raw;
    if (u.protocol !== "http:" && u.protocol !== "https:") return raw;
    var path = u.pathname + u.search + u.hash;
    var same = u.hostname === location.hostname && String(u.port || "") === String(location.port || "");
    if (same) {
      if (u.pathname.indexOf("/bloxd/") === 0) return u.href;
      if (needsLive(u.pathname)) return location.origin + "/bloxd/live" + path;
      return u.href;
    }
    if (u.hostname === "bloxd.io" || u.hostname === "www.bloxd.io") return location.origin + "/bloxd/live" + path;
    var m = u.hostname.match(/^static(\d+)\.bloxd\.io$/);
    if (m) return location.origin + "/bloxd/s" + m[1] + path;
    if (u.hostname === "cdn.bloxd.io") return location.origin + "/bloxd/cdn" + path;
    m = u.hostname.match(/^social(\d+)\.bloxd\.io$/);
    if (m) return location.origin + "/bloxd/soc" + m[1] + path;
    if (u.hostname === "raw.githubusercontent.com" && u.pathname.indexOf("/Bloxdy/") === 0) return location.origin + "/bloxd/pack" + u.pathname + u.search;
    if (u.hostname.endsWith(".bloxd.io")) return location.origin + "/bloxd/host/" + u.hostname + path;
    return u.href;
  }

  function rewriteStyle(value) {
    if (typeof value !== "string" || value.indexOf("url(") === -1) return value;
    return value.replace(/url\((['"]?)([^)'"]+)\1\)/g, function (all, q, url) {
      var next = rewrite(url);
      return next === url ? all : "url(" + q + next + q + ")";
    });
  }

  function patchProp(proto, prop, map) {
    var desc = Object.getOwnPropertyDescriptor(proto, prop);
    if (!desc || !desc.set || desc.set.__bloxd) return;
    function set(v) { desc.set.call(this, map(v)); }
    set.__bloxd = true;
    Object.defineProperty(proto, prop, { configurable: true, enumerable: desc.enumerable, get: desc.get, set: set });
  }

  [HTMLScriptElement, HTMLImageElement, HTMLLinkElement, HTMLMediaElement, HTMLSourceElement, HTMLIFrameElement].forEach(function (Ctor) {
    if (!Ctor) return;
    patchProp(Ctor.prototype, "src", rewrite);
    if (Ctor === HTMLLinkElement) patchProp(Ctor.prototype, "href", rewrite);
  });
  if (window.CSSStyleDeclaration) patchProp(CSSStyleDeclaration.prototype, "cssText", rewriteStyle);

  var origSet = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (name, value) {
    if (typeof value === "string") {
      if (name === "src" || name === "href" || name === "poster") value = rewrite(value);
      else if (name === "style") value = rewriteStyle(value);
    }
    return origSet.call(this, name, value);
  };

  function fixEl(el) {
    if (!el || el.nodeType !== 1) return;
    ["src", "href", "poster"].forEach(function (attr) {
      if (!el.hasAttribute || !el.hasAttribute(attr)) return;
      var cur = el.getAttribute(attr);
      var next = rewrite(cur);
      if (next && next !== cur) origSet.call(el, attr, next);
    });
    if (el.hasAttribute && el.hasAttribute("style")) {
      var style = el.getAttribute("style");
      var nextStyle = rewriteStyle(style);
      if (nextStyle !== style) origSet.call(el, "style", nextStyle);
    }
  }

  function walk(node) {
    if (!node || node.nodeType !== 1) return;
    fixEl(node);
    var kids = node.children || [];
    for (var i = 0; i < kids.length; i++) walk(kids[i]);
  }

  new MutationObserver(function (records) {
    records.forEach(function (rec) {
      if (rec.type === "attributes") fixEl(rec.target);
      else if (rec.type === "childList") rec.addedNodes.forEach(walk);
    });
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["src", "href", "poster", "style"] });

  var origFetch = window.fetch;
  window.fetch = function (input, init) {
    if (typeof input === "string") return origFetch.call(this, rewrite(input), init);
    if (typeof URL !== "undefined" && input instanceof URL) return origFetch.call(this, rewrite(input.href), init);
    if (input && input.url) {
      var next = rewrite(input.url);
      if (next !== input.url) input = new Request(next, input);
    }
    return origFetch.call(this, input, init);
  };

  var origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url) {
    arguments[1] = rewrite(String(url));
    return origOpen.apply(this, arguments);
  };

  function dismissPrivacy() {
    var title = document.querySelector(".PromptGenericPopupTitle");
    if (!title || title.textContent.indexOf("Privacy") === -1) return;
    var buttons = document.querySelectorAll("button, .GenericButton, [role='button']");
    for (var i = 0; i < buttons.length; i++) {
      if ((buttons[i].textContent || "").trim() === "Agree") {
        buttons[i].click();
        return;
      }
    }
  }
  setInterval(dismissPrivacy, 400);

  window.__bloxdLog = [];
  var origErr = console.error;
  console.error = function () {
    try { window.__bloxdLog.push(Array.prototype.join.call(arguments, " ").slice(0, 240)); } catch (e) {}
    return origErr.apply(this, arguments);
  };
  window.__bloxdRewrite = rewrite;
})();
