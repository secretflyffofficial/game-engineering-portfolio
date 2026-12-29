(() => {
  const form = document.getElementById("brief-form");
  const stage = document.getElementById("brief-stage");
  const goal = document.getElementById("brief-goal");
  const blocker = document.getElementById("brief-blocker");
  const output = document.getElementById("brief-output");
  const brief = document.getElementById("brief-text");
  const copy = document.getElementById("brief-copy");
  const status = document.getElementById("brief-status");

  form.addEventListener("input", () => {
    output.hidden = true;
    status.textContent = "";
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!goal.value.trim()) {
      goal.value = "";
      goal.reportValidity();
      return;
    }
    const sections = [
      "MMORPG playtest brief",
      "Current stage\n" + stage.value,
      "First playable milestone\n" + goal.value.trim(),
    ];
    if (blocker.value.trim()) sections.push("Current blocker\n" + blocker.value.trim());
    brief.value = sections.join("\n\n");
    status.textContent = "";
    output.hidden = false;
    brief.focus();
  });

  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(brief.value);
      status.textContent = "Brief copied.";
    } catch {
      brief.focus();
      brief.select();
      status.textContent = "Brief selected. Use your device’s copy command.";
    }
  });

  form.hidden = false;
})();
