import type { AISuggestion, Category } from "./types";

interface FixTemplate {
  keywords: string[];
  phrases: string[]; // multi-word phrases score higher
  steps: string[];
  professionalNeeded: boolean;
  costRange: string;
  confidence: "high" | "medium" | "low";
}

const KB: Record<Category, FixTemplate[]> = {
  Home: [
    {
      keywords: ["leak", "drip", "faucet", "tap", "water", "pipe", "plumbing", "dripping", "running"],
      phrases: ["leaky faucet", "dripping tap", "water leak", "pipe leak", "running water"],
      steps: [
        "Turn off the water supply valve under the sink",
        "Remove the faucet handle by unscrewing the decorative cap and handle screw",
        "Replace the worn washer or O-ring with a matching replacement",
        "Reassemble the faucet and turn the water supply back on",
        "Check for leaks — if it persists, the valve seat may need resurfacing",
      ],
      professionalNeeded: false,
      costRange: "$5–$25",
      confidence: "high",
    },
    {
      keywords: ["clog", "drain", "blocked", "sink", "slow", "backup", "overflow"],
      phrases: ["clogged drain", "blocked sink", "slow drain", "drain backup"],
      steps: [
        "Try a plunger over the drain with standing water for 15–20 firm pumps",
        "Pour 1/2 cup baking soda + 1/2 cup vinegar, wait 30 min, flush with boiling water",
        "For stubborn clogs, use a drain snake (~$10 at hardware stores)",
        "If still blocked, the P-trap under the sink can be removed and cleaned",
      ],
      professionalNeeded: false,
      costRange: "$0–$15",
      confidence: "high",
    },
    {
      keywords: ["light", "bulb", "switch", "flicker", "electrical", "outlet", "socket", "power", "electricity", "wiring"],
      phrases: ["flickering light", "dead outlet", "no power", "light switch", "electrical issue"],
      steps: [
        "Turn off the circuit breaker for the affected area before any work",
        "For flickering lights: try replacing the bulb first — LEDs are most reliable",
        "Check that the bulb is fully seated in the socket",
        "For outlet issues, test with a voltage tester before touching anything",
        "If the switch feels loose or warm, professional replacement is recommended",
      ],
      professionalNeeded: true,
      costRange: "$5–$200",
      confidence: "medium",
    },
    {
      keywords: ["door", "hinge", "squeak", "stuck", "lock", "handle", "jammed", "creak"],
      phrases: ["squeaky door", "stuck door", "door won't open", "broken lock"],
      steps: [
        "For squeaky hinges: apply WD-40 or silicone spray, work the door back and forth",
        "For stuck doors: check if humidity caused swelling — sand the sticking edge lightly",
        "For loose hinges: fill screw holes with wood glue + toothpicks, re-screw",
        "For lock issues: spray graphite lubricant into the keyhole",
      ],
      professionalNeeded: false,
      costRange: "$5–$30",
      confidence: "high",
    },
    {
      keywords: ["wall", "hole", "crack", "drywall", "patch", "paint", "plaster", "damage"],
      phrases: ["hole in wall", "cracked wall", "wall damage", "drywall repair"],
      steps: [
        "Clean the damaged area and remove any loose material",
        "For small holes (<2 inches): apply spackling compound with a putty knife",
        "For larger holes: use a drywall repair patch kit",
        "Let dry completely (24h), sand smooth with 120-grit paper, prime and paint",
      ],
      professionalNeeded: false,
      costRange: "$10–$40",
      confidence: "high",
    },
    {
      keywords: ["toilet", "running", "flush", "tank", "valve", "flapper", "clog", "overflow"],
      phrases: ["running toilet", "toilet won't flush", "toilet overflow", "toilet clog"],
      steps: [
        "Remove the tank lid and check the flapper valve at the bottom",
        "If the flapper is worn, replace it — universal flappers cost ~$5",
        "Check the fill valve: if water rises above the overflow tube, adjust the float",
        "For phantom flushing, the flapper seal is the usual cause",
      ],
      professionalNeeded: false,
      costRange: "$5–$20",
      confidence: "high",
    },
    {
      keywords: ["window", "glass", "broken", "seal", "draft", "condensation", "shatter", "crack", "cold"],
      phrases: ["broken window", "cracked glass", "window draft", "foggy window"],
      steps: [
        "For cracked glass: apply clear packing tape as a temporary fix",
        "Measure the window pane precisely for a replacement",
        "For drafts: apply weatherstrip foam tape around the frame (~$5)",
        "For condensation between double panes: the seal has failed — unit needs replacing",
      ],
      professionalNeeded: true,
      costRange: "$50–$300",
      confidence: "medium",
    },
    {
      keywords: ["roof", "gutter", "shingle", "attic", "ceiling", "leak", "rain", "damage"],
      phrases: ["roof leak", "damaged shingles", "gutter blocked", "ceiling water stain"],
      steps: [
        "Inspect from the ground with binoculars for missing or damaged shingles",
        "Clean gutters of debris to prevent water backup",
        "For minor leaks: apply roofing tar/sealant as a temporary fix",
        "For significant damage, a professional inspection is strongly recommended",
      ],
      professionalNeeded: true,
      costRange: "$100–$1,000+",
      confidence: "medium",
    },
    {
      keywords: ["pipe", "burst", "frozen", "flood", "major", "emergency", "water everywhere"],
      phrases: ["burst pipe", "frozen pipe", "pipe burst", "flooding"],
      steps: [
        "Immediately shut off the main water valve to your home",
        "Open faucets to relieve pressure in the pipes",
        "For frozen pipes: apply gentle heat with a hair dryer (never an open flame)",
        "Place buckets under active leaks — call a licensed plumber",
      ],
      professionalNeeded: true,
      costRange: "$150–$500",
      confidence: "high",
    },
    {
      keywords: ["mold", "mildew", "moisture", "damp", "fungus", "musty", "black spots"],
      phrases: ["black mold", "mold problem", "musty smell", "damp walls"],
      steps: [
        "Ventilate by opening windows and using fans",
        "Clean small areas (<10 sq ft) with 1 cup bleach to 1 gallon water",
        "Wear an N95 mask and rubber gloves during cleaning",
        "Fix the moisture source — leaks, poor ventilation, or high humidity",
        "For large mold areas, professional remediation is recommended",
      ],
      professionalNeeded: true,
      costRange: "$20–$500+",
      confidence: "medium",
    },
  ],
  Car: [
    {
      keywords: ["tire", "flat", "puncture", "pressure", "tyre", "blowout", "deflated"],
      phrases: ["flat tire", "punctured tyre", "low tyre pressure", "tyre blowout"],
      steps: [
        "Pull over safely and engage the parking brake on a flat surface",
        "Loosen lug nuts (counterclockwise), jack up the car, swap the tire",
        "Hand-tighten lug nuts in a star pattern, lower the car, then fully tighten",
        "Drive to a tire shop within 50 miles — spares are temporary",
      ],
      professionalNeeded: false,
      costRange: "$0–$30",
      confidence: "high",
    },
    {
      keywords: ["battery", "dead", "start", "jump", "charge", "ignition", "won't start", "clicking"],
      phrases: ["dead battery", "car won't start", "jump start", "battery dead"],
      steps: [
        "Position a working car nose-to-nose, both engines off",
        "Connect red cable: dead (+) → working (+). Black cable: working (–) → engine block",
        "Start the working car, wait 2–3 min, then try starting the dead car",
        "Once running, drive 20+ min to recharge — or replace if battery is 3+ years old",
      ],
      professionalNeeded: false,
      costRange: "$0–$150",
      confidence: "high",
    },
    {
      keywords: ["oil", "change", "engine", "filter", "maintenance", "service", "overdue"],
      phrases: ["oil change", "engine oil", "oil filter", "service due"],
      steps: [
        "Warm up the engine 5 min, turn off, let sit 2 min",
        "Drain plug under car → drain old oil → replace plug",
        "Replace oil filter (hand-tighten), add correct oil type and amount",
        "Check dipstick to verify oil is between min/max marks",
      ],
      professionalNeeded: false,
      costRange: "$25–$50",
      confidence: "high",
    },
    {
      keywords: ["brake", "squeal", "pad", "grinding", "stopping", "brake failure", "brakes"],
      phrases: ["brake squeal", "worn brake pads", "brakes grinding", "brake failure"],
      steps: [
        "Squealing = pads worn, need replacement soon",
        "Grinding = pads gone — stop driving immediately, get service",
        "Replace pads in pairs (both front or both rear)",
        "If rotors are scored, they need resurfacing or replacement",
      ],
      professionalNeeded: true,
      costRange: "$50–$300",
      confidence: "high",
    },
    {
      keywords: ["scratch", "dent", "paint", "bumper", "body", "scraped", "ding"],
      phrases: ["car scratch", "dented bumper", "paint scratch", "body damage"],
      steps: [
        "Clean the area with soap and water, dry completely",
        "For clear coat scratches: use rubbing compound with a microfiber cloth",
        "For deeper scratches: apply matching touch-up paint with a fine brush",
        "For dents: try a suction cup dent puller on flat panels",
        "Apply car wax over the repaired area for protection",
      ],
      professionalNeeded: false,
      costRange: "$10–$100",
      confidence: "medium",
    },
    {
      keywords: ["headlight", "tail", "bulb", "light", "signal", "lamp", "indicator", "blown"],
      phrases: ["blown headlight", "tail light out", "indicator not working", "turn signal"],
      steps: [
        "Check owner's manual for correct bulb type and access method",
        "Most bulbs are accessible from behind the headlight assembly in the engine bay",
        "Wear gloves — oil from skin reduces halogen bulb lifespan",
        "Disconnect plug, remove old bulb, insert new one, reconnect",
      ],
      professionalNeeded: false,
      costRange: "$10–$40",
      confidence: "high",
    },
    {
      keywords: ["windshield", "wiper", "streak", "blade", "smear", "visibility", "rain"],
      phrases: ["wiper blade", "streaky wipers", "wiper not working", "windshield wipers"],
      steps: [
        "Lift the wiper arm away from the windshield",
        "Press the release tab on the blade and slide it off",
        "Slide the new blade onto the arm until it clicks",
        "Lower the arm gently and test",
      ],
      professionalNeeded: false,
      costRange: "$10–$25",
      confidence: "high",
    },
    {
      keywords: ["overheat", "coolant", "radiator", "temperature", "steam", "hot", "overheating"],
      phrases: ["car overheating", "engine hot", "coolant leak", "radiator problem"],
      steps: [
        "Pull over immediately, turn off the engine — do NOT open the hood while steaming",
        "Wait at least 30 minutes for the engine to cool",
        "Check coolant reservoir level (never open radiator cap when hot)",
        "If low, add 50/50 coolant + distilled water to reservoir",
        "Have the car towed or carefully driven to a mechanic",
      ],
      professionalNeeded: true,
      costRange: "$100–$500+",
      confidence: "high",
    },
  ],
  "Neighborhood/Public": [
    {
      keywords: ["pothole", "road", "street", "asphalt", "pavement", "hole", "crater"],
      phrases: ["pothole in road", "road damage", "damaged pavement", "hole in road"],
      steps: [
        "Document with photos showing size relative to nearby objects",
        "Note the exact location (street address or GPS coordinates)",
        "Report to your local municipality's road department or 311 service",
        "Many cities have apps for reporting road issues (e.g., SeeClickFix)",
      ],
      professionalNeeded: true,
      costRange: "$0 (city responsibility)",
      confidence: "high",
    },
    {
      keywords: ["streetlight", "lamp", "dark", "light pole", "lighting", "street light", "broken light"],
      phrases: ["street light out", "broken streetlight", "dark street", "lamp post"],
      steps: [
        "Note the pole number (metal tag at eye level on the pole)",
        "Report to your electric utility company or local city services",
        "Include pole number, street location, and whether light is out/flickering/damaged",
      ],
      professionalNeeded: true,
      costRange: "$0 (utility responsibility)",
      confidence: "high",
    },
    {
      keywords: ["graffiti", "vandalism", "spray", "tag", "paint", "defaced", "marked"],
      phrases: ["graffiti on wall", "spray paint", "vandalism damage", "tagged building"],
      steps: [
        "Photograph the graffiti for documentation",
        "Report to local code enforcement or non-emergency police line",
        "For removable surfaces: graffiti remover products at hardware stores",
        "For public property: most cities have free graffiti removal services",
      ],
      professionalNeeded: false,
      costRange: "$0–$50",
      confidence: "medium",
    },
    {
      keywords: ["sidewalk", "crack", "trip", "uneven", "concrete", "walk", "pavement", "broken"],
      phrases: ["cracked sidewalk", "uneven pavement", "trip hazard", "broken pathway"],
      steps: [
        "Document the hazard with clear photos",
        "Mark the area with bright tape or chalk as a warning",
        "Report to your city's public works or 311 service",
        "For small cracks on private property: use concrete crack filler (~$10)",
      ],
      professionalNeeded: true,
      costRange: "$0–$200",
      confidence: "medium",
    },
    {
      keywords: ["sign", "stop", "traffic", "signal", "crosswalk", "missing sign", "road sign"],
      phrases: ["missing stop sign", "traffic signal broken", "road sign down", "crosswalk faded"],
      steps: [
        "Do not attempt to fix traffic signs or signals yourself — this is illegal",
        "Report to your local Department of Transportation immediately",
        "For emergencies (downed stop sign), call 911 or non-emergency police",
      ],
      professionalNeeded: true,
      costRange: "$0 (city responsibility)",
      confidence: "high",
    },
    {
      keywords: ["bench", "playground", "park", "fence", "equipment", "broken", "damaged", "unsafe"],
      phrases: ["broken playground equipment", "damaged park bench", "broken fence", "unsafe park"],
      steps: [
        "Document the damage with photos and note the park/location name",
        "Report to your local parks and recreation department",
        "For safety hazards (broken playground equipment), tape off the area if possible",
      ],
      professionalNeeded: true,
      costRange: "$0 (city responsibility)",
      confidence: "medium",
    },
    {
      keywords: ["trash", "litter", "dump", "garbage", "waste", "bin", "illegal dumping", "rubbish"],
      phrases: ["illegal dumping", "overflowing bin", "littering", "rubbish everywhere"],
      steps: [
        "Document with photos and location details",
        "Report illegal dumping to local code enforcement",
        "For overflowing bins: contact the city's waste management department",
        "Organize a community cleanup — many cities provide bags, gloves, and pickup",
      ],
      professionalNeeded: false,
      costRange: "$0",
      confidence: "high",
    },
    {
      keywords: ["tree", "branch", "fallen", "root", "overgrown", "dead tree", "power line"],
      phrases: ["fallen tree", "broken branch", "tree on road", "overgrown tree"],
      steps: [
        "For fallen trees on roads: call 911 or city emergency line",
        "For non-emergency tree issues: report to city's urban forestry department",
        "Do not remove large branches near power lines — call the utility company",
        "Small branches can be safely removed with a handsaw and safety gear",
      ],
      professionalNeeded: true,
      costRange: "$0–$500+",
      confidence: "medium",
    },
  ],
};

