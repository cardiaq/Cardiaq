(function () {
  const card = document.getElementById("resultCard");
  const tagEl = document.getElementById("resultTag");
  const titleEl = document.getElementById("resultTitle");
  const stepEl = document.getElementById("resultStep");
  const form = document.getElementById("symptomForm");
  const input = document.getElementById("symptomInput");
  const prevBtn = document.getElementById("prevStepBtn");
  const nextBtn = document.getElementById("nextStepBtn");
  const copyBtn = document.getElementById("copyBtn");
  const speakBtn = document.getElementById("speakBtn");

  let currentResult = null;
  let stepIndex = 0;

  function render() {
    if (!currentResult || !card) return;
    const total = currentResult.steps.length;
    const safeIndex = Math.max(0, Math.min(stepIndex, total - 1));
    stepIndex = safeIndex;

    card.hidden = false;
    if (tagEl) tagEl.textContent = `${currentResult.label} • STEP ${safeIndex + 1} OF ${total}`;
    if (titleEl) titleEl.textContent = currentResult.title;
    if (stepEl) stepEl.textContent = currentResult.steps[safeIndex];
  }

  function showTopic(queryOrTopic) {
    if (typeof window.runCardiaqIntelligence !== "function") return;
    const res = window.runCardiaqIntelligence(queryOrTopic);
    if (!res) return;
    currentResult = res;
    stepIndex = 0;
    render();
  }

  document.querySelectorAll(".chip[data-topic]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const topic = btn.getAttribute("data-topic");
      if (input) input.value = topic;
      showTopic(topic);
    });
  });

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = input ? input.value.trim() : "";
      if (!val) return;
      showTopic(val);
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      if (!currentResult) return;
      stepIndex = Math.max(0, stepIndex - 1);
      render();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      if (!currentResult) return;
      stepIndex = Math.min(currentResult.steps.length - 1, stepIndex + 1);
      render();
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      if (!currentResult) return;
      const summary = `${currentResult.title}: ${currentResult.steps[stepIndex]}`;
      try {
        await navigator.clipboard.writeText(summary);
      } catch (_) {
        // Ignore clipboard permission errors on restricted contexts.
      }
    });
  }

  if (speakBtn) {
    speakBtn.addEventListener("click", () => {
      if (!currentResult || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(
        `${currentResult.title}. ${currentResult.steps[stepIndex]}`
      );
      window.speechSynthesis.speak(utter);
    });
  }
})();
