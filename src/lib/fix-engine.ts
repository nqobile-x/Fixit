/**
 * FixIt Local — Rule-Based Fix Suggestion Engine
 * 
 * Analyzes report descriptions + categories against a knowledge base
 * of common fixes. Uses keyword matching and category-specific templates
 * to generate DIY fix guides, professional recommendations, and cost estimates.
 * 
 * No external API — runs entirely in the browser.
 */

import { AISuggestion, Category, Confidence } from "./types";

/** A fix template in the knowledge base */
interface FixTemplate {
    keywords: string[];
    steps: string[];
    professionalNeeded: boolean;
    costRange: string;
    confidence: Confidence;
}

/** Knowledge base organized by category */
const KNOWLEDGE_BASE: Record<Category, FixTemplate[]> = {
    Home: [
        {
            keywords: ["leak", "drip", "faucet", "tap", "water"],
            steps: [
                "Turn off the water supply valve under the sink",
                "Remove the faucet handle by unscrewing the decorative cap and handle screw",
                "Replace the worn washer or O-ring with a matching replacement from a hardware store",
                "Reassemble the faucet and turn the water supply back on",
                "Check for leaks — if it persists, the valve seat may need resurfacing",
            ],
            professionalNeeded: false,
            costRange: "$5–$25",
            confidence: "high",
        },
        {
            keywords: ["clog", "drain", "blocked", "sink", "slow"],
            steps: [
                "Try a plunger over the drain with standing water for 15–20 firm pumps",
                "If that fails, pour 1/2 cup baking soda followed by 1/2 cup vinegar, wait 30 min",
                "Flush with boiling water",
                "For stubborn clogs, use a drain snake (available at hardware stores for ~$10)",
                "If still blocked, the P-trap under the sink can be removed and cleaned",
            ],
            professionalNeeded: false,
            costRange: "$0–$15",
            confidence: "high",
        },
        {
            keywords: ["light", "bulb", "switch", "flicker", "electrical", "outlet", "socket"],
            steps: [
                "Turn off the circuit breaker for the affected area before any work",
                "For flickering lights: try replacing the bulb first — LEDs are most reliable",
                "Check that the bulb is fully seated in the socket",
                "If the switch feels loose or warm, it may need replacement (professional recommended)",
                "For outlet issues, test with a voltage tester before touching anything",
            ],
            professionalNeeded: true,
            costRange: "$5–$200",
            confidence: "medium",
        },
        {
            keywords: ["door", "hinge", "squeak", "stuck", "lock", "handle"],
            steps: [
                "For squeaky hinges: apply WD-40 or silicone spray, work the door back and forth",
                "For stuck doors: check if humidity caused swelling — sand the sticking edge lightly",
                "For loose hinges: remove screws, fill holes with wood glue + toothpicks, re-screw",
                "For lock issues: spray graphite lubricant into the keyhole",
            ],
            professionalNeeded: false,
            costRange: "$5–$30",
            confidence: "high",
        },
        {
            keywords: ["wall", "hole", "crack", "drywall", "patch", "paint"],
            steps: [
                "Clean the damaged area and remove any loose material",
                "For small holes (< 2 inches): apply spackling compound with a putty knife",
                "For larger holes: use a drywall repair patch kit from a hardware store",
                "Let it dry completely (usually 24 hours), then sand smooth with 120-grit sandpaper",
                "Prime and paint to match the surrounding wall",
            ],
            professionalNeeded: false,
            costRange: "$10–$40",
            confidence: "high",
        },
        {
            keywords: ["toilet", "running", "flush", "tank", "valve"],
            steps: [
                "Remove the tank lid and check the flapper valve at the bottom — it often warps over time",
                "If the flapper is worn, replace it (universal flappers cost ~$5 at any hardware store)",
                "Check the fill valve: if water rises above the overflow tube, adjust the float",
                "For phantom flushing, the flapper seal is likely the cause",
            ],
            professionalNeeded: false,
            costRange: "$5–$20",
            confidence: "high",
        },
        {
            keywords: ["window", "glass", "broken", "seal", "draft", "condensation"],
            steps: [
                "For cracked glass: apply clear packing tape as a temporary fix to prevent shattering",
                "Measure the window pane dimensions precisely for a replacement",
                "For drafts: apply weatherstrip foam tape around the frame (~$5 at hardware stores)",
                "For condensation between double panes: the seal has failed — the unit needs replacing",
            ],
            professionalNeeded: true,
            costRange: "$50–$300",
            confidence: "medium",
        },
        {
            keywords: ["roof", "gutter", "shingle", "attic", "ceiling"],
            steps: [
                "Inspect from the ground with binoculars for missing or damaged shingles",
                "Clean gutters of debris to prevent water backup and roof damage",
                "For minor leaks: apply roofing tar or sealant to the affected area as a temporary fix",
                "For significant damage, a professional inspection is strongly recommended",
            ],
            professionalNeeded: true,
            costRange: "$100–$1,000+",
            confidence: "medium",
        },
        {
            keywords: ["pipe", "burst", "frozen", "plumbing"],
            steps: [
                "Immediately shut off the main water valve to your home",
                "Open faucets to relieve pressure in the pipes",
                "For frozen pipes: apply gentle heat with a hair dryer (never an open flame)",
                "Place buckets under any active leaks and mop up standing water",
                "Call a licensed plumber — burst pipes require professional repair",
            ],
            professionalNeeded: true,
            costRange: "$150–$500",
            confidence: "high",
        },
        {
            keywords: ["mold", "mildew", "moisture", "damp"],
            steps: [
                "Ventilate the area by opening windows and using fans",
                "Clean small mold areas (< 10 sq ft) with a solution of 1 cup bleach to 1 gallon water",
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
            keywords: ["tire", "flat", "puncture", "pressure", "tyre"],
            steps: [
                "Pull over safely and engage the parking brake on a flat surface",
                "Use the jack and lug wrench from your trunk to loosen lug nuts (counterclockwise)",
                "Jack up the car, remove the flat tire, and mount the spare",
                "Hand-tighten lug nuts in a star pattern, lower the car, then fully tighten",
                "Drive to a tire shop within 50 miles — spares are temporary",
            ],
            professionalNeeded: false,
            costRange: "$0–$30",
            confidence: "high",
        },
        {
            keywords: ["battery", "dead", "start", "jump", "charge", "ignition"],
            steps: [
                "Position a working car nose-to-nose with your car, both engines off",
                "Connect red jumper cable: dead battery (+) → working battery (+)",
                "Connect black cable: working battery (–) → unpainted metal on dead car's engine block",
                "Start the working car, wait 2–3 minutes, then try starting the dead car",
                "Once running, drive for at least 20 minutes to recharge — or replace if battery is 3+ years old",
            ],
            professionalNeeded: false,
            costRange: "$0–$150",
            confidence: "high",
        },
        {
            keywords: ["oil", "change", "engine", "filter"],
            steps: [
                "Warm up the engine for 5 minutes, then turn off and let it sit for 2 minutes",
                "Locate the drain plug under the car, place a drain pan, and unscrew it",
                "Let old oil drain completely (~10 min), replace the drain plug",
                "Replace the oil filter (hand-tighten only), then add the correct oil type and amount",
                "Check the dipstick to verify the oil level is between the min/max marks",
            ],
            professionalNeeded: false,
            costRange: "$25–$50",
            confidence: "high",
        },
        {
            keywords: ["brake", "squeal", "pad", "grinding", "stopping"],
            steps: [
                "Squealing usually means brake pads are worn and need replacement",
                "Grinding means pads are completely gone — stop driving and get immediate service",
                "Brake pad replacement is a manageable DIY job with jack stands and basic tools",
                "Always replace pads in pairs (both front or both rear)",
                "If rotors are scored, they need resurfacing or replacement — professional recommended",
            ],
            professionalNeeded: true,
            costRange: "$50–$300",
            confidence: "high",
        },
        {
            keywords: ["scratch", "dent", "paint", "bumper", "body"],
            steps: [
                "Clean the scratch area with soap and water, then dry completely",
                "For clear coat scratches: use rubbing compound (Meguiar's or similar) with a microfiber cloth",
                "For deeper scratches: apply matching touch-up paint with a fine brush",
                "For dents: try a suction cup dent puller (works on flat panels without creases)",
                "Apply car wax over the repaired area for protection",
            ],
            professionalNeeded: false,
            costRange: "$10–$100",
            confidence: "medium",
        },
        {
            keywords: ["headlight", "tail", "bulb", "light", "signal", "lamp"],
            steps: [
                "Check your owner's manual for the correct bulb type and access method",
                "Most headlight bulbs can be accessed from behind the headlight assembly in the engine bay",
                "Wear gloves — oil from skin reduces halogen bulb lifespan",
                "Disconnect the plug, remove the old bulb, insert the new one, and reconnect",
            ],
            professionalNeeded: false,
            costRange: "$10–$40",
            confidence: "high",
        },
        {
            keywords: ["windshield", "wiper", "streak", "blade"],
            steps: [
                "Lift the wiper arm away from the windshield",
                "Press the small release tab on the wiper blade and slide it off the arm",
                "Slide the new blade onto the arm until it clicks securely",
                "Lower the arm gently back onto the windshield and test",
            ],
            professionalNeeded: false,
            costRange: "$10–$25",
            confidence: "high",
        },
        {
            keywords: ["overheat", "coolant", "radiator", "temperature", "steam"],
            steps: [
                "Pull over immediately and turn off the engine — do NOT open the hood while steaming",
                "Wait at least 30 minutes for the engine to cool before checking anything",
                "Check the coolant reservoir level (DO NOT open the radiator cap when hot)",
                "If low, add a 50/50 mix of coolant and distilled water to the reservoir",
                "Have the car towed or carefully driven to a mechanic — overheating can cause major damage",
            ],
            professionalNeeded: true,
            costRange: "$100–$500+",
            confidence: "high",
        },
    ],
    "Neighborhood/Public": [
        {
            keywords: ["pothole", "road", "street", "asphalt", "pavement"],
            steps: [
                "Document the pothole with photos showing its size relative to nearby objects",
                "Note the exact location (street address or GPS coordinates)",
                "Report it to your local municipality's road department or 311 service",
                "Many cities have apps or websites for reporting road issues (e.g., SeeClickFix)",
                "For temporary safety, place an orange cone or reflective marker nearby if safe to do so",
            ],
            professionalNeeded: true,
            costRange: "$0 (city responsibility)",
            confidence: "high",
        },
        {
            keywords: ["streetlight", "lamp", "dark", "light pole", "lighting"],
            steps: [
                "Note the pole number (usually on a metal tag at eye level on the pole)",
                "Report to your electric utility company or local city services",
                "Most utilities have online forms or phone lines (often 24/7)",
                "Include the pole number, street location, and whether the light is out, flickering, or damaged",
            ],
            professionalNeeded: true,
            costRange: "$0 (utility responsibility)",
            confidence: "high",
        },
        {
            keywords: ["graffiti", "vandalism", "spray", "tag", "paint"],
            steps: [
                "Photograph the graffiti for documentation",
                "Report to local code enforcement or non-emergency police line",
                "For removable surfaces: graffiti remover products are available at hardware stores",
                "For public property: most cities have graffiti removal services (often free)",
                "Applying anti-graffiti coating after cleanup helps prevent recurrence",
            ],
            professionalNeeded: false,
            costRange: "$0–$50",
            confidence: "medium",
        },
        {
            keywords: ["sidewalk", "crack", "trip", "uneven", "concrete", "walk"],
            steps: [
                "Document the hazard with clear photos showing the crack or unevenness",
                "Mark the area with bright tape or chalk as a warning to others",
                "Report to your city's public works or 311 service",
                "Note: sidewalk responsibility varies by city — some require adjacent property owners to repair",
                "For small cracks on your property: use concrete crack filler from a hardware store",
            ],
            professionalNeeded: true,
            costRange: "$0–$200",
            confidence: "medium",
        },
        {
            keywords: ["sign", "stop", "traffic", "signal", "crosswalk"],
            steps: [
                "Do not attempt to fix traffic signs or signals yourself — this is illegal",
                "Report the issue to your local Department of Transportation immediately",
                "Include photos, exact location, and the nature of the problem",
                "For emergencies (downed stop sign at busy intersection), call 911 or the non-emergency police line",
            ],
            professionalNeeded: true,
            costRange: "$0 (city responsibility)",
            confidence: "high",
        },
        {
            keywords: ["bench", "playground", "park", "fence", "public"],
            steps: [
                "Document the damage with photos and note the park/location name",
                "Report to your local parks and recreation department",
                "For safety hazards (broken playground equipment), tape off the area if possible",
                "Community volunteer groups often organize park repair days — check local boards",
            ],
            professionalNeeded: true,
            costRange: "$0 (city responsibility)",
            confidence: "medium",
        },
        {
            keywords: ["trash", "litter", "dump", "garbage", "waste", "bin"],
            steps: [
                "Document the issue with photos and location details",
                "Report illegal dumping to your local code enforcement or environmental services",
                "For overflowing public bins: contact the city's waste management department",
                "Organize a community cleanup — many cities provide bags, gloves, and pickup services",
                "Consider requesting additional bins in the area through your city council",
            ],
            professionalNeeded: false,
            costRange: "$0",
            confidence: "high",
        },
        {
            keywords: ["tree", "branch", "fallen", "root", "overgrown"],
            steps: [
                "For fallen trees or large branches on roads: call 911 or your city's emergency line",
                "For non-emergency tree issues: report to the city's urban forestry or parks department",
                "Do not attempt to remove large branches near power lines — call the utility company",
                "For trees on private property, the property owner is typically responsible",
                "Small branches can be safely removed with a handsaw and proper safety gear",
            ],
            professionalNeeded: true,
            costRange: "$0–$500+",
            confidence: "medium",
        },
    ],
};

/** Default fallback suggestion when no keywords match */
const FALLBACK: AISuggestion = {
    steps: [
        "Document the issue with clear photos from multiple angles",
        "Research the specific problem online — YouTube tutorials are often excellent for DIY fixes",
        "Visit a local hardware store and describe the issue — staff can recommend solutions and parts",
        "If unsure, consult a professional for a diagnosis before attempting a fix",
        "After fixing, document what worked so others can benefit from your experience",
    ],
    professionalNeeded: false,
    costRange: "$10–$100 (varies widely)",
    confidence: "low",
};

/**
 * Analyzes a report description against the knowledge base.
 * Returns a structured fix suggestion with DIY steps, professional
 * recommendation, and cost estimate.
 */
export function analyzeFix(description: string, category: Category): AISuggestion {
    const lowerDesc = description.toLowerCase();
    const templates = KNOWLEDGE_BASE[category] || [];

    // Score each template by how many keywords match
    let bestScore = 0;
    let bestTemplate: FixTemplate | null = null;

    for (const template of templates) {
        let score = 0;
        for (const keyword of template.keywords) {
            if (lowerDesc.includes(keyword)) {
                score += 1;
            }
        }
        // Bonus for exact multi-word phrases
        if (score > 1) score += 0.5;

        if (score > bestScore) {
            bestScore = score;
            bestTemplate = template;
        }
    }

    // Require at least 1 keyword match
    if (bestTemplate && bestScore >= 1) {
        return {
            steps: bestTemplate.steps,
            professionalNeeded: bestTemplate.professionalNeeded,
            costRange: bestTemplate.costRange,
            confidence: bestTemplate.confidence,
        };
    }

    return FALLBACK;
}
