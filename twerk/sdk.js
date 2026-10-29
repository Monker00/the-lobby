(function () {
  var KEY = "ugh-twerk-data";

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }
  function noop() {}
  function infCoins() {
    try { return localStorage.getItem("ugh-twerk-cheat") === "1"; } catch (e) { return false; }
  }

  window.CrazyGames = {
    SDK: {
      init: function () { return Promise.resolve(); },
      environment: "local",
      isQaTool: false,
      ad: {
        hasAdblock: function () { return Promise.resolve(false); },
        requestAd: function (_type, callbacks) {
          if (!callbacks) return;
          try { if (callbacks.adStarted) callbacks.adStarted(); } catch (e) {}
          try { if (callbacks.adFinished) callbacks.adFinished(); } catch (e) {}
        }
      },
      banner: {
        requestOverlayBanners: function () {}
      },
      analytics: { trackOrder: noop },
      data: {
        getItem: function (key) {
          if (key === "SoftCurrency" && infCoins()) return "999999999";
          var data = load();
          return Object.prototype.hasOwnProperty.call(data, key) ? String(data[key]) : null;
        },
        setItem: function (key, value) {
          if (key === "SoftCurrency" && infCoins()) value = "999999999";
          var data = load();
          data[key] = String(value);
          save(data);
        },
        removeItem: function (key) {
          if (key === "SoftCurrency" && infCoins()) return;
          var data = load();
          delete data[key];
          save(data);
        },
        clear: function () { save({}); },
        syncUnityGameData: noop
      },
      user: {
        isUserAccountAvailable: false,
        systemInfo: {
          browser: { name: "demo", version: "demo" },
          countryCode: "US",
          locale: "en-US",
          os: { name: "demo", version: "demo" },
          device: { type: "desktop" },
          applicationType: "web"
        },
        getUser: function () { return Promise.reject(new Error("local")); },
        getUserToken: function () { return Promise.reject(new Error("local")); },
        getXsollaUserToken: function () { return Promise.reject(new Error("local")); },
        addScore: noop,
        addAuthListener: noop,
        showAuthPrompt: function () { return Promise.reject(new Error("local")); },
        showAccountLinkPrompt: function () { return Promise.reject(new Error("local")); }
      },
      game: {
        settings: { disableChat: false, muteAudio: false },
        happytime: noop,
        hideInviteButton: noop,
        showInviteButton: function () { return location.href; },
        inviteLink: function () { return location.href; },
        gameplayStart: noop,
        gameplayStop: noop
      }
    }
  };
})();
