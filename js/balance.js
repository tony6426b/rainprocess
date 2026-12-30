(function (root) {
  "use strict";

  var DEFAULTS = {
    intake: 1000,
    evaporatedPct: 35,
    capturedPct: 80,
    communityPct: 60
  };

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function toNumber(value, fallback) {
    var n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function waterBalance(input) {
    var intake = clamp(Math.round(toNumber(input.intake, DEFAULTS.intake)), 0, 5000);
    var evaporatedPct = clamp(Math.round(toNumber(input.evaporatedPct, DEFAULTS.evaporatedPct)), 0, 80);
    var capturedPct = clamp(Math.round(toNumber(input.capturedPct, DEFAULTS.capturedPct)), 0, 100);
    var communityPct = clamp(Math.round(toNumber(input.communityPct, DEFAULTS.communityPct)), 0, 100);

    var evaporated = Math.round(intake * evaporatedPct / 100);
    var recovered = Math.round(evaporated * capturedPct / 100);
    var vented = evaporated - recovered;
    var community = Math.round(recovered * communityPct / 100);
    var recharge = recovered - community;
    var brine = intake - evaporated;

    return {
      intake: intake,
      evaporatedPct: evaporatedPct,
      capturedPct: capturedPct,
      communityPct: communityPct,
      evaporated: evaporated,
      recovered: recovered,
      community: community,
      recharge: recharge,
      vented: vented,
      brine: brine
    };
  }

  var api = { DEFAULTS: DEFAULTS, waterBalance: waterBalance };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.RainProcessBalance = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
