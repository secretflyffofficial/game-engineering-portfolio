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
        const allowed = sample.gateOpen;
        const reason = allowed ? "The server moves the player to the market." : "The player stays at the harbor because the gate is closed.";
        return {
          entries: [
            ["Movement request received", "Received", "neutral", "The player requests a move from the harbor."],
            ["Gate state checked", allowed ? "Passed" : "Failed", allowed ? "allowed" : "blocked", allowed ? "The world state marks the route to the market as open." : "The world state marks this route as closed."],
            [allowed ? "Movement accepted" : "Movement rejected", allowed ? "Allowed" : "Blocked", allowed ? "allowed" : "blocked", reason],
            ["Decision recorded", "Logged", "neutral", allowed ? "The audit entry records the accepted move." : "The audit entry records the closed gate as the reason."],
          ],
          summary: reason,
        };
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
        const allowed = sample.role === "Moderator";
        const reason = allowed ? "The server applies the chat mute because the account has the moderator role." : "The server leaves chat access unchanged because the account lacks the moderator role.";
        return {
          entries: [
            ["Moderation request received", "Received", "neutral", "An account requests a chat mute."],
            ["Account role checked", allowed ? "Passed" : "Failed", allowed ? "allowed" : "blocked", "The account has the " + sample.role.toLowerCase() + " role. A chat mute requires a moderator."],
            [allowed ? "Chat mute authorized" : "Chat mute denied", allowed ? "Allowed" : "Blocked", allowed ? "allowed" : "blocked", reason],
            ["Decision recorded", "Logged", "neutral", "The audit entry records the account role and result."],
          ],
          summary: reason,
        };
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
        const flagged = denials > 1;
        const reason = flagged ? "Repeated denials are grouped for an operator to review." : "The isolated denial stays in the audit trail.";
        return {
          entries: [
            ["Denied actions recorded", "Logged", "neutral", "The audit log contains " + denials + (denials === 1 ? " denial." : " denials.")],
            ["Session activity checked", flagged ? "Repeated" : "Isolated", flagged ? "review" : "neutral", flagged ? "The denials belong to the same session." : "This session contains a single denial."],
            [flagged ? "Flagged for review" : "Retained in audit trail", flagged ? "Review" : "Logged", flagged ? "review" : "neutral", reason],
          ],
          summary: reason,
        };
      },
    },
  };

  const form = document.getElementById("security-controls");
  const control = document.getElementById("security-scenario");
  const sampleSelect = document.getElementById("security-sample");
  const eventDetails = document.getElementById("security-event");
  const log = document.getElementById("security-log");
  const logState = document.getElementById("security-log-state");
  const logEmpty = document.getElementById("security-log-empty");
  const announcement = document.getElementById("security-announcement");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let eventTimer;

  function setLogState(state, label) {
    logState.dataset.state = state;
    logState.textContent = label;
  }

  function resetLog() {
    window.clearTimeout(eventTimer);
    log.replaceChildren();
    announcement.textContent = "";
    logEmpty.hidden = false;
    setLogState("ready", "Ready");
  }

  function appendEntry([title, status, tone, detail]) {
    const entry = document.createElement("li");
    entry.className = "demo-step";
    entry.dataset.tone = tone;
    const header = document.createElement("div");
    header.className = "demo-step-header";
    const heading = document.createElement("strong");
    heading.textContent = title;
    const badge = document.createElement("span");
    badge.className = "demo-step-badge";
    badge.textContent = status;
    const explanation = document.createElement("p");
    explanation.textContent = detail;
    header.append(heading, badge);
    entry.append(header, explanation);
    log.append(entry);
  }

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
    resetLog();
  }

  function loadSamples() {
    sampleSelect.replaceChildren(...selectedScenario().samples.map(sample => new Option(sample.label)));
  }

  control.addEventListener("change", () => {
    loadSamples();
    showSample();
  });
  sampleSelect.addEventListener("change", showSample);
  form.addEventListener("submit", event => {
    event.preventDefault();
    resetLog();
    const scenario = selectedScenario();
    const { entries, summary } = scenario.check(scenario.samples[sampleSelect.selectedIndex]);
    logEmpty.hidden = true;
    setLogState("running", "Running");

    function finish() {
      setLogState("complete", "Complete");
      announcement.textContent = summary;
    }

    if (reducedMotion.matches) {
      entries.forEach(appendEntry);
      finish();
      return;
    }

    function showNext(index) {
      appendEntry(entries[index]);
      if (index + 1 === entries.length) {
        finish();
        return;
      }
      eventTimer = window.setTimeout(() => showNext(index + 1), 280);
    }

    showNext(0);
  });

  loadSamples();
  form.hidden = false;
})();
