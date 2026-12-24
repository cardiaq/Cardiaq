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
const promptInput = document.getElementById("promptInput");
const apiKeyInput = document.getElementById("apiKeyInput");
apiKeyInput.value = localStorage.getItem("pulseaid_key") || "";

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
  const label = `${currentKey.toUpperCase()} • STEP ${stepIndex + 1} OF ${list.length}`;
  stepCounter.textContent = label;
  stepText.textContent = list[stepIndex];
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

document.getElementById("nextBtn").onclick = () => { stepIndex++; renderStep(true); };
document.getElementById("prevBtn").onclick = () => { stepIndex--; renderStep(true); };
document.getElementById("speakBtn").onclick = () => renderStep(true);

function matchText(txt) {
  const t = txt.toLowerCase();
  if (/chok/.test(t)) currentKey = "choking";
  else if (/bleed|blood|cut/.test(t)) currentKey = "bleeding";
  else if (/cpr|unconscious|not breath|collapse/.test(t)) currentKey = "cpr";
  else if (/stroke|faint|face|speech/.test(t)) currentKey = "faint";
  else currentKey = "chest";
  stepIndex = 0;
  renderStep(true);
}

document.getElementById("sendBtn").onclick = () => matchText(promptInput.value);

document.getElementById("copyBtn").onclick = async () => {
  const list = PROTOCOLS[currentKey];
  const note = [
    `EMERGENCY: ${currentKey.toUpperCase()}`,
    `Time: ${new Date().toLocaleTimeString()}`,
    `Note: ${promptInput.value || "Voice/chip panic mode"}`,
    `Steps: ${list.join(" | ")}`
  ].join("\n");
  await navigator.clipboard.writeText(note);
  statusEl.textContent = "Copied doctor summary.";
};

document.getElementById("saveKeyBtn").onclick = () => {
  localStorage.setItem("pulseaid_key", apiKeyInput.value.trim());
  statusEl.textContent = "Key saved locally.";
};

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const micBtn = document.getElementById("micBtn");
if (SR) {
  const rec = new SR();
  micBtn.onclick = () => {
    statusEl.textContent = "Listening...";
    rec.start();
  };
  rec.onresult = (e) => {
    const transcript = Array.from(e.results).map((r) => r[0].transcript).join("");
    promptInput.value = transcript;
    matchText(transcript);
  };
  rec.onend = () => { statusEl.textContent = "Matched from voice."; };
} else {
  micBtn.disabled = true;
}

renderStep(false);
