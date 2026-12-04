/* Krillion and Cork7 tunnels. Krillion owns /_next unless the open page is Cork7. */
var VERSION = "hub-sw-27";
var LIVE = "/krillion/live";
var CORK = "/cork7/live";
var HAPPY = "/happy-wheels/live";

self.addEventListener("install", function (event) {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", function (event) {
  event.waitUntil(self.clients.claim());
});

function gameSlug(pathname) {
  if (pathname === "/krillion" || pathname === "/krillion/" || pathname === "/krillion/index.html") return "krillion";
  if (pathname === "/noillirk" || pathname === "/noillirk/" || pathname === "/noillirk/index.html") return "noillirk";
  return "";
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

function serveGame(slug) {
  return fetch(LIVE + "/" + slug, { credentials: "same-origin" }).then(function (res) {
    return res.text();
  }).then(function (html) {
    var style = "<style>html,body{margin:0;height:100%;background:#041018!important;overflow:hidden}"
      + "body>*{visibility:hidden!important}"
      + "[data-game-viewport],[data-game-viewport] *{visibility:visible!important}"
      + "[data-game-viewport]{position:fixed!important;inset:0!important;z-index:2!important;width:100%!important;height:100%!important;max-height:none!important;padding:0!important;background:#041018!important}"
      + "[data-game-viewport]>header{display:none!important}"
      + "[data-site-ads],#mediavine-wrapper,.mv-ad-box{display:none!important;visibility:hidden!important}"
      + "#hub-back{visibility:visible!important;position:fixed;left:4px;bottom:3px;z-index:2147483646;font:11px sans-serif;color:rgba(255,255,255,.75);text-decoration:none;background:rgba(0,0,0,.45);padding:1px 5px;border-radius:3px}</style>";
    var quiet = "<" + "script>(function(){var bad=/scriptwrapper|journeymv|consentmanager|amazon-adsystem|googletagmanager|doubleclick|googlesyndication|mediavine|adthrive|popads|propellerads|exoclick|mgid|taboola|outbrain|criteo|adnxs|pubmatic/i;"
      + "function badUrl(u){return bad.test(String(u||\"\"));}"
      + "var nativeOpen=window.open;window.open=function(url){if(badUrl(url))return null;return nativeOpen.apply(window,arguments);};"
      + "function trap(proto,prop){var d=Object.getOwnPropertyDescriptor(proto,prop);if(!d||!d.set)return;Object.defineProperty(proto,prop,{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){if(badUrl(v))return;d.set.call(this,v);}});}"
      + "trap(HTMLScriptElement.prototype,\"src\");trap(HTMLIFrameElement.prototype,\"src\");"
      + "var setAttr=Element.prototype.setAttribute;Element.prototype.setAttribute=function(name,value){if((name===\"src\"||name===\"href\")&&badUrl(value))return;return setAttr.call(this,name,value);};"
      + "document.addEventListener(\"click\",function(e){var a=e.target&&e.target.closest&&e.target.closest(\"a\");if(a&&a.id!==\"hub-back\"&&badUrl(a.href)){e.preventDefault();e.stopPropagation();}},true);"
      + "navigator.serviceWorker&&navigator.serviceWorker.register(\"/sw.js\").catch(function(){});})();</" + "script>";
    var cheat = "<" + "script src=\"/krillion/cheat.js\"></" + "script>";
    var back = '<a id="hub-back" href="/">all games</a>';
    if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, function (m) { return m + style + quiet + cheat; });
    else html = style + quiet + cheat + html;
    if (/<\/body>/i.test(html)) html = html.replace(/<\/body>/i, back + "</body>");
    else html += back;
    return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  });
}

function shellNav(pathname) {
  return pathname === "/shell-shockers" || pathname === "/shell-shockers/" || pathname === "/shell-shockers/index.html";
}

