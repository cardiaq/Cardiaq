(function () {
  const PROTOCOLS = {
    cut: {
      label: "WOUND / CUT",
      title: "Control bleeding on a cut",
      steps: [
        "Apply firm, direct pressure with clean cloth or gauze.",
        "Keep pressure on for at least 5–10 minutes without lifting.",
        "Elevate the injury above heart level if no fracture is suspected.",
        "Seek urgent care if bleeding does not stop or the cut is deep."
      ]
    },
    burn: {
      label: "BURN",
      title: "Cool the burn safely",
      steps: [
        "Hold under cool (not freezing) running water for 10–20 minutes.",
        "Remove tight rings, watches, or clothing before swelling starts.",
        "Cover loosely with sterile non-stick gauze; avoid butter or ice.",
        "Call 112 / 108 for large, deep, face, or electrical burns."
      ]
    },
    bite: {
      label: "BITE",
      title: "Clean and assess the bite",
      steps: [
        "Move to safety and keep the person calm and still.",
        "Wash gently with soap and running water for several minutes.",
        "Control bleeding with clean pressure; do not tourniquet unless instructed.",
        "Call 112 / 108 immediately for venomous snakebites or severe reactions."
      ]
    },
    bleeding: {
      label: "BLEEDING",
      title: "Stop heavy bleeding",
      steps: [
        "Press firmly over the wound with both hands using clean cloth.",
        "Add more layers on top if blood soaks through; do not remove the first.",
        "Lay the person flat and keep them warm while awaiting help.",
        "Call 112 / 108 for spurting, pooling, or uncontrolled bleeding."
      ]
    },
    choking: {
      label: "CHOKING",
      title: "Clear airway obstruction",
      steps: [
        "Ask if they can cough or speak; if not, call 112 / 108 immediately.",
        "Deliver up to 5 firm back blows between the shoulder blades.",
        "If still blocked, perform up to 5 abdominal thrusts (if trained).",
        "Alternate back blows and thrusts until cleared or unresponsive."
      ]
    },
    breathing: {
      label: "AIRWAY",
      title: "Unresponsive / Not breathing",
      steps: [
        "Call 112 / 108 and put the phone on speaker right away.",
        "Lay the person flat on their back on a firm surface.",
        "Begin chest compressions at the center of the chest if trained.",
        "Continue until help arrives or the person breathes normally."
      ]
    },
    faint: {
      label: "NEURO",
      title: "Fainting or possible stroke",
      steps: [
        "Check FAST: face drooping, arm weakness, speech trouble, time to call.",
        "Call 112 / 108 immediately if stroke signs are present.",
        "Keep the person safe from falls; if fainted, position on their side if vomiting.",
        "Do not give food, drink, or medication by mouth."
      ]
    },
    chest: {
      label: "CARDIAC",
      title: "Possible chest emergency",
      steps: [
        "Call 112 / 108 and put the phone on speaker.",
        "Have the person sit or rest in the most comfortable position.",
        "Loosen tight clothing and keep them calm; do not let them drive.",
        "Be ready to start CPR if they collapse and stop breathing."
      ]
    }
  };

  function matchTopic(text) {
    const q = String(text || "").toLowerCase().trim();
    if (!q) return null;
    if (q.includes("cut") || q.includes("scrape") || q.includes("slash")) return "cut";
    if (q.includes("burn") || q.includes("scald")) return "burn";
    if (q.includes("bite") || q.includes("sting") || q.includes("snake") || q.includes("dog")) return "bite";
    if (q.includes("bleed") || q.includes("blood")) return "bleeding";
    if (q.includes("chok")) return "choking";
    if (q.includes("breath") || q.includes("cpr") || q.includes("unconscious")) return "breathing";
    if (q.includes("faint") || q.includes("stroke") || q.includes("dizzy")) return "faint";
    if (q.includes("chest") || q.includes("heart") || q.includes("cardiac")) return "chest";
    return "cut";
  }

  window.runCardiaqIntelligence = function runCardiaqIntelligence(inputOrTopic) {
    const key = PROTOCOLS[inputOrTopic] ? inputOrTopic : matchTopic(inputOrTopic);
    if (!key) return null;
    const protocol = PROTOCOLS[key];
    return {
      key,
      label: protocol.label,
      title: protocol.title,
      steps: protocol.steps.slice()
    };
  };
})();
