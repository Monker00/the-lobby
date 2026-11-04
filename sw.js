/* Krillion and Cork7 tunnels. Krillion owns /_next unless the open page is Cork7. */
var VERSION = "hub-sw-6";
var LIVE = "/krillion/live";
var CORK = "/cork7/live";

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

function proxy(request, path, base) {
  var incoming = new URL(request.url);
  var target = new URL((base || LIVE) + path + incoming.search, self.location.origin);
  var headers = new Headers(request.headers);
  headers.delete("host");
  var opts = { method: request.method, headers: headers, redirect: "follow", credentials: "same-origin" };
  // A fetched response keeps the proxy URL. Module imports would then resolve under
  // /cork7/live or /krillion/live and miss. A fresh Response keeps the page URL.
  function blank(res) {
    var out = new Headers(res.headers);
    out.delete("content-encoding");
    out.delete("content-length");
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: out });
  }
  if (request.method === "GET" || request.method === "HEAD") return fetch(target, opts).then(blank);
  return request.arrayBuffer().then(function (body) {
    opts.body = body;
    return fetch(target, opts).then(blank);
  });
}

function serveGame() {
  return fetch(LIVE + "/krillion", { credentials: "same-origin" }).then(function (res) {
    return res.text();
  }).then(function (html) {
    var style = "<style>html,body{margin:0;height:100%;background:#041018!important;overflow:hidden}"
      + "body>*{visibility:hidden!important}"
      + "[data-game-viewport],[data-game-viewport] *{visibility:visible!important}"
      + "[data-game-viewport]{position:fixed!important;inset:0!important;z-index:2!important;width:100%!important;height:100%!important;max-height:none!important;padding:0!important;background:#041018!important}"
      + "[data-game-viewport]>header{display:none!important}"
      + "#hub-back{visibility:visible!important;position:fixed;left:4px;bottom:3px;z-index:2147483646;font:11px sans-serif;color:rgba(255,255,255,.75);text-decoration:none;background:rgba(0,0,0,.45);padding:1px 5px;border-radius:3px}</style>";
    var update = "<" + "script>navigator.serviceWorker&&navigator.serviceWorker.register(\"/sw.js\").catch(function(){})</" + "script>";
    var back = '<a id="hub-back" href="/">all games</a>';
    if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, function (m) { return m + style + update; });
    else html = style + update + html;
    if (/<\/body>/i.test(html)) html = html.replace(/<\/body>/i, back + "</body>");
    else html += back;
    return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  });
}

function corkNav(pathname) {
  return pathname === "/cork7" || pathname === "/cork7/" || pathname === "/cork7/index.html";
}

function hubFile(pathname) {
  return pathname === "/" || pathname === "/index.html" || pathname === "/sw.js" || pathname === "/gate.js" || pathname === "/hub-reward.js" || pathname === "/VERSION.txt" || pathname === "/changelog" || pathname.indexOf("/changelog/") === 0 || pathname === "/request" || pathname.indexOf("/request/") === 0 || pathname === "/suggest" || pathname.indexOf("/suggest/") === 0 || pathname === "/bug" || pathname.indexOf("/bug/") === 0;
}

function fromCork(pathname) {
  return pathname === "/cork7" || pathname.indexOf("/cork7/") === 0;
}

function corkPath(pathname) {
  if (pathname.indexOf(CORK + "/") === 0) return pathname.slice(CORK.length);
  if (corkNav(pathname)) return "/";
  if (pathname.indexOf("/cork7/") === 0) return pathname.slice("/cork7".length);
  return pathname;
}

function serveCork(url) {
  return fetch(CORK + "/" + url.search, { credentials: "same-origin" }).then(function (res) {
    if (!res.ok) throw new Error("status");
    return res.text();
  }).then(function (html) {
    var patch = "<" + "script>(function(){var prefix=\"/cork7\";function fix(url){try{var u=new URL(url,location.href);if(u.origin!==location.origin)return url;if(u.pathname===\"/\"||u.pathname===\"\"){u.pathname=prefix+\"/\";return u.pathname+u.search+u.hash}}catch(e){}return url}var ps=history.pushState,rs=history.replaceState;history.pushState=function(s,t,u){return ps.call(this,s,t,u==null?u:fix(u))};history.replaceState=function(s,t,u){return rs.call(this,s,t,u==null?u:fix(u))};document.addEventListener(\"click\",function(e){var a=e.target&&e.target.closest&&e.target.closest(\"a\");if(!a||!a.href||a.id===\"hub-back\")return;var u=new URL(a.href,location.href);if(u.origin===location.origin&&(u.pathname===\"/\"||u.pathname===\"\")){e.preventDefault();location.href=prefix+\"/\"+u.search+u.hash}},true);navigator.serviceWorker&&navigator.serviceWorker.register(\"/sw.js\").catch(function(){})})();</" + "script>";
    var style = "<style>#hub-back{position:fixed;left:4px;bottom:3px;z-index:2147483646;font:11px sans-serif;color:rgba(255,255,255,.8);text-decoration:none;background:rgba(0,0,0,.45);padding:1px 5px;border-radius:3px}</style>";
    var back = '<a id="hub-back" href="/">all games</a>';
    if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, function (m) { return m + patch + style; });
    else html = patch + style + html;
    if (/<\/body>/i.test(html)) html = html.replace(/<\/body>/i, back + "</body>");
    else html += back;
    return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  }).catch(function () {
    return new Response("<!doctype html><title>Cork7</title><p style=\"font:16px sans-serif;padding:24px\">Cork7 did not open. Reload the page.</p>", { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
  });
}

self.addEventListener("fetch", function (event) {
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (corkNav(url.pathname) && event.request.mode === "navigate" && url.search.indexOf("_rsc") === -1) {
    event.respondWith(serveCork(url));
    return;
  }
  if (gamePath(url.pathname)) {
    if (event.request.mode === "navigate" && url.search.indexOf("_rsc") === -1) event.respondWith(serveGame());
    else event.respondWith(proxy(event.request, "/krillion"));
    return;
  }
  // Cork7 asks for /models, /grabs, /items, /music, and more. Proxy whatever the
  // open Cork7 page requests, except the hub's own files. Other pages stay put.
  var who = event.clientId ? self.clients.get(event.clientId) : Promise.resolve(null);
  event.respondWith(who.then(function (client) {
    var from = client ? new URL(client.url).pathname : "";
    if (fromCork(from) && !hubFile(url.pathname)) return proxy(event.request, corkPath(url.pathname), CORK);
    if (assetPath(url.pathname)) return proxy(event.request, url.pathname);
    return fetch(event.request);
  }));
});
