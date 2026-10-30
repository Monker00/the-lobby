(function () {
  var KEY = "ugh-rh-reward";
  function on() {
    try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }
  function noop() {}
  var sdk = {
    init: function () { return Promise.resolve(); },
    setDebug: noop,
    setLogging: noop,
    gameLoadingStart: noop,
    gameLoadingFinished: noop,
    gameLoadingProgress: noop,
    gameplayStart: noop,
    gameplayStop: noop,
    customEvent: noop,
    measure: noop,
    happyTime: noop,
    logError: noop,
    roundStart: noop,
    roundEnd: noop,
    muteAd: noop,
    getURLParam: function (name) {
      try { return new URLSearchParams(location.search).get(name) || ""; } catch (e) { return ""; }
    },
    commercialBreak: function () {
      return new Promise(function (resolve) { setTimeout(resolve, 0); });
    },
    rewardedBreak: function () {
      var allow = on();
      return new Promise(function (resolve) { setTimeout(function () { resolve(allow); }, 0); });
    },
    displayAd: function (a, b, c, d) {
      if (!on()) return;
      if (typeof c === "function") c();
    },
    destroyAd: noop,
    shareableURL: function () { return Promise.resolve(location.href); },
    getUser: function () { return Promise.resolve({ username: "Player" }); },
    getToken: function () { return Promise.resolve(""); }
  };
  try {
    Object.defineProperty(window, "PokiSDK", { value: sdk, writable: false, configurable: false });
  } catch (e) {
    window.PokiSDK = sdk;
  }
})();
