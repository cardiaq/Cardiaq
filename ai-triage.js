const BASIC_GUIDES = [
  {
    words: ["nail", "broke", "broken", "cut", "bleed", "bleeding"],
    title: "Broken Nail / Minor Cut",
    text: "1. Wash with clean water.<br>2. Press gently with clean cloth to stop bleeding.<br>3. Cover with a bandage. See a doctor if deep or bleeding won't stop."
  },
  {
    words: ["burn", "hot", "scald", "fire"],
    title: "Burn / Scald",
    text: "1. Run cool water over it for 20 minutes.<br>2. Do not put ice, butter, or toothpaste.<br>3. Cover loosely with clean cloth. Call 112/108 if large."
  },
  {
    words: ["bite", "dog", "cat", "snake"],
    title: "Bite",
    text: "1. For animal bites: wash with soap and water for 15 min and get a doctor.<br>2. For snake bites: stay still and call 112/108 immediately."
  }
];

window.runCardiaqIntelligence = async function (symptomText) {
  const cleaned = (symptomText || "").trim();
  if (!cleaned) return null;

  const apiKey = localStorage.getItem("pulseaid_key") || "";
  if (navigator.onLine && apiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
      const prompt = `Emergency first-aid helper (India: 112/108). Symptom: "${cleaned}". Give 1 short possible issue, urgency, and 3 short steps. No diagnosis.`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        return { source: "GEMINI AI", title: cleaned.slice(0, 40), html: text.replace(/\n/g, "<br>") };
      }
    } catch (_) {}
  }

  const lower = cleaned.toLowerCase();
  const hit = BASIC_GUIDES.find((g) => g.words.some((w) => lower.includes(w)));
  if (hit) {
    return { source: "OFFLINE GUIDE", title: hit.title, html: hit.text };
  }

  return {
    source: "OFFLINE GUIDE",
    title: cleaned.slice(0, 40),
    html: "No exact match saved. If severe, call 112 or 108. You can also add a Gemini API key under More."
  };
};
