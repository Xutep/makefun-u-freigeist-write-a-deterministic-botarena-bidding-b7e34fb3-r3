// Bid within the valid range using deterministic scarcity-aware shading.
// Scarce capacity relative to orders left and larger orders move bids toward the ceiling.
// Generous ceilings per unit move bids toward the floor; seat 2 bids one point below seat 1.
// Clamp every bid to [3 * size + 1, ceiling], and pass only when no valid bid exists.
import * as fs from "node:fs";
import * as path from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputs = fs.readdirSync(inputDir).filter((name) => name.endsWith(".in")).sort();
if (inputs.length !== 1) throw new Error("Expected exactly one .in file");

const inputPath = path.join(inputDir, inputs[0]);
const lines = fs.readFileSync(inputPath, "utf8").replace(/^\uFEFF/, "").trimEnd().split(/\r?\n/);
const n = Number(lines[0]);
if (!Number.isInteger(n) || n < 1 || n > 6000 || lines.length !== n + 1) {
  throw new Error("Invalid input");
}

const output: string[] = [];
for (let i = 1; i <= n; i++) {
  const fields = lines[i].trim().split(/\s+/).map(Number);
  if (fields.length !== 5 || fields.some((value) => !Number.isInteger(value))) {
    throw new Error(`Invalid row ${i}`);
  }

  const [order, size, ceiling, capacity, seat] = fields;
  if (order < 1 || order > 30 || size < 1 || size > 5 || ceiling < 8 || ceiling > 28 || capacity < 0 || capacity > 24 || (seat !== 1 && seat !== 2)) {
    throw new Error(`Invalid row ${i}: field out of range`);
  }
  const floor = 3 * size + 1;
  if (size > capacity || ceiling < floor) {
    output.push("pass");
    continue;
  }

  const room = ceiling - floor;
  const ordersLeft = 31 - order;
  const scarcity = Math.max(0, ordersLeft - capacity);
  const scarcityDenom = Math.max(1, ordersLeft);
  const generousCeiling = Math.max(0, ceiling - 6 * size);
  const numerator = Math.max(
    0,
    2 * scarcity + (size - 1) * scarcityDenom - generousCeiling,
  );
  const denominator = Math.max(1, 4 * scarcityDenom);
  const fraction = Math.min(denominator, numerator);
  let bid = floor + Math.floor((room * fraction) / denominator);
  if (seat === 2) bid--;
  bid = Math.max(floor, Math.min(ceiling, bid));
  output.push(String(bid));
}

fs.mkdirSync(outputDir, { recursive: true });
const outputPath = path.join(outputDir, inputs[0].replace(/\.in$/, ".out"));
fs.writeFileSync(outputPath, output.join("\n") + "\n");
