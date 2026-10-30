/* Krillion tunnel. Only /krillion, /_next, and the Krillion APIs are fetched through the hub. */
var VERSION = "krillion-2";
var LIVE = "/krillion/live";

self.addEventListener("install", function (event) {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", function (event) {
  event.waitUntil(self.clients.claim());
});

function gamePath(pathname) {
  return pathname === "/krillion" || pathname === "/krillion/" || pathname === "/krillion/index.html";
}

function assetPath(pathname) {
  return pathname.indexOf("/_next/") === 0 || pathname.indexOf("/api/krillion") === 0 || pathname === "/api/broadcast" || pathname.indexOf("/api/broadcast/") === 0 || pathname.indexOf("/krillion-sfx/") === 0 || pathname === "/favicon.ico";
}

function proxy(request, path) {
  var incoming = new URL(request.url);
  var target = new URL(LIVE + path + incoming.search, self.location.origin);
  var headers = new Headers(request.headers);
  headers.delete("host");
  if (request.method === "GET" || request.method === "HEAD") {
    return fetch(target, { method: request.method, headers: headers, redirect: "follow", credentials: "same-origin" });
  }
  return request.arrayBuffer().then(function (body) {
    return fetch(target, { method: request.method, headers: headers, body: body, redirect: "follow", credentials: "same-origin" });
  });
}

function serveGame() {
  return fetch(LIVE + "/krillion", { credentials: "same-origin" }).then(function (res) {
    return res.text();
  }).then(function (html) {
    var gate = "<" + "script>(function(){try{var v=localStorage.getItem(\"ugh-gate\"),t=+v;if(v===\"1\"){localStorage.setItem(\"ugh-gate\",String(Date.now()));return}if(t&&Date.now()-t<259200000)return}catch(e){}"
      + "var c=document.createElement(\"style\");c.textContent=\"html{background:#fff}@media (prefers-color-scheme:dark){html{background:#131316}}\";document.documentElement.appendChild(c);"
      + "var s=document.createElement(\"script\");s.src=location.origin+\"/gate.js\";document.documentElement.appendChild(s);})();</" + "script>";
    var style = "<style>html,body{margin:0;height:100%;background:#041018!important;overflow:hidden}"
      + "body>*{visibility:hidden!important}"
      + "[data-game-viewport],[data-game-viewport] *{visibility:visible!important}"
      + "[data-game-viewport]{position:fixed!important;inset:0!important;z-index:2!important;width:100%!important;height:100%!important;max-height:none!important;padding:0!important;background:#041018!important}"
      + "[data-game-viewport]>header{display:none!important}"
      + "#hub-back{visibility:visible!important;position:fixed;left:4px;bottom:3px;z-index:2147483646;font:11px sans-serif;color:rgba(255,255,255,.75);text-decoration:none;background:rgba(0,0,0,.45);padding:1px 5px;border-radius:3px}</style>";
    var update = "<" + "script>navigator.serviceWorker&&navigator.serviceWorker.register(\"/sw.js\").catch(function(){})</" + "script>";
    var back = '<a id="hub-back" href="/">all games</a>';
    if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, function (m) { return m + gate + style + update; });
    else html = gate + style + update + html;
    if (/<\/body>/i.test(html)) html = html.replace(/<\/body>/i, back + "</body>");
    else html += back;
    return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  });
}

self.addEventListener("fetch", function (event) {
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (gamePath(url.pathname)) {
    if (event.request.mode === "navigate" && url.search.indexOf("_rsc") === -1) event.respondWith(serveGame());
    else event.respondWith(proxy(event.request, "/krillion"));
    return;
  }
  if (assetPath(url.pathname)) event.respondWith(proxy(event.request, url.pathname));
});
