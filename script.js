const PROTOCOLS = {
  chest: [
    "Put 112 / 108 on speaker right now.",
    "Sit them upright. Loosen tight clothes. Do NOT let them walk.",
    "Ask: Are they awake? Any heart or allergy meds nearby?",
    "If they pass out and stop breathing normally, start CPR."
  ],
  choking: [
    "Call 112 / 108 on speaker.",
    "Can they cough hard? Tell them to keep coughing.",
    "Cannot speak or breathe: 5 firm back blows between shoulder blades.",
    "Still blocked: 5 abdominal thrusts. Repeat until clear or collapse."
  ],
  cut_wound: [
    "Wash hands if possible, then rinse the cut under cool running water.",
    "Press gently with clean cloth or gauze until bleeding slows.",
    "Cover with a sterile bandage. Get urgent care if bleeding won't stop after 10 minutes or edges gape wide."
  ],
  burn: [
    "Cool the burn under cool (not ice-cold) running water for 10–20 minutes.",
    "Remove tight rings or watches before swelling starts. Do NOT pop blisters or put butter/oil on it.",
    "Call 112 / 108 for large, deep, facial, electrical, or chemical burns."
  ],
  bleeding: [
    "Call 112 / 108 on speaker.",
    "Press hard and straight on the wound with cloth. Do NOT lift soaked cloth.",
    "Lay them flat and keep them warm. Watch for fainting."
  ],
  cpr: [
    "Call 112 / 108 on speaker immediately.",
    "Lay them flat on their back on a hard surface.",
    "Push hard and fast in the center of the chest (about 100–120/min).",
    "Keep going until help arrives or they breathe normally."
  ],
  faint: [
    "Call 112 / 108 on speaker. Note exact time symptoms started.",
    "Check face droop, arm weakness, slurred speech.",
    "Turn them on their side if vomiting or drooling. Do NOT give food/water."
  ]
};

let currentKey = "chest";
let stepIndex = 0;

const stepCounter = document.getElementById("stepCounter");
const stepText = document.getElementById("stepText");
const statusEl = document.getElementById("status");
const promptInput = document.getElementById("promptInput") || document.getElementById("symptomInput");
const apiKeyInput = document.getElementById("apiKeyInput");

if (apiKeyInput) {
  apiKeyInput.value = localStorage.getItem("pulseaid_key") || "";
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.95;
  window.speechSynthesis.speak(u);
}

function renderStep(shouldSpeak = false) {
  const list = PROTOCOLS[currentKey] || PROTOCOLS.chest;
  stepIndex = Math.max(0, Math.min(stepIndex, list.length - 1));
  const label = `${currentKey.replace("_", " ").toUpperCase()} • STEP ${stepIndex + 1} OF ${list.length}`;

  if (stepCounter) stepCounter.textContent = label;
  if (stepText) stepText.textContent = list[stepIndex];

  const tagEl = document.getElementById("resultTag");
  const titleEl = document.getElementById("resultTitle");
  const stepEl = document.getElementById("resultStep");

  if (tagEl) tagEl.textContent = label;
  if (titleEl) titleEl.textContent = currentKey.replace("_", " ").toUpperCase();
  if (stepEl) stepEl.textContent = list[stepIndex];

  document.querySelectorAll(".chip").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.key === currentKey);
  });

  if (shouldSpeak) speak(list[stepIndex]);
}

document.querySelectorAll(".chip").forEach((btn) => {
  btn.onclick = () => {
    currentKey = btn.dataset.key;
    stepIndex = 0;
    renderStep(true);
  };
});

document.getElementById("nextBtn")?.addEventListener("click", () => {
  stepIndex++;
  renderStep(true);
});

document.getElementById("prevBtn")?.addEventListener("click", () => {
  stepIndex--;
  renderStep(true);
});

document.getElementById("nextStepBtn")?.addEventListener("click", () => {
  stepIndex++;
  renderStep(true);
});

document.getElementById("prevStepBtn")?.addEventListener("click", () => {
  stepIndex--;
  renderStep(true);
});

document.getElementById("speakBtn")?.addEventListener("click", () => renderStep(true));

function matchText(txt) {
  const t = (txt || "").toLowerCase().trim();
  if (!t) return;

  if (/chok|gag|airway/.test(t)) currentKey = "choking";
  else if (/burn|scald|hot water|iron|flame|sunburn|blister|fire/.test(t)) currentKey = "burn";
  else if (/spurting|heavy bleed|hemorrhage|deep bleed|lots of blood/.test(t)) currentKey = "bleeding";
  else if (/cut|wound|scrape|scratch|slice|bleed|blood|glass|nail|broke|broken/.test(t)) currentKey = "cut_wound";
  else if (/cpr|unconscious|not breath|collapse/.test(t)) currentKey = "cpr";
  else if (/stroke|faint|face|speech/.test(t)) currentKey = "faint";
  else currentKey = "chest";

  stepIndex = 0;
  renderStep(true);
  if (statusEl) statusEl.textContent = `Matched: ${currentKey.replace("_", " ")}`;
}

document.getElementById("sendBtn")?.addEventListener("click", () => {
  const txt = promptInput?.value || "";
  matchText(txt);
  showCardiaqAI?.(txt);
});

document.getElementById("symptomForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const txt = promptInput?.value || "";
  matchText(txt);
  showCardiaqAI?.(txt);
});

document.getElementById("copyBtn")?.addEventListener("click", async () => {
  const list = PROTOCOLS[currentKey] || PROTOCOLS.chest;
  const note = [
    `EMERGENCY: ${currentKey.toUpperCase()}`,
    `Time: ${new Date().toLocaleTimeString()}`,
    `Note: ${promptInput?.value || "Voice/chip panic mode"}`,
    `Steps: ${list.join(" | ")}`
  ].join("\n");
  await navigator.clipboard.writeText(note);
  if (statusEl) statusEl.textContent = "Copied doctor summary.";
});

document.getElementById("saveKeyBtn")?.addEventListener("click", () => {
  if (!apiKeyInput) return;
  localStorage.setItem("pulseaid_key", apiKeyInput.value.trim());
  if (statusEl) statusEl.textContent = "Key saved locally.";
});

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const micBtn = document.getElementById("micBtn") || document.getElementById("voiceSymptomBtn");

if (SR && micBtn) {
  const rec = new SR();
  micBtn.onclick = () => {
    if (statusEl) statusEl.textContent = "Listening...";
    rec.start();
  };
  rec.onresult = (e) => {
    const transcript = Array.from(e.results).map((r) => r[0].transcript).join("");
    if (promptInput) promptInput.value = transcript;
    showCardiaqAI?.(transcript);
    matchText(transcript);
  };
  rec.onend = () => {
    if (statusEl) statusEl.textContent = "Matched from voice.";
  };
} else if (micBtn) {
  micBtn.disabled = true;
}

async function showCardiaqAI(text) {
  const cleaned = (text || "").trim();
  if (!cleaned) return;

  const tag = document.getElementById("resultTag");
  const title = document.getElementById("resultTitle");
  const step = document.getElementById("resultStep");

  let aiRes = null;
  if (typeof window.runCardiaqIntelligence === "function") {
    try {
      aiRes = await window.runCardiaqIntelligence(cleaned);
    } catch (_) {}
  }

  if (!aiRes) {
    aiRes = {
      source: "OFFLINE GUIDE",
      title: cleaned.slice(0, 40),
      html: "No AI match returned. If severe, call 112 or 108."
    };
  }

  if (tag) tag.textContent = aiRes.source;
  if (title) title.textContent = aiRes.title;
  if (step) step.innerHTML = aiRes.html;
}

renderStep(false);