function serveShell() {
  return fetch("/shell-shockers/live/", { credentials: "same-origin" }).then(function (res) {
    if (!res.ok) throw new Error("status");
    return res.text();
  }).then(function (html) {
    html = html.split("https://cdn.jsdelivr.net").join("https://fastly.jsdelivr.net");
    var patch = "<base href=\"/shell-shockers/live/\">"
      + "<" + "script>(function(){"
      + "var live=location.origin+\"/shell-shockers/live\";"
      + "function mapHttp(url){if(typeof url!==\"string\")return url;try{var u=new URL(url,location.href);var host=u.hostname;if(host===\"shellshock.io\"||host===\"www.shellshock.io\")return live+u.pathname+u.search+u.hash;}catch(e){}return url;}"
      + "var origFetch=window.fetch;if(origFetch)window.fetch=function(input,init){if(typeof input===\"string\")input=mapHttp(input);else if(input&&typeof input.url===\"string\"){var next=mapHttp(input.url);if(next!==input.url)input=new Request(next,input);}return origFetch.call(this,input,init);};"
      + "var open=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(method,url){arguments[1]=mapHttp(url);return open.apply(this,arguments);};"
      + "var Orig=WebSocket;function HubSocket(url,proto){var next=String(url);try{var u=new URL(next.replace(/^ws/i,\"http\"));var shell=u.hostname===\"shellshock.io\"||u.hostname.endsWith(\".shellshock.io\");var here=u.hostname===location.hostname&&(u.pathname.indexOf(\"/matchmaker\")===0||u.pathname.indexOf(\"/services\")===0||u.pathname.indexOf(\"/game\")===0);if(shell||here){var up=u.searchParams.get(\"up\")||(shell?u.hostname:\"shellshock.io\");var q=new URLSearchParams(u.search);q.delete(\"up\");q.set(\"up\",up);next=\"wss://mathlete.pages.dev\"+u.pathname+\"?\"+q.toString();}}catch(e){}return proto===undefined?new Orig(next):new Orig(next,proto);}"
      + "HubSocket.prototype=Orig.prototype;HubSocket.CONNECTING=Orig.CONNECTING;HubSocket.OPEN=Orig.OPEN;HubSocket.CLOSING=Orig.CLOSING;HubSocket.CLOSED=Orig.CLOSED;window.WebSocket=HubSocket;"
      + "navigator.serviceWorker&&navigator.serviceWorker.register(\"/sw.js\").catch(function(){});"
      + "})();</" + "script>";
    var style = "<style>#hub-back{position:fixed;left:4px;bottom:3px;z-index:2147483646;font:11px sans-serif;color:rgba(255,255,255,.8);text-decoration:none;background:rgba(0,0,0,.45);padding:1px 5px;border-radius:3px}</style>";
    var back = '<a id="hub-back" href="/">all games</a>';
    if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, function (m) { return m + patch + style; });
    else html = patch + style + html;
    if (/<\/body>/i.test(html)) html = html.replace(/<\/body>/i, back + "</body>");
    else html += back;
    return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  }).catch(function () {
    return new Response("<!doctype html><title>Shell Shockers</title><p style=\"font:16px sans-serif;padding:24px\">Shell Shockers did not open. Reload the page.</p>", { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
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
    var patch = "<" + "script>(function(){if(window.__corkStay)return;window.__corkStay=true;var prefix=\"/cork7\";function home(u){return u.origin===location.origin&&(u.pathname===\"/\"||u.pathname===\"\"||u.pathname===\"/index.html\")&&u.searchParams.get(\"hub\")!==\"leave\";}function fixed(u){return prefix+\"/\"+u.search+u.hash;}if(window.navigation&&navigation.addEventListener){navigation.addEventListener(\"navigate\",function(e){try{var u=new URL(e.destination.url);if(!home(u))return;if(e.cancelable)e.preventDefault();var next=fixed(u);setTimeout(function(){location.assign(next);},0);}catch(err){}});}function fix(url){var raw=String(url);try{var u=new URL(raw,location.href);if(home(u))return fixed(u);}catch(e){}return raw;}var ps=history.pushState,rs=history.replaceState;history.pushState=function(s,t,u){return ps.call(this,s,t,u==null?u:fix(u));};history.replaceState=function(s,t,u){return rs.call(this,s,t,u==null?u:fix(u));};document.addEventListener(\"click\",function(e){var a=e.target&&e.target.closest&&e.target.closest(\"a\");if(!a||!a.href||a.id===\"hub-back\")return;try{var u=new URL(a.href,location.href);if(home(u)){e.preventDefault();location.assign(fixed(u));}}catch(err){}},true);navigator.serviceWorker&&navigator.serviceWorker.register(\"/sw.js\").catch(function(){});})();</" + "script>";
    var style = "<style>#hub-back{position:fixed;left:4px;bottom:3px;z-index:2147483646;font:11px sans-serif;color:rgba(255,255,255,.8);text-decoration:none;background:rgba(0,0,0,.45);padding:1px 5px;border-radius:3px}</style>";
    var back = '<a id="hub-back" href="/?hub=leave">all games</a>';
    if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, function (m) { return m + patch + style; });
    else html = patch + style + html;
    if (/<\/body>/i.test(html)) html = html.replace(/<\/body>/i, back + "</body>");
    else html += back;
    return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  }).catch(function () {
    return new Response("<!doctype html><title>Cork7</title><p style=\"font:16px sans-serif;padding:24px\">Cork7 did not open. Reload the page.</p>", { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
  });
}

function corkReferrer(request) {
  try {
    var ref = new URL(request.referrer || "");
    return ref.origin === self.location.origin && fromCork(ref.pathname);
  } catch (e) {
    return false;
  }
}

function happyNav(pathname) {
  return pathname === "/happy-wheels" || pathname === "/happy-wheels/" || pathname === "/happy-wheels/index.html";
}

function fromHappy(pathname) {
  return pathname === "/happy-wheels" || pathname.indexOf("/happy-wheels/") === 0;
}

function happyFrame(html) {
  return html.replace(
    'if(!(window.location != window.parent.location && window.location.host.endsWith("totaljerkface.com") && window.parent.location.host.endsWith("totaljerkface.com")))',
    "if(false)"
  );
}

function serveHappyFrame(path) {
  return fetch(HAPPY + path, { credentials: "same-origin" }).then(function (res) {
    return res.text().then(function (html) {
      var headers = new Headers(res.headers);
      headers.delete("content-encoding");
      headers.delete("content-length");
      headers.set("content-type", "text/html; charset=utf-8");
      headers.set("cache-control", "no-store");
      return new Response(happyFrame(html), { status: res.status, statusText: res.statusText, headers: headers });
    });
  });
}

function serveHappy() {
  return fetch(HAPPY + "/happy_wheels.tjf", { credentials: "same-origin" }).then(function (res) {
    if (!res.ok) throw new Error("status");
    return res.text();
  }).then(function (html) {
    var patch = "<base href=\"/happy-wheels/live/\">"
      + "<" + "script>navigator.serviceWorker&&navigator.serviceWorker.register(\"/sw.js\").catch(function(){});</" + "script>";
    var style = "<style>#hub-back{position:fixed;left:4px;bottom:3px;z-index:2147483646;font:11px sans-serif;color:rgba(255,255,255,.8);text-decoration:none;background:rgba(0,0,0,.45);padding:1px 5px;border-radius:3px}</style>";
    var back = '<a id="hub-back" href="/?hub=leave">all games</a>';
    if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, function (m) { return m + patch + style; });
    else html = patch + style + html;
    if (/<\/body>/i.test(html)) html = html.replace(/<\/body>/i, back + "</body>");
    else html += back;
    return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  }).catch(function () {
    return new Response("<!doctype html><title>Happy Wheels</title><p style=\"font:16px sans-serif;padding:24px\">Happy Wheels did not open. Reload the page.</p>", { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
  });
}

function happyPath(pathname) {
  if (pathname.indexOf(HAPPY + "/") === 0) return pathname.slice(HAPPY.length);
  if (pathname.indexOf("/happy-wheels/") === 0) return pathname.slice("/happy-wheels".length);
  return pathname;
}

function tunnelPath(pathname) {
  return pathname.indexOf("/cork7/live") === 0 || pathname.indexOf("/happy-wheels/live") === 0 || pathname.indexOf("/krillion/live") === 0 || pathname.indexOf("/smash-karts/live") === 0 || pathname.indexOf("/smash-karts/gc") === 0 || pathname.indexOf("/smash-karts/cdn") === 0 || pathname.indexOf("/shell-shockers/live") === 0 || pathname.indexOf("/mcsm/live") === 0 || pathname.indexOf("/gta/re3") === 0;
}

function serveMcsm() {
  return fetch("/mcsm/live/index.html", { credentials: "same-origin" }).then(function (res) {
    return res.text().then(function (html) {
      var link = "<a href=\"/\" style=\"position:fixed;left:4px;bottom:3px;z-index:40;font:11px sans-serif;color:rgba(255,255,255,.85);text-decoration:none;background:rgba(0,0,0,.55);padding:1px 5px;border-radius:3px\">all games</a>";
      var save = "<button id=\"mcsm-save\" type=\"button\" hidden style=\"position:fixed;right:8px;bottom:8px;z-index:40;height:28px;padding:0 10px;border:0;border-radius:8px;background:#fff;color:#000;font:700 13px sans-serif;cursor:pointer\">Save</button>" +
        "<script>(function(){" +
        "var btn=document.getElementById('mcsm-save');" +
        "var start=document.getElementById('start');" +
        "function arm(){if(btn)btn.hidden=false;}" +
        "if(start)start.addEventListener('click',arm);" +
        "if(typeof luaRun==='function'){" +
        "luaRun('if ThreadStart and not mcsmKeepSave then mcsmKeepSave=true ThreadStart(function() local waited=0 while true do Sleep(1) waited=waited+1 local asked=false pcall(function() if FileExists and FileExists(\"mcsm-save-request\") then asked=true if FileDelete then FileDelete(\"mcsm-save-request\") end end end) if asked or waited>=12 then waited=0 pcall(function() if IsSaving and IsSaving() then return end if SaveGame then SaveGame() elseif SaveGameIncremental then SaveGameIncremental() end end) end end end) end end'," +
        "/^Menu_Main_Start\\(\\)/,true);" +
        "}" +
        "function flush(){var files=window.MCSMFiles;if(!files)return;try{if(files.handles&&files.flush)files.handles.forEach(function(file,handle){try{files.flush(handle);}catch(e){}});}catch(e){}try{if(files.entries&&files.persist)files.entries.forEach(function(entry){try{if(entry&&entry.dynamic)files.persist(entry);}catch(e){}});}catch(e){}}" +
        "function ask(){var files=window.MCSMFiles;try{if(files&&files.open){var handle=files.open('mcsm-save-request',2);if(handle>=0){files.write(handle,new Uint8Array([1]));files.close(handle);}}}catch(e){}flush();setTimeout(flush,1200);setTimeout(flush,2500);}" +
        "if(btn)btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var label=btn.textContent;btn.textContent='Saving';ask();setTimeout(function(){btn.textContent='Saved';},400);setTimeout(function(){btn.textContent=label;},1600);});" +
        "setInterval(flush,12000);" +
        "})();</" + "script>";
      html = html.replace("</body>", save + link + "</body>");
      return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    });
  }).catch(function () {
    return new Response("<!doctype html><title>Minecraft: Story Mode</title><p style=\"font:16px sans-serif;padding:24px\">Minecraft: Story Mode did not open. Reload the page.</p>", { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
  });
}

self.addEventListener("fetch", function (event) {
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf("/shell-shockers/live/") === 0 && /\.js(\?|$)/.test(url.pathname)) {
    event.respondWith(fetch(event.request).then(function (res) {
      return res.text().then(function (text) {
        text = text.replace("function Wl(){return window.location.hostname.endsWith(\"pages.dev\")}", "function Wl(){return true}");
        text = text.split("${l}://${window.location.hostname}/game/${n}?up=").join("wss://mathlete.pages.dev/game/${n}?up=");
        text = text.split("${location.hostname}/services/").join("mathlete.pages.dev/services/?up=shellshock.io");
        text = text.split("https://cdn.jsdelivr.net").join("https://fastly.jsdelivr.net");
        var headers = new Headers(res.headers);
        headers.delete("content-encoding");
        headers.delete("content-length");
        headers.set("content-type", "text/javascript; charset=utf-8");
        headers.set("cache-control", "no-store");
        return new Response(text, { status: res.status, statusText: res.statusText, headers: headers });
      });
    }));
    return;
  }
  if (event.request.mode === "navigate" && (url.pathname === "/mcsm/live" || url.pathname === "/mcsm/live/" || url.pathname === "/mcsm/live/index.html")) {
    event.respondWith(serveMcsm());
    return;
  }
  // These are the proxy routes. Handling them here loops back into the same fetch.
  if (url.pathname === "/happy-wheels/live/happy-wheels-js/index.tjf" || url.pathname === "/happy-wheels/happy-wheels-js/index.tjf") {
    event.respondWith(serveHappyFrame("/happy-wheels-js/index.tjf"));
    return;
  }
  if (tunnelPath(url.pathname)) return;
  // Play calls location.assign("/?park=..."). That URL is the hub. Send it back
  // under /cork7 before the hub page can load. The back link uses ?hub=leave.
  if (event.request.mode === "navigate" && corkReferrer(event.request) && (url.pathname === "/" || url.pathname === "/index.html") && url.searchParams.get("hub") !== "leave") {
    event.respondWith(Response.redirect(new URL("/cork7/" + url.search + url.hash, self.location.origin).toString(), 302));
    return;
  }
  if (event.request.mode === "navigate" && corkNav(url.pathname)) {
    event.respondWith(serveCork(url));
    return;
  }
  if (shellNav(url.pathname) && event.request.mode === "navigate") {
    event.respondWith(serveShell());
    return;
  }
  if (smashNav(url.pathname) && event.request.mode === "navigate") {
    event.respondWith(serveSmash());
    return;
  }
  if (happyNav(url.pathname) && event.request.mode === "navigate") {
    event.respondWith(serveHappy());
    return;
  }
  var slug = gameSlug(url.pathname);
  if (slug) {
    if (event.request.mode === "navigate" && url.search.indexOf("_rsc") === -1) event.respondWith(serveGame(slug));
    else event.respondWith(proxy(event.request, "/" + slug));
    return;
  }
  // Cork7 asks for /models, /grabs, /items, /music, and more. Proxy whatever the
  // open Cork7 page requests, except the hub's own files. Other pages stay put.
  var who = event.clientId ? self.clients.get(event.clientId) : Promise.resolve(null);
  event.respondWith(who.then(function (client) {
    var from = client ? new URL(client.url).pathname : "";
    if (fromCork(from) && !hubFile(url.pathname)) return proxy(event.request, corkPath(url.pathname), CORK);
    if (fromHappy(from) && !hubFile(url.pathname) && !fromCork(url.pathname)) return proxy(event.request, happyPath(url.pathname), HAPPY);
    if (assetPath(url.pathname)) return proxy(event.request, url.pathname);
    return fetch(event.request);
  }));
});
