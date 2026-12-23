(function () {
  function noop() {}
  var sdk = {
    init: function () { return Promise.resolve(); },
    setDebug: noop,
    gameLoadingStart: noop,
    gameLoadingFinished: noop,
    gameLoadingProgress: noop,
    gameplayStart: noop,
    gameplayStop: noop,
    commercialBreak: function () { return Promise.resolve(); },
    rewardedBreak: function () { return Promise.resolve(false); },
    displayAd: noop,
    destroyAd: noop,
    getURLParam: function () { return ""; }
  };
  window.PokiSDK = sdk;
})();