const FALLBACK: AISuggestion = {
  steps: [
    "Document the issue with clear photos from multiple angles",
    "Research the specific problem online — YouTube tutorials are excellent for DIY",
    "Visit a local hardware store and describe the issue — staff can recommend solutions",
    "If unsure, consult a professional for a diagnosis before attempting a fix",
  ],
  professionalNeeded: false,
  costRange: "$10–$100 (varies widely)",
  confidence: "low",
};

/**
 * Enhanced multi-signal matching engine.
 * Scores each template by:
 * - Individual keyword hits (1pt each)
 * - Multi-word phrase hits (3pt each — much more specific)
 * - Bonus for 3+ keyword matches (signals strong relevance)
 */
export function analyzeFix(description: string, category: Category): AISuggestion {
  const lower = description.toLowerCase();
  const templates = KB[category] || [];

  let bestScore = 0;
  let bestTemplate: FixTemplate | null = null;

  for (const template of templates) {
    let score = 0;

    for (const keyword of template.keywords) {
      if (lower.includes(keyword)) score += 1;
    }

    for (const phrase of template.phrases) {
      if (lower.includes(phrase)) score += 3;
    }

    // Bonus for strong multi-keyword match
    const keywordHits = template.keywords.filter((k) => lower.includes(k)).length;
    if (keywordHits >= 3) score += 2;

    if (score > bestScore) {
      bestScore = score;
      bestTemplate = template;
    }
  }

  if (!bestTemplate || bestScore < 1) return FALLBACK;

  return {
    steps: bestTemplate.steps,
    professionalNeeded: bestTemplate.professionalNeeded,
    costRange: bestTemplate.costRange,
    confidence: bestScore >= 4 ? "high" : bestScore >= 2 ? "medium" : "low",
  };
}

// Async wrapper used by the new report page
export async function getSemanticSuggestion(
  description: string,
  category: Category
): Promise<AISuggestion> {
  return analyzeFix(description, category);
}
