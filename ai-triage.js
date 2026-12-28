// ai-triage.js - Separate intelligence module for Cardiaq
// Works offline via symptom matching, and upgrades to Gemini AI if an API key is saved.

const OFFLINE_KNOWLEDGE = [
  {
    keywords: ["burn", "scald", "fire", "hot water", "blister", "steam"],
    title: "Thermal Burn / Scald",
    urgency: "Moderate to High (Call 108/112 if large, deep, or on face/airway)",
    steps: [
      "Cool the burn under cool (not ice-cold) running water for 20 minutes.",
      "Remove rings, watches, or tight clothing near the area before it swells.",
      "Cover loosely with sterile non-stick gauze or clean cling film.",
      "Do NOT pop blisters or apply ice, butter, oil, or toothpaste."
    ]
  },
  {
    keywords: ["cut", "bleed", "bleeding", "gash", "laceration", "knife", "glass"],
    title: "Cut / External Bleeding",
    urgency: "High if bleeding doesn't stop after 10 min or spurts",
    steps: [
      "Apply firm, direct pressure with a clean cloth or sterile gauze.",
      "If blood soaks through, add another cloth on top—do not remove the first one.",
      "Once bleeding slows, rinse gently with clean water and cover with a bandage."
    ]
  },
  {
    keywords: ["snake", "bite", "venom", "cobra", "viper"],
    title: "Suspected Snake Bite",
    urgency: "CRITICAL — Call 108 / 112 immediately",
    steps: [
      "Keep the person completely calm and still so venom spreads slower.",
      "Keep the bitten limb immobilized and at or slightly below heart level.",
      "Remove tight jewelry or clothing near the bite.",
      "Do NOT cut the wound, suck out venom, or apply a tight tourniquet."
    ]
  },
  {
    keywords: ["dog bite", "cat bite", "animal bite", "rabies", "scratch"],
    title: "Animal Bite / Scratch",
    urgency: "High — Needs medical evaluation & rabies vaccine assessment",
    steps: [
      "Wash the wound immediately under running water with soap for 15 minutes.",
      "Apply an antiseptic (like povidone-iodine) if available.",
      "Cover lightly with clean gauze and visit a clinic/hospital the same day."
    ]
  },
  {
    keywords: ["sprain", "twist", "ankle", "swollen", "wrist"],
    title: "Possible Sprain / Soft-Tissue Injury",
    urgency: "Low to Moderate (See a doctor if unable to bear weight)",
    steps: [
      "Rest the injured joint and stop any activity.",
      "Apply a cold pack wrapped in a cloth for 15–20 minutes.",
      "Wrap gently with a compression bandage (not too tight) and elevate."
    ]
  }
];

function matchOfflineSymptom(text) {
  const input = text.toLowerCase();
  for (const entry of OFFLINE_KNOWLEDGE) {
    if (entry.keywords.some((kw) => input.includes(kw))) {
      return { source: "Offline First-Aid Engine", ...entry };
    }
  }
  return null;
}

async function analyzeWithGemini(text, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const prompt = `You are a concise, non-diagnostic emergency first-aid assistant in India (emergency numbers: 112 / 108).
User symptom/wound description: "${text}"

Respond in plain, short bullet points:
1. Possible situation/type of injury
2. Urgency level (when to call 112/108)
3. 3 to 4 immediate, safe first-aid steps
4. Clear "What NOT to do" line.
Do not give a definitive medical diagnosis.`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }]
    })
  });

  if (!res.ok) throw new Error("API request failed");
  const data = await res.json();
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!reply) throw new Error("Empty AI response");
  return reply;
}

// Main function called by your Check button in script.js
window.runCardiaqIntelligence = async function (symptomText) {
  const cleaned = (symptomText || "").trim();
  if (!cleaned) {
    return { source: "Input", html: "<p>Please type a cut, burn, bite, or symptom first.</p>" };
  }

  // 1. Check if the user saved an optional Gemini API key in localStorage
  const apiKey = localStorage.getItem("cardiaq_gemini_api_key") || "";

  if (navigator.onLine && apiKey) {
    try {
      const aiText = await analyzeWithGemini(cleaned, apiKey);
      const formatted = aiText
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\n/g, "<br>");
      return {
        source: "Gemini AI (Live)",
        html: `<p>${formatted}</p><small>Not a medical diagnosis. Call 112 / 108 for emergencies.</small>`
      };
    } catch (err) {
      // If AI fails (no quota, bad key, network drop), automatically fall back to offline engine
    }
  }

  // 2. Offline / Fallback Symptom Matcher
  const match = matchOfflineSymptom(cleaned);
  if (match) {
    const stepItems = match.steps.map((s) => `<li>${s}</li>`).join("");
    return {
      source: match.source,
      html: `
        <h4>${match.title}</h4>
        <p><strong>Urgency:</strong> ${match.urgency}</p>
        <ol>${stepItems}</ol>
        <small>Not a doctor or diagnosis. Follow dispatch instructions (112 / 108).</small>
      `
    };
  }

  return {
    source: "Offline First-Aid Engine",
    html: `
      <p>No exact offline match found for "<strong>${cleaned.replace(/</g, "&lt;")}</strong>".</p>
      <p>If it is severe, sudden, or getting worse, call <strong>112</strong> or <strong>108</strong> right away. You can also add a Gemini API key under <em>More</em> for broader online guidance.</p>
    `
  };
};
