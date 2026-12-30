(function () {
  "use strict";

  function formatVolume(n) {
    return Number(n).toLocaleString("en-US") + " m\u00b3/day";
  }

  function initOverview() {
    var root = document.querySelector("[data-overview]");
    if (!root) return;

    var stages = {
      "01": {
        title: "Ocean intake",
        detail: "A screened coastal intake feeds the inland pipeline. Site selection and intake velocity would need to account for marine life."
      },
      "02": {
        title: "Solar-powered pumping",
        detail: "Photovoltaic panels supply electricity for pumps and controls. Mount the pipe on supports to avoid continuous trenching. Reuse road or utility corridors where condition, capacity, and permissions allow."
      },
      "03": {
        title: "Concentrated solar heat",
        detail: "Solar-thermal collectors focus sunlight onto a receiver that supplies heat to an evaporator. The photovoltaic panels generate electricity; the collectors supply heat. Salt stays in a concentrated brine stream. Evaporating water takes a lot of heat, so a pilot would measure how much energy the solar heat and steam vent design needs."
      },
      "04": {
        title: "Robotic cleaning",
        detail: "Inspection and cleaning robots service isolated pipe sections. Removed deposits and concentrated brine need separate collection and approved disposal."
      },
      "05": {
        title: "Distributed vapor vents",
        detail: "Where safe and permitted, vent stations could release steam that is not routed to a condenser. Steam adds moisture to the air and can form a visible plume as it cools. Cloud formation and rainfall depend on weather. Vented steam is not recovered water, and vents cannot reliably deliver rain to a target area."
      },
      "06": {
        title: "Freshwater access and recharge",
        detail: "Route steam to controlled condensers and test and treat the recovered water before any use. Community pickup sites can offer container filling or protected pump connections to approved local lines. A separate outlet can supply permitted aquifer recharge. Purified water may also be studied for salt-bed restoration where rewetting is appropriate."
      }
    };

    var detailTitle = root.querySelector("[data-stage-title]");
    var detailBody = root.querySelector("[data-stage-detail]");
    var buttons = Array.prototype.slice.call(root.querySelectorAll("[data-stage]"));
    var markers = Array.prototype.slice.call(root.querySelectorAll("[data-marker]"));

    function selectStage(id, updateHash) {
      if (!stages[id]) id = "06";
      buttons.forEach(function (btn) {
        var on = btn.getAttribute("data-stage") === id;
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
      markers.forEach(function (marker) {
        marker.classList.toggle("is-active", marker.getAttribute("data-marker") === id);
      });
      detailTitle.textContent = stages[id].title;
      detailBody.textContent = stages[id].detail;
      if (updateHash) {
        history.replaceState(null, "", "#stage-" + id);
      }
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectStage(btn.getAttribute("data-stage"), true);
      });
    });

    markers.forEach(function (marker) {
      marker.addEventListener("click", function () {
        selectStage(marker.getAttribute("data-marker"), true);
      });
      marker.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectStage(marker.getAttribute("data-marker"), true);
        }
      });
    });

    var hash = (location.hash || "").replace("#stage-", "");
    selectStage(stages[hash] ? hash : "06", false);

    var aquiferToggle = root.querySelector("#aquifer-toggle");
    var aquiferLayer = root.querySelector("#aquifer-layer");
    var aquiferLegend = root.querySelector("[data-legend-aquifer]");

    function setAquifer(on) {
      if (on) {
        aquiferLayer.removeAttribute("hidden");
        aquiferLegend.removeAttribute("hidden");
      } else {
        aquiferLayer.setAttribute("hidden", "");
        aquiferLegend.setAttribute("hidden", "");
      }
      aquiferToggle.checked = on;
    }

    if (aquiferToggle) {
      aquiferToggle.addEventListener("change", function () {
        setAquifer(aquiferToggle.checked);
      });
      setAquifer(true);
    }
  }

  function initSimulator() {
    var form = document.querySelector("[data-simulator]");
    if (!form || !window.RainProcessBalance) return;

    var defaults = window.RainProcessBalance.DEFAULTS;
    var fields = {
      intake: form.querySelector("#intake"),
      evaporatedPct: form.querySelector("#evaporated"),
      capturedPct: form.querySelector("#captured"),
      communityPct: form.querySelector("#community-share")
    };
    var outputs = {
      intake: form.querySelector("[data-out-intake]"),
      evaporatedPct: form.querySelector("[data-out-evaporated]"),
      capturedPct: form.querySelector("[data-out-captured]"),
      communityPct: form.querySelector("[data-out-community-share]")
    };
    var results = {
      recovered: form.querySelector("[data-recovered]"),
      community: form.querySelector("[data-community]"),
      recharge: form.querySelector("[data-recharge]"),
      vented: form.querySelector("[data-vented]"),
      brine: form.querySelector("[data-brine]")
    };

    function read() {
      return window.RainProcessBalance.waterBalance({
        intake: fields.intake.value,
        evaporatedPct: fields.evaporatedPct.value,
        capturedPct: fields.capturedPct.value,
        communityPct: fields.communityPct.value
      });
    }

    function render() {
      var bal = read();
      fields.intake.value = String(bal.intake);
      fields.evaporatedPct.value = String(bal.evaporatedPct);
      fields.capturedPct.value = String(bal.capturedPct);
      fields.communityPct.value = String(bal.communityPct);
      outputs.intake.value = formatVolume(bal.intake);
      outputs.evaporatedPct.value = bal.evaporatedPct + "%";
      outputs.capturedPct.value = bal.capturedPct + "%";
      outputs.communityPct.value = bal.communityPct + "%";
      results.recovered.textContent = Number(bal.recovered).toLocaleString("en-US");
      results.community.textContent = formatVolume(bal.community);
      results.recharge.textContent = formatVolume(bal.recharge);
      results.vented.textContent = formatVolume(bal.vented);
      results.brine.textContent = formatVolume(bal.brine);
    }

    Object.keys(fields).forEach(function (key) {
      fields[key].addEventListener("input", render);
    });

    form.querySelector("[data-reset]").addEventListener("click", function () {
      fields.intake.value = String(defaults.intake);
      fields.evaporatedPct.value = String(defaults.evaporatedPct);
      fields.capturedPct.value = String(defaults.capturedPct);
      fields.communityPct.value = String(defaults.communityPct);
      render();
    });

    render();
  }

  function initProposal() {
    var root = document.querySelector("[data-proposal]");
    if (!root) return;

    root.querySelectorAll("[data-acc]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var expanded = btn.getAttribute("aria-expanded") === "true";
        var panel = document.getElementById(btn.getAttribute("aria-controls"));
        btn.setAttribute("aria-expanded", expanded ? "false" : "true");
        btn.querySelector(".plus").textContent = expanded ? "+" : "\u2212";
        if (expanded) panel.setAttribute("hidden", "");
        else panel.removeAttribute("hidden");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initOverview();
    initSimulator();
    initProposal();
  });
})();
