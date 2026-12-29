(() => {
  const scenarios = {
    movement: {
      samples: [
        { label: "Move through a closed gate", destination: "Closed gate", gateOpen: false },
        { label: "Walk to the market", destination: "Market", gateOpen: true },
      ],
      details(sample) {
        return [["From", "Harbor"], ["Destination", sample.destination], ["Gate state", sample.gateOpen ? "Open" : "Closed"]];
      },
      check(sample) {
        return sample.gateOpen
          ? ["Accepted", "pass", "The server updates the player’s position to the market."]
          : ["Rejected", "review", "The server keeps the player at the harbor and records the rejected move."];
      },
    },
    moderation: {
      samples: [
        { label: "Player requests a chat mute", role: "Player" },
        { label: "Moderator requests a chat mute", role: "Moderator" },
      ],
      details(sample) {
        return [["Account role", sample.role], ["Requested action", "Mute chat"], ["Required role", "Moderator"]];
      },
      check(sample) {
        return sample.role === "Moderator"
          ? ["Authorized", "pass", "The server applies the moderation action and logs who performed it."]
          : ["Denied", "review", "The server leaves chat access unchanged and records the denied action."];
      },
    },
    audit: {
      samples: [
        { label: "Repeated denials in one session", events: ["denied", "denied", "denied"] },
        { label: "One denial in one session", events: ["denied"] },
      ],
      details(sample) {
        return [["Event type", "Denied action"], ["Scope", "Single session"], ["Recorded events", String(sample.events.length)]];
      },
      check(sample) {
        const denials = sample.events.filter(event => event === "denied").length;
        return denials > 1
          ? ["Flagged for review", "review", "An operator sees the related entries together and can inspect the session before taking action."]
          : ["Logged", "pass", "The event remains available in the audit trail for follow-up."];
      },
    },
  };

  const form = document.getElementById("security-controls");
  const control = document.getElementById("security-scenario");
  const sampleSelect = document.getElementById("security-sample");
  const eventDetails = document.getElementById("security-event");
  const result = document.getElementById("security-result");
  const explanation = document.getElementById("security-explanation");

  function selectedScenario() {
    return scenarios[control.value];
  }

  function showSample() {
    const scenario = selectedScenario();
    const sample = scenario.samples[sampleSelect.selectedIndex];
    eventDetails.replaceChildren(...scenario.details(sample).map(([label, value]) => {
      const row = document.createElement("div");
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value;
      row.append(term, description);
      return row;
    }));
    result.textContent = "Ready";
    delete result.dataset.tone;
    explanation.textContent = "Run the check to see the simulated result.";
  }

  function loadScenario() {
    sampleSelect.replaceChildren(...selectedScenario().samples.map(sample => new Option(sample.label)));
    showSample();
  }

  control.addEventListener("change", loadScenario);
  sampleSelect.addEventListener("change", showSample);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const scenario = selectedScenario();
    const [label, tone, message] = scenario.check(scenario.samples[sampleSelect.selectedIndex]);
    result.textContent = label;
    result.dataset.tone = tone;
    explanation.textContent = message;
  });

  loadScenario();
  form.hidden = false;
})();
