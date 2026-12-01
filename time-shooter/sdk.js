(function () {
  var KEY = "ugh-time-shooter-data";
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }
  function noop() {}
  window.CrazyGames = {
    SDK: {
      init: function () { return Promise.resolve(); },
      environment: "local",
      isQaTool: false,
      ad: {
        hasAdblock: function () { return Promise.resolve(false); },
        addAdblockPopupListener: noop,
        requestAd: function (_type, callbacks) {
          if (callbacks) {
            try { if (callbacks.adStarted) callbacks.adStarted(); } catch (e) {}
            try { if (callbacks.adFinished) callbacks.adFinished(); } catch (e) {}
          }
          return Promise.resolve();
        }
      },
      banner: { requestOverlayBanners: noop, requestBanner: function () { return Promise.resolve(); } },
      analytics: { trackOrder: noop },
      data: {
        getItem: function (key) {
          var data = load();
          return Object.prototype.hasOwnProperty.call(data, key) ? String(data[key]) : null;
        },
        setItem: function (key, value) {
          var data = load();
          data[key] = String(value);
          save(data);
        },
        removeItem: function (key) {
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
          browser: { name: "Chrome", version: "120" },
          countryCode: "US",
          locale: "en-US",
          os: { name: "ChromeOS", version: "120" },
          device: { type: "desktop" },
          applicationType: "web"
        },
        getUser: function () { return Promise.reject(new Error("local")); },
        getUserToken: function () { return Promise.reject(new Error("local")); },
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
