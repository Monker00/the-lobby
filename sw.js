/* Krillion and Cork7 tunnels. Krillion owns /_next unless the open page is Cork7. */
var VERSION = "hub-sw-11";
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

function krillionPause() {
  return "<" + "script id=\"hub-focus-pause\">(function(){if(window.__hubFocusPause)return;window.__hubFocusPause=true;"
    + "var raf=window.requestAnimationFrame.bind(window),realPerf=performance.now.bind(performance),RealDate=Date;"
    + "var origSetTimeout=window.setTimeout.bind(window),origSetInterval=window.setInterval.bind(window);"
    + "var offsetPerf=0,offsetDate=0,paused=false,holdPerf=0,holdDate=0,pending=[],deferred=[],audio=[];"
    + "var blurOn=false;try{blurOn=localStorage.getItem(\"ugh-kr-focus\")===\"1\";}catch(e){}"
    + "var away={hide:document.hidden,blur:false};"
    + "function perfNow(){return (paused?holdPerf:realPerf())-offsetPerf;}"
    + "function dateNow(){return (paused?holdDate:RealDate.now())-offsetDate;}"
    + "try{performance.now=perfNow;}catch(e){}"
    + "function HubDate(a,b,c,d,e,f,g){if(!(this instanceof HubDate))return new RealDate(dateNow()).toString();"
    + "switch(arguments.length){case 0:return new RealDate(dateNow());case 1:return new RealDate(a);case 2:return new RealDate(a,b);case 3:return new RealDate(a,b,c);case 4:return new RealDate(a,b,c,d);case 5:return new RealDate(a,b,c,d,e);case 6:return new RealDate(a,b,c,d,e,f);default:return new RealDate(a,b,c,d,e,f,g);}}"
    + "HubDate.prototype=RealDate.prototype;HubDate.now=dateNow;HubDate.parse=RealDate.parse;HubDate.UTC=RealDate.UTC;window.Date=HubDate;"
    + "var NativeAC=window.AudioContext||window.webkitAudioContext;if(NativeAC){var WrappedAC=function WrappedAC(){var ctx=Reflect.construct(NativeAC,arguments,WrappedAC);audio.push(ctx);if(paused){try{ctx.suspend();}catch(err){}}return ctx;};WrappedAC.prototype=NativeAC.prototype;try{Object.setPrototypeOf(WrappedAC,NativeAC);}catch(err){}if(window.AudioContext)window.AudioContext=WrappedAC;if(window.webkitAudioContext)window.webkitAudioContext=WrappedAC;}"
    + "window.requestAnimationFrame=function(cb){if(paused){pending.push(cb);return 0;}return raf(function(){cb(perfNow());});};"
    + "window.setTimeout=function(fn,ms){var args=Array.prototype.slice.call(arguments,2);if(typeof fn!==\"function\")return origSetTimeout.apply(window,arguments);return origSetTimeout(function(){if(paused){deferred.push(function(){fn.apply(window,args);});return;}fn.apply(window,args);},ms||0);};"
    + "window.setInterval=function(fn,ms){var args=Array.prototype.slice.call(arguments,2);if(typeof fn!==\"function\")return origSetInterval.apply(window,arguments);return origSetInterval(function(){if(paused)return;fn.apply(window,args);},ms||0);};"
    + "function pause(){if(paused)return;paused=true;holdPerf=realPerf();holdDate=RealDate.now();audio.forEach(function(ctx){try{if(ctx.state===\"running\")ctx.suspend();}catch(err){}});}"
    + "function resume(){if(!paused)return;offsetPerf+=realPerf()-holdPerf;offsetDate+=RealDate.now()-holdDate;paused=false;audio.forEach(function(ctx){try{if(ctx.state===\"suspended\")ctx.resume();}catch(err){}});var late=deferred.splice(0),frames=pending.splice(0);late.forEach(function(fn){try{fn();}catch(err){}});if(frames.length)raf(function(){frames.forEach(function(cb){try{cb(perfNow());}catch(err){}});});}"
    + "function sync(){if(away.hide||(blurOn&&away.blur))pause();else resume();}"
    + "document.addEventListener(\"visibilitychange\",function(){away.hide=document.hidden;sync();});"
    + "window.addEventListener(\"blur\",function(){if(!blurOn)return;away.blur=true;sync();});"
    + "window.addEventListener(\"focus\",function(){away.blur=false;away.hide=document.hidden;sync();});"
    + "var mark=document.createElement(\"div\");mark.id=\"kr-mark\";mark.style.cssText=\"position:fixed;right:6px;bottom:4px;width:10px;height:2px;background:rgba(255,255,255,.35);z-index:45;display:\"+(blurOn?\"block\":\"none\");"
    + "function addMark(){if(document.body)document.body.appendChild(mark);else document.addEventListener(\"DOMContentLoaded\",function(){document.body.appendChild(mark);});}"
    + "addMark();"
    + "window.addEventListener(\"keydown\",function(e){if(e.code!==\"KeyB\"||!e.altKey||e.repeat||e.ctrlKey||e.metaKey)return;var tag=e.target&&e.target.tagName;if(tag===\"TEXTAREA\"||tag===\"INPUT\")return;e.preventDefault();e.stopPropagation();blurOn=!blurOn;try{localStorage.setItem(\"ugh-kr-focus\",blurOn?\"1\":\"0\");}catch(err){}if(!blurOn)away.blur=false;mark.style.display=blurOn?\"block\":\"none\";sync();},true);"
    + "sync();})();</" + "script>";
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
    if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, function (m) { return m + krillionPause() + style + update; });
    else html = krillionPause() + style + update + html;
    if (/<\/body>/i.test(html)) html = html.replace(/<\/body>/i, back + "</body>");
    else html += back;
    return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  });
}

