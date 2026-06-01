/**
 * Pre-compute knowledge base embeddings.
 * Run: node scripts/generate-embeddings.mjs
 * Output: public/kb-embeddings.json
 */

import { pipeline } from "@huggingface/transformers";
import { writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const KB_SENTENCES = [
  { key: "home_leak", text: "leaking faucet dripping water tap sink" },
  { key: "home_clog", text: "clogged drain blocked sink slow drainage" },
  { key: "home_electrical", text: "flickering light switch outlet electrical socket" },
  { key: "home_door", text: "squeaky door hinge stuck lock handle" },
  { key: "home_wall", text: "hole crack in wall drywall patch paint" },
  { key: "home_toilet", text: "running toilet flush tank valve flapper" },
  { key: "home_window", text: "broken window glass seal draft condensation" },
  { key: "home_roof", text: "roof leak gutter shingle attic ceiling damage" },
  { key: "home_pipe", text: "burst frozen pipe plumbing emergency" },
  { key: "home_mold", text: "mold mildew moisture damp walls" },
  { key: "car_tire", text: "flat tire puncture tyre pressure spare" },
  { key: "car_battery", text: "dead battery car won't start jump charge ignition" },
  { key: "car_oil", text: "oil change engine filter maintenance" },
  { key: "car_brake", text: "brake squeal pad grinding stopping distance" },
  { key: "car_body", text: "scratch dent paint bumper body panel" },
  { key: "car_light", text: "headlight tail light bulb signal lamp" },
  { key: "car_wiper", text: "windshield wiper streak blade replacement" },
  { key: "car_overheat", text: "overheating coolant radiator temperature steam engine" },
  { key: "nb_pothole", text: "pothole road street asphalt pavement crack" },
  { key: "nb_streetlight", text: "streetlight lamp dark light pole lighting out" },
  { key: "nb_graffiti", text: "graffiti vandalism spray paint tag" },
  { key: "nb_sidewalk", text: "sidewalk crack trip uneven concrete pavement" },
  { key: "nb_sign", text: "traffic sign stop signal crosswalk missing" },
  { key: "nb_park", text: "park bench playground equipment fence broken" },
  { key: "nb_trash", text: "trash litter dump garbage waste illegal dumping" },
  { key: "nb_tree", text: "fallen tree branch root overgrown power line" },
];

async function main() {
  console.log("Loading model (downloads ~23MB on first run)...");
  const extractor = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");

  console.log(`Computing embeddings for ${KB_SENTENCES.length} entries...`);
  const entries = [];

  for (const item of KB_SENTENCES) {
    const output = await extractor(item.text, { pooling: "mean", normalize: true });
    entries.push({ key: item.key, embedding: Array.from(output.data) });
    process.stdout.write(".");
  }

  console.log("\nWriting public/kb-embeddings.json...");
  const outPath = join(__dirname, "..", "public", "kb-embeddings.json");
  writeFileSync(outPath, JSON.stringify(entries));
  console.log("Done:", outPath);
}

main().catch(console.error);