function smashNav(pathname) {
  return pathname === "/smash-karts" || pathname === "/smash-karts/" || pathname === "/smash-karts/index.html";
}

function serveSmash() {
  return fetch("/smash-karts/live/index.html", { credentials: "same-origin" }).then(function (res) {
    if (!res.ok) throw new Error("status");
    return res.text();
  }).then(function (html) {
    var patch = "<base href=\"/smash-karts/live/\">"
      + "<" + "script>(function(){var pairs=[[\"https://smashkartsgc.b-cdn.net\",location.origin+\"/smash-karts/gc\"],[\"https://cdn.tall.team\",location.origin+\"/smash-karts/cdn\"],[\"https://www.smashkarts.io\",location.origin+\"/smash-karts/live\"],[\"https://smashkarts.io\",location.origin+\"/smash-karts/live\"]];"
      + "function fix(url){if(typeof url!==\"string\")return url;for(var i=0;i<pairs.length;i++)if(url.indexOf(pairs[i][0])===0)return pairs[i][1]+url.slice(pairs[i][0].length);return url;}"
      + "var origFetch=window.fetch;if(origFetch)window.fetch=function(input,init){if(typeof input===\"string\")input=fix(input);else if(input&&typeof input.url===\"string\"){var next=fix(input.url);if(next!==input.url)input=new Request(next,input);}return origFetch.call(this,input,init);};"
      + "var open=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(method,url){arguments[1]=fix(url);return open.apply(this,arguments);};"
      + "var reg=navigator.serviceWorker&&navigator.serviceWorker.register.bind(navigator.serviceWorker);if(reg)navigator.serviceWorker.register=function(url,opts){if(String(url).indexOf(\"service-worker2\")!==-1)return Promise.resolve();return reg(\"/sw.js\",opts);};"
      + "navigator.serviceWorker&&navigator.serviceWorker.register(\"/sw.js\").catch(function(){});})();</" + "script>";
    var style = "<style>#hub-back{position:fixed;left:4px;bottom:3px;z-index:2147483646;font:11px sans-serif;color:rgba(255,255,255,.8);text-decoration:none;background:rgba(0,0,0,.45);padding:1px 5px;border-radius:3px}</style>";
    var back = '<a id="hub-back" href="/">all games</a>';
    if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, function (m) { return m + patch + style; });
    else html = patch + style + html;
    if (/<\/body>/i.test(html)) html = html.replace(/<\/body>/i, back + "</body>");
    else html += back;
    return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  }).catch(function () {
    return new Response("<!doctype html><title>Smash Karts</title><p style=\"font:16px sans-serif;padding:24px\">Smash Karts did not open. Reload the page.</p>", { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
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
    var patch = "<" + "script>(function(){var prefix=\"/cork7\";function fix(url){try{var u=new URL(url,location.href);if(u.origin!==location.origin)return url;if(u.pathname===\"/\"||u.pathname===\"\"){u.pathname=prefix+\"/\";return u.pathname+u.search+u.hash}}catch(e){}return url}var ps=history.pushState,rs=history.replaceState;history.pushState=function(s,t,u){return ps.call(this,s,t,u==null?u:fix(u))};history.replaceState=function(s,t,u){return rs.call(this,s,t,u==null?u:fix(u))};var assign=Location.prototype.assign,replace=Location.prototype.replace;Location.prototype.assign=function(u){return assign.call(this,fix(String(u)))};Location.prototype.replace=function(u){return replace.call(this,fix(String(u)))};document.addEventListener(\"click\",function(e){var a=e.target&&e.target.closest&&e.target.closest(\"a\");if(!a||!a.href||a.id===\"hub-back\")return;var u=new URL(a.href,location.href);if(u.origin===location.origin&&(u.pathname===\"/\"||u.pathname===\"\")){e.preventDefault();location.href=prefix+\"/\"+u.search+u.hash}},true);navigator.serviceWorker&&navigator.serviceWorker.register(\"/sw.js\").catch(function(){})})();</" + "script>";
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

function tunnelPath(pathname) {
  return pathname.indexOf("/cork7/live") === 0 || pathname.indexOf("/krillion/live") === 0 || pathname.indexOf("/smash-karts/live") === 0 || pathname.indexOf("/smash-karts/gc") === 0 || pathname.indexOf("/smash-karts/cdn") === 0;
}

self.addEventListener("fetch", function (event) {
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  // These are the proxy routes. Handling them here loops back into the same fetch.
  if (tunnelPath(url.pathname)) return;
  if (smashNav(url.pathname) && event.request.mode === "navigate") {
    event.respondWith(serveSmash());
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
